import express from "express";
import { getChallenge, healthcheck, leaderboard, listChallenges, submitCode } from "../controllers/codingController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/challenges", listChallenges);
router.get("/challenges/:slug", getChallenge);
router.get("/leaderboard", leaderboard);
router.get("/healthcheck", healthcheck);
router.post("/challenges/:id/submit", protect, submitCode);


export default router;
