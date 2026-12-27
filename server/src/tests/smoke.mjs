import { getOrCreateTestSession } from "./e2eAuthClient.mjs";

const baseURL = process.env.SMOKE_BASE_URL || "http://localhost:5000/api";

const parseJSONOrText = async (res) => {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
};

const apiRequest = async (path, { method = "GET", headers = {}, body } = {}) => {
  const url = `${baseURL}${path.startsWith("/") ? path : `/${path}`}`;
  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  return { status: res.status, data: await parseJSONOrText(res) };
};

const log = (title, data) => {
  console.log(`\n=== ${title} ===`);
  console.dir(data, { depth: null });
};

const expect = (condition, message) => {
  if (!condition) throw new Error(message);
};

const main = async () => {
  // Ensure environment variables exist for correct test behavior.
  // If server isn't running, smoke tests will fail fast.
  const health = await apiRequest("/health", { method: "GET" }).catch((err) => {
    throw new Error(`Server is not reachable at ${baseURL}. Start backend first. Root cause: ${err?.message || err}`);
  });
  log("GET /health", health.data);
  expect(health.status === 200 && health.data?.status === "ok", "Health endpoint failed");

  const session = await getOrCreateTestSession();

  const me = await session.authedRequest("/auth/me");
  expect(me.status === 200 && me.data?.user?.email, "Authenticated profile lookup failed");
  expect(!("resetPasswordToken" in me.data.user), "Sensitive reset fields leaked from user response");

  const profile = await session.authedRequest("/users/profile", {
    method: "PATCH",
    body: { name: "Smoke Test Candidate", targetRole: "Backend Engineer", bio: "Automated integration test profile." }
  });
  expect(profile.status === 200 && profile.data?.user?.targetRole === "Backend Engineer", "Profile update failed");

  // 2) Interview v2 auth protection
  const startNoAuth = await apiRequest("/interviews/v2", {
    method: "POST",
    body: {
      type: "hr",
      role: "Software Developer",
      difficulty: "medium",
      categories: [],
      questionCount: 2,
      timeLimitSeconds: 600
    }
  });
  log("POST /interviews/v2 (no token)", startNoAuth.data);
  expect(startNoAuth.status === 401, "Interview start should require auth");

  // 2a) Start interview
  const start = await session.authedRequest("/interviews/v2", {
    method: "POST",
    body: {
      type: "hr",
      role: "Software Developer",
      difficulty: "medium",
      categories: [],
      questionCount: 2,
      timeLimitSeconds: 600
    }
  });
  log("POST /interviews/v2 (with session)", start.data);
  expect(start.status === 201 && start.data?.interview, "Interview start failed");

  const interviewId = start.data.interview._id;

  // 2b) Next question
  const next1 = await session.authedRequest(`/interviews/v2/${interviewId}/next`, { method: "GET" });
  log("GET /interviews/v2/:id/next (1)", next1.data);
  expect(next1.status === 200, "Next question failed");

  // 2c) Answer first question
  if (next1.data?.nextQuestion?._id) {
    const qid = next1.data.nextQuestion._id;

    const answer = await session.authedRequest(`/interviews/v2/${interviewId}/answer`, {
      method: "POST",
      body: {
        questionId: qid,
        answer: "This is a test answer. I will describe my impact and trade-offs.",
        transcript: "Test transcript",
        responseDurationSeconds: 30
      }
    });
    log("POST /interviews/v2/:id/answer (Q1)", answer.data);
    expect(answer.status === 200, "Submit answer failed");

    // 2d) Next + end
    const next2 = await session.authedRequest(`/interviews/v2/${interviewId}/next`, { method: "GET" });
    log("GET /interviews/v2/:id/next (2)", next2.data);

    const end = await session.authedRequest(`/interviews/v2/${interviewId}/end`, {
      method: "POST",
      body: { durationSeconds: 90 }
    });
    log("POST /interviews/v2/:id/end", end.data);
    expect(end.status === 200, "End interview failed");
  }

  // 3) Coding route probe
  const codingProbe = await session.authedRequest("/coding/healthcheck", {
    method: "POST",
    body: { language: "javascript", code: "console.log(1)" }
  });
  log("POST /coding/healthcheck (probe)", codingProbe.data);

  expect(codingProbe.status === 200, "/coding/healthcheck should return 200");
  expect(typeof codingProbe.data?.judge0?.executionEnabled === "boolean", "/coding/healthcheck should return executionEnabled boolean");

  const notifications = await session.authedRequest("/notifications");
  expect(notifications.status === 200 && Array.isArray(notifications.data?.notifications), "Notification history failed");

  console.log("\nSmoke tests completed.");
};

main().catch((err) => {
  console.error("Smoke tests failed:", err?.message || err);
  process.exit(1);
});
