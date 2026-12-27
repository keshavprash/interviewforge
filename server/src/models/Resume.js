import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    originalName: { type: String, required: true },
    cloudinaryUrl: { type: String },
    cloudinaryPublicId: String,
    storageProvider: { type: String, enum: ["cloudinary", "local"], default: "cloudinary" },
    localFileName: String,
    atsScore: { type: Number, min: 0, max: 100, default: 0 },
    detectedSkills: [String],
    missingSkills: [String],
    suggestions: [String],
    parsedText: String
  },
  { timestamps: true }
);

resumeSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Resume", resumeSchema);
