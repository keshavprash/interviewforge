import { asyncHandler } from "../utils/asyncHandler.js";
import InterviewQuestion from "../models/InterviewQuestion.js";
import {
  getNextQuestion,
  startInterviewSession,
  submitAnswer
} from "../services/aiInterviewService.js";
import {
  completeSession,
  getInterviewAnalytics,
  getOwnedInterview,
  getSessionSnapshot,
  listInterviewHistory,
  saveSessionTranscript
} from "../services/interviewService.js";
import { createNotification } from "../services/notificationService.js";

// Backward compatibility: keep old endpoints untouched in interviewController.js.
// V2 endpoints implement session-based question flow + follow-up generation hooks.

export const startInterviewV2 = asyncHandler(async (req, res) => {
  const {
    type = "hr",
    role = "Software Developer",
    difficulty = "medium",
    categories = [],
    customInstructions = "",
    questionCount = 5,
    timeLimitSeconds = 1800,
    categoryId = null,
    contextIds = []
  } = req.body || {};

  const interviewTypes = ["hr", "technical", "behavioral", "system_design", "custom"];
  if (!interviewTypes.includes(type)) return res.status(400).json({ message: "Invalid interview type" });
  if (!["easy", "medium", "hard"].includes(difficulty)) return res.status(400).json({ message: "Invalid difficulty" });
  if (typeof role !== "string" || !role.trim()) return res.status(400).json({ message: "role must be a non-empty string" });
  if (typeof customInstructions !== "string") return res.status(400).json({ message: "customInstructions must be a string" });
  if (type === "custom" && !customInstructions.trim() && !categoryId) return res.status(400).json({ message: "customInstructions or categoryId is required for custom interviews" });
  if (contextIds !== undefined && !Array.isArray(contextIds)) return res.status(400).json({ message: "contextIds must be an array" });

  const interview = await startInterviewSession({
    userId: req.user._id,
    type,
    role: role.trim().slice(0, 200),
    difficulty,
    categories: Array.isArray(categories) ? categories.filter((category) => typeof category === "string" && category.trim()).map((category) => category.trim().slice(0, 100)).slice(0, 10) : [],
    customInstructions: customInstructions.slice(0, 2000),
    questionCount: Math.min(10, Math.max(1, Number(questionCount) || 5)),
    timeLimitSeconds,
    categoryId,
    contextIds: contextIds.filter((id) => typeof id === "string").slice(0, 10)
  });

  res.status(201).json({ interview });
});

export const getNextQuestionV2 = asyncHandler(async (req, res) => {
  const result = await getNextQuestion({ userId: req.user._id, interviewId: req.params.id });
  if (!result) return res.status(404).json({ message: "Interview not found" });
  res.json(result);
});

export const submitAnswerV2 = asyncHandler(async (req, res) => {
  const { questionId, answer, transcript, responseDurationSeconds, followUpIndex } = req.body || {};
  if (!questionId) return res.status(400).json({ message: "questionId is required" });
  if (typeof answer !== "string" || !answer.trim()) return res.status(400).json({ message: "answer must be a non-empty string" });

  const result = await submitAnswer({
    userId: req.user._id,
    interviewId: req.params.id,
    questionId,
    answer: answer.slice(0, 50000),
    transcript: typeof transcript === "string" ? transcript.slice(0, 100000) : "",
    responseDurationSeconds,
    followUpIndex: followUpIndex === undefined ? undefined : Number(followUpIndex)
  });

  if (!result) return res.status(404).json({ message: "Interview/Question not found" });
  res.json(result);
});

export const endInterviewV2 = asyncHandler(async (req, res) => {
  const interview = await completeSession({ userId: req.user._id, interviewId: req.params.id, durationSeconds: req.body?.durationSeconds });
  if (!interview) return res.status(404).json({ message: "Interview not found" });
  await createNotification({ app: req.app, userId: req.user._id, title: "Interview report ready", body: `Overall score: ${interview.report?.overallScore || 0}`, type: "interview" });
  res.json({ interview });
});

export const interviewHistoryV2 = asyncHandler(async (req, res) => {
  res.json(await listInterviewHistory({ userId: req.user._id, ...req.query }));
});

export const interviewReportV2 = asyncHandler(async (req, res) => {
  const interview = await getOwnedInterview(req.user._id, req.params.id);
  if (!interview) return res.status(404).json({ message: "Interview not found" });
  const questions = await InterviewQuestion.find({ interview: interview._id, user: req.user._id }).sort("sequence");
  res.json({ report: interview.report || null, interview, questions });
});

export const getInterviewSessionV2 = asyncHandler(async (req, res) => {
  const session = await getSessionSnapshot({ userId: req.user._id, interviewId: req.params.id });
  if (!session) return res.status(404).json({ message: "Interview not found" });
  res.json(session);
});

export const saveTranscriptV2 = asyncHandler(async (req, res) => {
  if (typeof req.body?.transcript !== "string") return res.status(400).json({ message: "transcript must be a string" });
  const interview = await saveSessionTranscript({
    userId: req.user._id,
    interviewId: req.params.id,
    transcript: req.body.transcript,
    questionId: req.body.questionId
  });
  if (!interview) return res.status(404).json({ message: "Interview not found" });
  res.json({ saved: true, transcriptUpdatedAt: interview.transcriptUpdatedAt });
});

export const interviewFeedbackV2 = asyncHandler(async (req, res) => {
  const interview = await getOwnedInterview(req.user._id, req.params.id);
  if (!interview) return res.status(404).json({ message: "Interview not found" });
  let questions = await InterviewQuestion.find({ interview: interview._id, user: req.user._id, status: "answered" })
    .sort("sequence")
    .select("prompt category scores feedback answer followUps followUpAnswers");
  if (!questions.length && interview.questions?.length) {
    questions = interview.questions.filter((question) => question.answer).map((question) => ({
      prompt: question.prompt,
      category: question.category || "general",
      scores: question.scores,
      feedback: question.feedback,
      answer: question.answer,
      followUps: question.followUps,
      followUpAnswers: question.followUpAnswers
    }));
  }
  res.json({ interviewId: interview._id, report: interview.report || null, feedback: questions });
});

export const interviewAnalyticsV2 = asyncHandler(async (req, res) => {
  res.json({ analytics: await getInterviewAnalytics({ userId: req.user._id }) });
});
