// Coding smoke test (Judge0 healthcheck + submit fallback safety)
// Usage: node server/src/tests/codingSmoke.mjs

const baseURL = process.env.SMOKE_BASE_URL || "http://localhost:5000/api";

const parseJSONOrText = async (res) => {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
};

const main = async () => {
  const { getOrCreateTestSession } = await import("./e2eAuthClient.mjs");
  const session = await getOrCreateTestSession();

  // 1) Healthcheck should return shape without crashing.
  const healthRes = await session.authedRequest("/coding/healthcheck", { method: "POST" });
  console.log("POST /coding/healthcheck", healthRes.status, healthRes.data);

  // 2) Submit should be callable with auth. If Judge0 is down, backend must return offline fallback.
  const challengesRes = await session.authedRequest("/coding/challenges", { method: "GET" });
  const challenges = challengesRes.data?.challenges || [];
  if (!challenges.length) throw new Error("No coding challenges available");

  const challengeId = challenges[0]._id;
  const submitRes = await session.authedRequest(`/coding/challenges/${challengeId}/submit`, {
    method: "POST",
    body: { language: "javascript", code: "console.log(1)" }
  });

  console.log("POST /coding/challenges/:id/submit", submitRes.status, submitRes.data);

  if (submitRes.status !== 201) {
    throw new Error(`Submit failed (expected 201) got ${submitRes.status}`);
  }
  const hiddenResult = submitRes.data?.submission?.testCaseResults?.find((result) => result.hidden);
  if (hiddenResult && ("input" in hiddenResult || "expectedOutput" in hiddenResult || "actualOutput" in hiddenResult)) {
    throw new Error("Hidden test details leaked in submission response");
  }

  console.log("Coding smoke tests completed.");
};

main().catch((err) => {
  console.error("Coding smoke failed:", err?.message || err);
  process.exit(1);
});
