import { judge0Config } from "../config/judge0.js";

const jsonHeaders = { "Content-Type": "application/json" };

const withApiKeyHeaders = () => {
  if (!judge0Config.apiKey) return jsonHeaders;
  // Judge0 variants may use either X-Auth or Bearer; we keep it generic.
  // If your Judge0 image expects a specific header, set it in env and adjust here.
  return { ...jsonHeaders, Authorization: `Bearer ${judge0Config.apiKey}` };
};

const judge0Fetch = async (path, options) => {
  const url = `${judge0Config.baseUrl.replace(/\/$/, "")}${path}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), Math.max(1_000, judge0Config.executionTimeout + 1_000));
  let res;
  try {
    res = await fetch(url, { ...options, headers: withApiKeyHeaders(), signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Judge0 error (${res.status}): ${text || res.statusText}`);
  }
  return text ? JSON.parse(text) : {};
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const mapJudge0Status = (statusId) => {
  // Judge0 convention:
  // 1=In Queue, 2=Processing, 3=Accepted, 4=Wrong Answer, 5=Time Limit Exceeded, ...
  // We'll treat 3 as accepted, 4 as wrong_answer; everything else => runtime_error/unknown.
  if (statusId === 3) return "accepted";
  if (statusId === 4) return "wrong_answer";
  if (statusId === 5) return "runtime_error";
  if (statusId && statusId !== 3 && statusId !== 4) return "runtime_error";
  return "runtime_error";
};

export const submitToJudge0 = async ({ languageId, sourceCode, stdin, expectedOutput }) => {
  // We rely on Judge0's standard I/O fields:
  // - stdin: input to program
  // - expected_output: not used by Judge0 in most variants, so we still compare client-side.
  const payload = {
    language_id: languageId,
    source_code: sourceCode,
    stdin: stdin ?? "",
    expected_output: expectedOutput ?? "",
    cpu_time_limit: judge0Config.executionTimeout / 1000,
    cpu_extra_time: 0,
    wall_time_limit: judge0Config.executionTimeout / 1000,
    memory_limit: judge0Config.memoryLimitMb * 1024,
    // Some Judge0 images support these fields; others ignore.
    // We keep them for resource limiting when supported.
    // output limit is usually controlled server-side.
    // max stderr/stdout sizes are variants dependent.
    // We'll still trim in our response parsing.
    callback: ""
  };

  const { token } = await judge0Fetch("/submissions", {
    method: "POST",
    body: JSON.stringify(payload)
  });

  if (!token) throw new Error("Judge0: missing token on submission");
  return token;
};

export const pollJudge0 = async (token) => {
  const attempts = judge0Config.maxPollAttempts;

  for (let i = 0; i < attempts; i++) {
    const result = await judge0Fetch(`/submissions/${token}?base64_encoded=false&fields=status_id,stdout,stderr,compile_output,token,message,time,memory` , {
      method: "GET"
    });

    const statusId = result?.status?.id ?? result?.status_id;
    // If we got a final status, return.
    if (statusId && statusId >= 3) {
      return {
        ...result,
        status: mapJudge0Status(statusId),
        executionTime: result?.time,
        memoryUsage: result?.memory,
        stdout: result?.stdout ?? "",
        stderr: result?.stderr ?? "",
        compileOutput: result?.compile_output ?? "",
        message: result?.message
      };
    }

    await sleep(judge0Config.pollIntervalMs);
  }

  throw new Error("Judge0: polling timed out");
};
