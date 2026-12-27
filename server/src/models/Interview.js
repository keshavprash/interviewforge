import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["hr", "technical", "behavioral", "system_design", "custom"], required: true },
    role: { type: String, default: "Software Developer" },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
    categories: { type: [String], default: [] },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "CatalogEntry", default: null, index: true },
    catalogEntries: [{ type: mongoose.Schema.Types.ObjectId, ref: "CatalogEntry" }],
    customInstructions: { type: String, default: "" },
    questions: [
      {
        category: { type: String, default: "general" },
        prompt: String,
        answer: String,
        followUps: [String],
        followUpAnswers: [String],
        transcript: { type: String, default: "" },
        scores: {
          communication: Number,
          confidence: Number,
          technical: Number,
          completeness: Number,
          relevance: Number,
          overall: Number
        },
        feedback: {
          strengths: [String],
          weaknesses: [String],
          missingConcepts: [String],
          suggestedImprovements: [String]
        },
        askedAt: Date,
        answeredAt: Date
      }
    ],
    durationSeconds: { type: Number, default: 0 },
    timeLimitSeconds: { type: Number, default: 1800 },
    sessionStartedAt: Date,
    sessionEndedAt: Date,
    lastActivityAt: Date,
    currentQuestionIndex: { type: Number, default: 0 },
    transcript: { type: String, default: "" },
    transcriptUpdatedAt: Date,
    recordingUrl: String,
    recordingStorageProvider: { type: String, enum: ["cloudinary", "local"] },
    recordingFileName: String,
    report: {
      communicationScore: Number,
      confidenceScore: Number,
      technicalScore: Number,
      completenessScore: Number,
      relevanceScore: Number,
      overallScore: Number,
      recommendations: [String],
      strengths: [String],
      weaknesses: [String],
      missingConcepts: [String],
      suggestedImprovements: [String],
      generatedAt: Date
    },
    status: { type: String, enum: ["draft", "active", "paused", "completed", "expired"], default: "draft", index: true }
  },
  { timestamps: true }
);

interviewSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Interview", interviewSchema);
