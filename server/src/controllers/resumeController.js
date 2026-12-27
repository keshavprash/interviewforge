import pdf from "pdf-parse";
import path from "path";
import { hasCloudinaryConfig } from "../config/env.js";
import Resume from "../models/Resume.js";
import { analyzeResumeText } from "../services/aiService.js";
import { uploadBufferToCloudinary } from "../services/cloudinaryService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { saveResumeToLocal } from "../services/resumeStorageService.js";
import { createNotification } from "../services/notificationService.js";

const resumeError = (res, action, error) => {
  console.error(`[resume] ${action} failed:`, error);
  return res.status(500).json({
    success: false,
    message: error.message,
    stack: process.env.NODE_ENV === "production" ? undefined : error.stack
  });
};

export const uploadResume = asyncHandler(async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "PDF resume is required" });
    if (!req.file.buffer.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
      return res.status(400).json({ message: "The uploaded file is not a valid PDF" });
    }

    let parsed = { text: "" };
    try {
      parsed = await pdf(req.file.buffer);
    } catch (err) {
      // Cloudinary/Judge0/OpenAI should never crash the app.
      // Resume parsing failures should degrade gracefully.
      console.warn("[resume] pdf-parse failed; continuing with empty parsed text:", err?.message || err);
      parsed = { text: "" };
    }

    const analysis = analyzeResumeText(parsed.text);


    let stored;
    if (hasCloudinaryConfig()) {
      try {
        const cloudinaryResult = await uploadBufferToCloudinary(req.file.buffer, "ai-interview/resumes", "raw");
        stored = {
          storageProvider: "cloudinary",
          cloudinaryUrl: cloudinaryResult.secure_url,
          cloudinaryPublicId: cloudinaryResult.public_id
        };
      } catch (error) {
        console.warn(`[resume] Cloudinary upload failed; using local storage: ${error.message}`);
        stored = await saveResumeToLocal({ buffer: req.file.buffer, originalname: req.file.originalname });
      }
    } else {
      stored = await saveResumeToLocal({ buffer: req.file.buffer, originalname: req.file.originalname });
    }

    const resume = await Resume.create({
      user: req.user._id,
      originalName: req.file.originalname,
      cloudinaryUrl: stored.cloudinaryUrl || null,
      cloudinaryPublicId: stored.cloudinaryPublicId || null,
      storageProvider: stored.storageProvider,
      localFileName: stored.localFileName,
      parsedText: parsed.text.slice(0, 20000),
      ...analysis
    });

    await createNotification({ app: req.app, userId: req.user._id, title: "Resume analyzed", body: `ATS score: ${resume.atsScore}`, type: "resume" });
    return res.status(201).json({ resume });
  } catch (error) {
    return resumeError(res, "upload", error);
  }
});

export const downloadResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) return res.status(404).json({ message: "Resume not found" });
  if (resume.storageProvider === "cloudinary" && resume.cloudinaryUrl) return res.redirect(resume.cloudinaryUrl);
  if (!resume.localFileName || path.basename(resume.localFileName) !== resume.localFileName) {
    return res.status(404).json({ message: "Resume file is unavailable" });
  }
  const filePath = path.resolve(process.cwd(), "uploads", "resumes", resume.localFileName);
  res.type("application/pdf");
  return res.sendFile(filePath, (error) => {
    if (error && !res.headersSent) res.status(error.statusCode || 404).json({ message: "Resume file is unavailable" });
  });
});

export const getResumeHistory = asyncHandler(async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user._id }).select("-parsedText").sort("-createdAt");
    return res.json({ success: true, resumes });
  } catch (error) {
    return resumeError(res, "history lookup", error);
  }
});

export const getResume = asyncHandler(async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ message: "Resume not found" });
    return res.json({ success: true, resume });
  } catch (error) {
    return resumeError(res, "record lookup", error);
  }
});
