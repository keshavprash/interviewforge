import CodingChallenge from "../models/CodingChallenge.js";
import Interview from "../models/Interview.js";
import Question from "../models/Question.js";
import Resume from "../models/Resume.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import CatalogEntry from "../models/CatalogEntry.js";

export const adminAnalytics = asyncHandler(async (_req, res) => {
  const [users, resumes, interviews, catalogEntries] = await Promise.all([User.countDocuments(), Resume.countDocuments(), Interview.countDocuments(), CatalogEntry.countDocuments()]);
  res.json({ metrics: { users, resumes, interviews, catalogEntries } });
});

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("name email role avatar provider isVerified lastLoginAt createdAt").sort("-createdAt");
  res.json({ users });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  if (!["user", "admin"].includes(req.body?.role)) return res.status(400).json({ message: "role must be user or admin" });
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
});

export const createQuestion = asyncHandler(async (req, res) => {
  const { type, difficulty, role, prompt, expectedKeywords, category, catalogEntries } = req.body || {};
  if (typeof prompt !== "string" || !prompt.trim()) return res.status(400).json({ message: "prompt is required" });
  const contextIds = Array.isArray(catalogEntries) ? catalogEntries : [];
  const requestedCatalogIds = [category, ...contextIds].filter(Boolean);
  if (requestedCatalogIds.length) {
    const entries = await CatalogEntry.find({ _id: { $in: requestedCatalogIds }, active: true }).select("kind").lean();
    if (entries.length !== new Set(requestedCatalogIds.map(String)).size) return res.status(400).json({ message: "One or more catalog entries are invalid or inactive" });
    if (category && !entries.some((entry) => String(entry._id) === String(category) && entry.kind === "category")) return res.status(400).json({ message: "category must reference an active category" });
  }
  const question = await Question.create({ type, difficulty, role, prompt: prompt.trim(), expectedKeywords, category: category || null, catalogEntries: contextIds, createdBy: req.user._id });
  res.status(201).json({ question });
});

export const listQuestions = asyncHandler(async (_req, res) => {
  const questions = await Question.find().sort("-createdAt");
  res.json({ questions });
});

export const createChallenge = asyncHandler(async (req, res) => {
  const { title, slug, description, difficulty, tags, starterCode, testCases } = req.body || {};
  if (![title, slug, description].every((value) => typeof value === "string" && value.trim())) {
    return res.status(400).json({ message: "title, slug, and description are required" });
  }
  if (!Array.isArray(testCases) || !testCases.length) return res.status(400).json({ message: "At least one test case is required" });
  const challenge = await CodingChallenge.create({ title, slug, description, difficulty, tags, starterCode, testCases, createdBy: req.user._id });
  res.status(201).json({ challenge });
});
