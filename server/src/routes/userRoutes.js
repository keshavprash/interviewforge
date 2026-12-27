import express from "express";
import rateLimit from "express-rate-limit";
import { changePassword, getProfile, updateProfile } from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
const passwordLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

router.use(protect);
router.get("/profile", getProfile);
router.patch("/profile", updateProfile);
router.patch("/password", passwordLimiter, changePassword);

export default router;
