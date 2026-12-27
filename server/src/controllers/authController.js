import crypto from "crypto";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createResetToken, signToken } from "../utils/tokens.js";
import { publicUser } from "../utils/publicUser.js";

const sendAuth = (res, user, status = 200) => {
  const token = signToken(user);
  setAuthCookie(res, token);

  if (process.env.NODE_ENV !== "production" || process.env.AUTH_DEBUG === "true") {
    console.log(`[auth] Issued JWT and HTTP-only cookie for user ${user._id}.`);
  }

  res.status(status).json({
    token,
    user: publicUser(user)
  });
};

const authCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/"
});

const setAuthCookie = (res, token) => {
  res.cookie("token", token, {
    ...authCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== "string" || !name.trim()) return res.status(400).json({ message: "Name is required" });
  if (typeof email !== "string" || !email.trim()) return res.status(400).json({ message: "Email is required" });
  if (typeof password !== "string" || password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });

  const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), password, provider: "local" });
  sendAuth(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    if (process.env.NODE_ENV !== "production" || process.env.AUTH_DEBUG === "true") {
      console.warn("[auth] Login rejected: invalid email or password.");
    }
    return res.status(401).json({ message: "Invalid email or password" });
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });
  sendAuth(res, user);
});

export const logout = (_req, res) => {
  res.clearCookie("token", authCookieOptions()).json({ message: "Logged out" });
};

export const me = (req, res) => {
  res.json({ user: publicUser(req.user) });
};

export const forgotPassword = asyncHandler(async (req, res) => {
  if (typeof req.body?.email !== "string" || !req.body.email.trim()) {
    return res.status(400).json({ message: "Email is required" });
  }

  const user = await User.findOne({ email: req.body.email.trim() });
  if (!user) return res.json({ message: "If an account exists, reset instructions were generated." });

  const { rawToken, hashedToken } = createResetToken();
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const response = { message: "If an account exists, reset instructions were generated." };
  if (process.env.NODE_ENV !== "production") {
    const clientUrl = (process.env.CLIENT_URL || "http://localhost:5174").split(",")[0].replace(/\/$/, "");
    response.resetUrl = `${clientUrl}/reset-password/${rawToken}`;
  }
  res.json(response);
});

export const resetPassword = asyncHandler(async (req, res) => {
  if (typeof req.body?.password !== "string" || req.body.password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }

  const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() }
  });

  if (!user) return res.status(400).json({ message: "Reset token is invalid or expired" });

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  sendAuth(res, user);
});

export const googleCallback = (req, res) => {
  const token = signToken(req.user);
  setAuthCookie(res, token);
  const clientUrl = (process.env.CLIENT_URL || "http://localhost:5174").split(",")[0].replace(/\/$/, "");
  res.redirect(`${clientUrl}/oauth/success`);
};
