import mongoose from "mongoose";

const testCaseSchema = new mongoose.Schema(
  {
    input: String,
    expectedOutput: String,
    isHidden: { type: Boolean, default: false }
  },
  { _id: false }
);

const challengeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, unique: true, required: true },
    description: { type: String, required: true },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "easy" },
    tags: [String],
    starterCode: {
      javascript: String,
      python: String,
      cpp: String,
      java: String
    },
    testCases: [testCaseSchema],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

challengeSchema.index({ difficulty: 1, title: 1 });

export default mongoose.model("CodingChallenge", challengeSchema);
