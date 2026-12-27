// Shared authentication helper for Node smoke/e2e tests.
// Responsibilities:
//  - register a fresh unique test user for every test run
//  - log in using deterministic password
//  - capture both JWT token and any authentication cookies
//  - expose helpers that return JWT and Cookie header
//  - reuse the authenticated session for subsequent requests

const baseURL = process.env.SMOKE_BASE_URL || "http://localhost:5000/api";

const DEFAULT_PASSWORD = process.env.SMOKE_TEST_PASSWORD || "Password123!";

// Deterministic password, unique email per run.
const buildUniqueEmail = () => {
  const ts = Date.now();
  const rand = Math.random().toString(16).slice(2);
  return `smoke_test_user_${ts}_${rand}@example.com`;
};

const parseJSONOrText = async (res) => {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
};

const getSetCookieHeaderValue = (headersLike) => headersLike?.get?.("set-cookie") || "";

let cachedSession = null;

export const getAuthHelpers = async () => {
  if (cachedSession) return cachedSession;

  const email = buildUniqueEmail();
  const name = "smoke_test_user";
  const password = DEFAULT_PASSWORD;

  // 1) Register (fresh unique user). If it collides (extremely unlikely), retry.
  let lastRegisterErr = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    const currentEmail = attempt === 1 ? email : buildUniqueEmail();

    const registerRes = await fetch(`${baseURL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email: currentEmail, password })
    }).catch((err) => {
      lastRegisterErr = err;
      return null;
    });

    if (registerRes && registerRes.status === 201) {
      // Some implementations may issue token during register; we still do an explicit login for consistency.
    } else {
      lastRegisterErr = registerRes
        ? { status: registerRes.status, data: await parseJSONOrText(registerRes) }
        : lastRegisterErr;
      continue;
    }

    // 2) Login
    const loginRes = await fetch(`${baseURL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: currentEmail, password })
    });

    const loginData = await parseJSONOrText(loginRes);

    if (loginRes.status !== 200 || !loginData?.token) {
      throw new Error(
        `Auth failed (attempt ${attempt}): login status=${loginRes.status} data=${JSON.stringify(loginData)}`
      );
    }

    const token = loginData.token;
    const cookieHeader = getSetCookieHeaderValue(loginRes.headers);

    const cookieAuthHeaders = cookieHeader ? { Cookie: cookieHeader } : {};

    const authHeaders = {
      ...cookieAuthHeaders,
      Authorization: `Bearer ${token}`
    };

    cachedSession = {
      jwtToken: token,
      cookieHeader,
      authHeaders,
      email: currentEmail,
      authedRequest: async (path, { method = "GET", headers = {}, body } = {}) => {
        const url = `${baseURL}${path.startsWith("/") ? path : `/${path}`}`;
        const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

        const res = await fetch(url, {
          method,
          headers: isFormData
            ? { ...authHeaders, ...headers }
            : { "Content-Type": "application/json", ...authHeaders, ...headers },
          body:
            body === undefined
              ? undefined
              : isFormData
                ? body
                : JSON.stringify(body)
        });

        return {
          status: res.status,
          headers: res.headers,
          data: await parseJSONOrText(res)
        };
      }
    };

    return cachedSession;
  }

  throw new Error(
    `Failed to register/log in a fresh test user. Last error: ${JSON.stringify(lastRegisterErr)}`
  );
};

export const getOrCreateTestSession = async () => {
  const helpers = await getAuthHelpers();
  return {
    token: helpers.jwtToken,
    cookie: helpers.cookieHeader,
    authHeaders: helpers.authHeaders,
    email: helpers.email,
    authedRequest: helpers.authedRequest
  };
};

export const getOrCreateTestUserToken = async () => {
  const session = await getAuthHelpers();
  return session.jwtToken;
};
