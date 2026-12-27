import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, trim: true, maxlength: 100 },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
    role: { type: String, default: "Software Developer" },
    prompt: { type: String, required: true },
    expectedKeywords: [String],
    category: { type: mongoose.Schema.Types.ObjectId, ref: "CatalogEntry", default: null, index: true },
    catalogEntries: [{ type: mongoose.Schema.Types.ObjectId, ref: "CatalogEntry" }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

export default mongoose.model("Question", questionSchema);
