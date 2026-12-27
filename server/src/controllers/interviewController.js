import Interview from "../models/Interview.js";
import InterviewQuestion from "../models/InterviewQuestion.js";
import { buildPerformanceReport, generateInterviewQuestions, scoreInterviewAnswer } from "../services/aiService.js";
import { uploadBufferToCloudinary } from "../services/cloudinaryService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { hasCloudinaryConfig } from "../config/env.js";
import { saveRecordingToLocal } from "../services/resumeStorageService.js";
import { createNotification } from "../services/notificationService.js";

export const startInterview = asyncHandler(async (req, res) => {
  const { type = "hr", role = "Software Developer", difficulty = "medium" } = req.body || {};
  if (!["hr", "technical", "behavioral", "system_design", "custom"].includes(type)) return res.status(400).json({ message: "Invalid interview type" });
  if (!["easy", "medium", "hard"].includes(difficulty)) return res.status(400).json({ message: "Invalid difficulty" });
  if (typeof role !== "string" || !role.trim()) return res.status(400).json({ message: "role must be a non-empty string" });
  const safeRole = role.trim().slice(0, 200);
  const questions = generateInterviewQuestions({ type, role: safeRole, difficulty });
  const interview = await Interview.create({ user: req.user._id, type, role: safeRole, difficulty, questions });
  res.status(201).json({ interview });
});

export const submitInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
  if (!interview) return res.status(404).json({ message: "Interview not found" });
  if (!Array.isArray(req.body?.answers) || !req.body.answers.length) {
    return res.status(400).json({ message: "answers must be a non-empty array" });
  }
  if (req.body.answers.some((item) => typeof item?.answer !== "string" || !item.answer.trim())) {
    return res.status(400).json({ message: "Each answer must be a non-empty string" });
  }

  interview.questions = req.body.answers.map((item, index) => ({
    prompt: interview.questions[index]?.prompt || item.prompt,
    answer: item.answer,
    followUps: interview.questions[index]?.followUps || [],
    scores: scoreInterviewAnswer(item.answer, ["api", "database", "scale", "team", "impact"])
  }));
  interview.durationSeconds = Math.min(7200, Math.max(0, Number(req.body.durationSeconds) || 0));
  interview.report = buildPerformanceReport(interview.questions);
  interview.status = "completed";
  await interview.save();

  await InterviewQuestion.bulkWrite(interview.questions.map((question, sequence) => ({
    updateOne: {
      filter: { interview: interview._id, user: req.user._id, sequence },
      update: {
        $set: {
          category: question.category || "general",
          type: interview.type,
          difficulty: interview.difficulty,
          prompt: question.prompt,
          answer: question.answer,
          transcript: question.answer,
          followUps: question.followUps || [],
          scores: question.scores,
          status: "answered",
          answeredAt: new Date()
        },
        $setOnInsert: { user: req.user._id, interview: interview._id, sequence }
      },
      upsert: true
    }
  })));

  await createNotification({ app: req.app, userId: req.user._id, title: "Interview report ready", body: `Overall score: ${interview.report.overallScore}`, type: "interview" });
  res.json({ interview });
});

export const uploadRecording = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
  if (!interview) return res.status(404).json({ message: "Interview not found" });
  if (!req.file) return res.status(400).json({ message: "Audio recording is required" });

  if (hasCloudinaryConfig()) {
    try {
      const result = await uploadBufferToCloudinary(req.file.buffer, "ai-interview/recordings", "video");
      interview.recordingUrl = result.secure_url;
      interview.recordingStorageProvider = "cloudinary";
    } catch (error) {
      console.warn(`[interview] Cloudinary recording upload failed; using local storage: ${error.message}`);
      const stored = await saveRecordingToLocal({ buffer: req.file.buffer, originalname: req.file.originalname });
      interview.recordingStorageProvider = stored.storageProvider;
      interview.recordingFileName = stored.localFileName;
    }
  } else {
    const stored = await saveRecordingToLocal({ buffer: req.file.buffer, originalname: req.file.originalname });
    interview.recordingStorageProvider = stored.storageProvider;
    interview.recordingFileName = stored.localFileName;
  }
  await interview.save();
  res.json({ interview });
});

export const interviewHistory = asyncHandler(async (req, res) => {
  const interviews = await Interview.find({ user: req.user._id })
    .select("type role difficulty status report durationSeconds createdAt")
    .sort("-createdAt");
  res.json({ interviews });
});
