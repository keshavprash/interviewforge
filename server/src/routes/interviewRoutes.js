import express from "express";
import { interviewHistory, startInterview, submitInterview, uploadRecording } from "../controllers/interviewController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.use(protect);
router.post("/", startInterview);
router.get("/", interviewHistory);
router.post("/:id/submit", submitInterview);
router.post("/:id/recording", upload.single("recording"), uploadRecording);

export default router;
