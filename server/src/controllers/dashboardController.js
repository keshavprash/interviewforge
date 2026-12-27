import Interview from "../models/Interview.js";
import Resume from "../models/Resume.js";
import Submission from "../models/Submission.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getInterviewAnalytics } from "../services/interviewService.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const [resumes, interviews, submissions, interviewAnalytics] = await Promise.all([
    Resume.find({ user: req.user._id }).select("atsScore createdAt").sort("createdAt").limit(12),
    Interview.find({ user: req.user._id, status: "completed" }).select("type role difficulty status report createdAt durationSeconds").sort("-createdAt").limit(10),
    Submission.find({ user: req.user._id })
      .select("-code -sourceCode -stdin -judge0Token -testCaseResults")
      .populate("challenge", "title difficulty")
      .sort("-createdAt")
      .limit(20),
    getInterviewAnalytics({ userId: req.user._id })
  ]);

  res.json({
    resumeScores: resumes.map((r) => ({ date: r.createdAt, score: r.atsScore })),
    interviews,
    interviewAnalytics,
    submissions,
    recommendations: [
      "Retake one technical mock interview this week.",
      "Solve two medium coding problems focused on arrays and APIs.",
      "Update your resume with project metrics from the latest analysis."
    ]
  });
});
