import mongoose from "mongoose";
import CatalogEntry from "../models/CatalogEntry.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const kinds = ["category", "exam", "role", "company"];
const slugify = (value) => String(value || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const listCatalog = asyncHandler(async (req, res) => {
  const query = { active: true };
  if (req.query.kind) {
    if (!kinds.includes(req.query.kind)) return res.status(400).json({ message: "Invalid catalog kind" });
    query.kind = req.query.kind;
  }
  if (req.query.parent) {
    if (!mongoose.isValidObjectId(req.query.parent)) return res.status(400).json({ message: "Invalid parent identifier" });
    query.parent = req.query.parent;
  }
  const entries = await CatalogEntry.find(query).sort("kind name").lean();
  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
  res.json({ entries });
});

export const listAdminCatalog = asyncHandler(async (_req, res) => {
  const entries = await CatalogEntry.find().populate("parent", "name kind").sort("kind name");
  res.json({ entries });
});

export const createCatalogEntry = asyncHandler(async (req, res) => {
  const { kind, name, description = "", parent = null } = req.body || {};
  if (!kinds.includes(kind)) return res.status(400).json({ message: "kind must be category, exam, role, or company" });
  if (typeof name !== "string" || !name.trim()) return res.status(400).json({ message: "name is required" });
  if (parent && !mongoose.isValidObjectId(parent)) return res.status(400).json({ message: "Invalid parent identifier" });
  const slug = slugify(req.body.slug || name);
  if (!slug) return res.status(400).json({ message: "A valid slug is required" });
  const entry = await CatalogEntry.create({ kind, name: name.trim(), slug, description: String(description).trim(), parent: parent || null, createdBy: req.user._id });
  res.status(201).json({ entry });
});

export const updateCatalogEntry = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body?.name !== undefined) updates.name = String(req.body.name).trim();
  if (req.body?.description !== undefined) updates.description = String(req.body.description).trim();
  if (req.body?.active !== undefined) updates.active = Boolean(req.body.active);
  if (req.body?.parent !== undefined) updates.parent = req.body.parent || null;
  if (!Object.keys(updates).length) return res.status(400).json({ message: "No supported fields were provided" });
  const entry = await CatalogEntry.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!entry) return res.status(404).json({ message: "Catalog entry not found" });
  res.json({ entry });
});
