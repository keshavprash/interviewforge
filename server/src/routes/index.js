import express from "express";
import adminRoutes from "./adminRoutes.js";
import authRoutes from "./authRoutes.js";
import codingRoutes from "./codingRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";
import interviewRoutes from "./interviewRoutes.js";
import interviewRoutesV2 from "./interviewRoutesV2.js";
import resumeRoutes from "./resumeRoutes.js";
import userRoutes from "./userRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import catalogRoutes from "./catalogRoutes.js";


const router = express.Router();

router.get("/health", (_req, res) => res.json({ status: "ok", service: "ai-interview-platform" }));
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/notifications", notificationRoutes);
router.use("/catalog", catalogRoutes);
router.use("/resumes", resumeRoutes);
router.use("/interviews", interviewRoutes);
router.use("/interviews", interviewRoutesV2);
router.use("/coding", codingRoutes);

router.use("/dashboard", dashboardRoutes);
router.use("/admin", adminRoutes);

export default router;
