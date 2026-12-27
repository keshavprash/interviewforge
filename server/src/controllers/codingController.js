import CodingChallenge from "../models/CodingChallenge.js";
import Submission from "../models/Submission.js";
import { evaluateSubmission } from "../services/codeRunnerService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listChallenges = asyncHandler(async (req, res) => {
  const allowedDifficulties = ["easy", "medium", "hard"];
  if (req.query.difficulty && !allowedDifficulties.includes(req.query.difficulty)) {
    return res.status(400).json({ message: "Invalid difficulty" });
  }
  const query = req.query.difficulty ? { difficulty: req.query.difficulty } : {};
  const challenges = await CodingChallenge.find(query).sort("difficulty title").select("-testCases");
  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  res.json({ challenges });
});

export const getChallenge = asyncHandler(async (req, res) => {
  const challenge = await CodingChallenge.findOne({ slug: req.params.slug }).lean();
  if (!challenge) return res.status(404).json({ message: "Challenge not found" });
  challenge.testCases = (challenge.testCases || []).filter((test) => !test.isHidden);
  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  res.json({ challenge });
});

// Used by smoke tests + to surface Judge0 availability to the UI.
export const healthcheck = asyncHandler(async (_req, res) => {
  const judge0BaseUrl = process.env.JUDGE0_API_URL || "http://localhost:23500/v1";
  // Best-effort: try to reach Judge0 to decide whether code execution should be enabled.
  // Never hard-fail this endpoint.
  let executionEnabled = false;
  if (process.env.JUDGE0_API_URL) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1500);
      const probeRes = await fetch(`${judge0BaseUrl.replace(/\/$/, "")}/submissions?base64_encoded=false`, {
        method: "GET",
        signal: controller.signal
      });
      clearTimeout(timeout);
      // Judge0 returns 200/401/404 depending on deployment; any non-network error means it’s reachable.
      executionEnabled = Boolean(probeRes);
    } catch {
      executionEnabled = false;
    }
  }

  return res.json({
    ok: true,
    judge0: {
      configured: Boolean(process.env.JUDGE0_API_URL),
      baseUrl: judge0BaseUrl,
      executionEnabled
    }
  });

});

export const submitCode = asyncHandler(async (req, res) => {
  const { language, code } = req.body;
  const allowedLanguages = ["javascript", "python", "java", "cpp", "c"];
  if (!allowedLanguages.includes(language)) return res.status(400).json({ message: "Unsupported language" });
  if (typeof code !== "string" || !code.trim()) return res.status(400).json({ message: "code is required" });
  if (code.length > 100_000) return res.status(413).json({ message: "Code exceeds the 100 KB limit" });

  const challenge = await CodingChallenge.findById(req.params.id);
  if (!challenge) return res.status(404).json({ message: "Challenge not found" });


  let result;
  try {
    result = await evaluateSubmission({ language, code, challenge });
  } catch (err) {
    console.warn("[coding] Judge0 unavailable, returning offline fallback:", err.message);
    result = {
      status: "runtime_error",
      passedTests: 0,
      totalTests: challenge.testCases.length,
      runtimeMs: 0,
      score: 0,
      testCaseResults: [],
      judge0Token: null,
      memoryUsage: null,

      judge0Unavailable: true,
      judge0UnavailableBaseUrl: process.env.JUDGE0_API_URL || "http://localhost:23500/v1"
    };
  }




  const submission = await Submission.create({
    user: req.user._id,
    challenge: challenge._id,
    language,
    code,
    ...result
  });

  const responseSubmission = submission.toObject();
  responseSubmission.testCaseResults = responseSubmission.testCaseResults.map((resultItem, index) => (
    challenge.testCases[index]?.isHidden
      ? { passed: resultItem.passed, status: resultItem.status, hidden: true }
      : resultItem
  ));
  res.status(201).json({ submission: responseSubmission });
});

export const leaderboard = asyncHandler(async (_req, res) => {
  const leaders = await Submission.aggregate([
    { $group: { _id: "$user", score: { $sum: "$score" }, solved: { $sum: { $cond: [{ $eq: ["$status", "accepted"] }, 1, 0] } } } },
    { $sort: { score: -1, solved: -1 } },
    { $limit: 20 },
    { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
    { $unwind: "$user" },
    { $project: { score: 1, solved: 1, "user.name": 1, "user.avatar": 1 } }
  ]);
  res.set("Cache-Control", "public, max-age=15, stale-while-revalidate=60");
  res.json({ leaders });
});
