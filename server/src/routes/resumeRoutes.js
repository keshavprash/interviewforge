import express from "express";
import { downloadResume, getResume, getResumeHistory, uploadResume } from "../controllers/resumeController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.use(protect);
router.post("/", upload.single("resume"), uploadResume);
router.get("/", getResumeHistory);
router.get("/:id/file", downloadResume);
router.get("/:id", getResume);

export default router;
