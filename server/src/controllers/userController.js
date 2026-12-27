import validator from "validator";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { publicUser } from "../utils/publicUser.js";

export const getProfile = (req, res) => res.json({ user: publicUser(req.user) });

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body?.name !== undefined) {
    if (typeof req.body.name !== "string" || !req.body.name.trim()) return res.status(400).json({ message: "Name is required" });
    updates.name = req.body.name.trim().slice(0, 80);
  }
  if (req.body?.bio !== undefined) {
    if (typeof req.body.bio !== "string") return res.status(400).json({ message: "Bio must be a string" });
    updates.bio = req.body.bio.trim().slice(0, 500);
  }
  if (req.body?.targetRole !== undefined) {
    if (typeof req.body.targetRole !== "string") return res.status(400).json({ message: "Target role must be a string" });
    updates.targetRole = req.body.targetRole.trim().slice(0, 100);
  }
  if (req.body?.avatar !== undefined) {
    const avatar = String(req.body.avatar || "").trim();
    if (avatar && !validator.isURL(avatar, { protocols: ["http", "https"], require_protocol: true })) {
      return res.status(400).json({ message: "Avatar must be a valid HTTP(S) URL" });
    }
    updates.avatar = avatar;
  }
  if (!Object.keys(updates).length) return res.status(400).json({ message: "No supported profile fields were provided" });

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ user: publicUser(user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (req.user.provider !== "local") return res.status(400).json({ message: "Password changes are unavailable for OAuth accounts" });
  if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
    return res.status(400).json({ message: "Current and new passwords are required" });
  }
  if (newPassword.length < 8) return res.status(400).json({ message: "New password must be at least 8 characters" });
  if (currentPassword === newPassword) return res.status(400).json({ message: "New password must be different" });

  const user = await User.findById(req.user._id).select("+password");
  if (!user || !(await user.comparePassword(currentPassword))) return res.status(401).json({ message: "Current password is incorrect" });
  user.password = newPassword;
  await user.save();
  res.json({ message: "Password updated successfully" });
});
