import express from "express";
import rateLimit from "express-rate-limit";
import { protect } from "../middleware/auth.js";
import {
  endInterviewV2,
  getInterviewSessionV2,
  getNextQuestionV2,
  interviewAnalyticsV2,
  interviewFeedbackV2,
  interviewHistoryV2,
  interviewReportV2,
  startInterviewV2,
  submitAnswerV2,
  saveTranscriptV2
} from "../controllers/interviewControllerV2.js";

const router = express.Router();
router.use(protect);
const aiInterviewLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false });

router.post("/v2", aiInterviewLimiter, startInterviewV2);
router.get("/v2/analytics", interviewAnalyticsV2);
router.get("/v2/:id/next", getNextQuestionV2);
router.get("/v2/:id/session", getInterviewSessionV2);
router.post("/v2/:id/answer", aiInterviewLimiter, submitAnswerV2);
router.patch("/v2/:id/transcript", saveTranscriptV2);
router.post("/v2/:id/end", endInterviewV2);
router.get("/v2", interviewHistoryV2);
router.get("/v2/:id/report", interviewReportV2);
router.get("/v2/:id/feedback", interviewFeedbackV2);

export default router;
