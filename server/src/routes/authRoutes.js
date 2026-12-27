import express from "express";
import rateLimit from "express-rate-limit";
import passport from "passport";
import { forgotPassword, googleCallback, login, logout, me, register, resetPassword } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { isGoogleOAuthConfigured } from "../config/passport.js";

const router = express.Router();
// Higher limits improve UX and reduce CI flakiness; still rate-limited to mitigate abuse.
const credentialLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 200, standardHeaders: true, legacyHeaders: false });


/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 */
router.post("/register", credentialLimiter, register);
router.post("/login", credentialLimiter, login);
router.post("/logout", logout);
router.get("/me", protect, me);
router.post("/forgot-password", credentialLimiter, forgotPassword);
router.post("/reset-password/:token", credentialLimiter, resetPassword);
router.get("/providers", (_req, res) => res.json({ google: isGoogleOAuthConfigured() }));

const requireGoogleOAuth = (_req, res, next) => {
  if (!isGoogleOAuthConfigured()) {
    return res.status(503).json({ message: "Google sign-in is not configured. Use email and password, or add Google OAuth credentials to server/.env." });
  }
  next();
};

router.get("/google", requireGoogleOAuth, passport.authenticate("google", { scope: ["profile", "email"], session: false }));
router.get("/google/callback", requireGoogleOAuth, (req, res, next) => {
  passport.authenticate("google", { session: false }, (error, user) => {
    if (error || !user) {
      const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
      return res.redirect(`${clientUrl}/login?oauth=failed`);
    }
    req.user = user;
    next();
  })(req, res, next);
}, googleCallback);

export default router;
