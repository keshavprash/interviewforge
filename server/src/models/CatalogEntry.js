import mongoose from "mongoose";

const catalogEntrySchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ["category", "exam", "role", "company"], required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    description: { type: String, default: "", maxlength: 500 },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: "CatalogEntry", default: null, index: true },
    active: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
  },
  { timestamps: true }
);

catalogEntrySchema.index({ kind: 1, slug: 1 }, { unique: true });

export default mongoose.model("CatalogEntry", catalogEntrySchema);
