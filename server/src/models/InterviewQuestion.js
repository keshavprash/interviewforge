import mongoose from "mongoose";

const interviewQuestionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    interview: { type: mongoose.Schema.Types.ObjectId, ref: "Interview", required: true, index: true },

    category: { type: String, default: "general", index: true },
    type: {
      type: String,
      enum: ["hr", "technical", "behavioral", "system_design", "custom"],
      required: true
    },

    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
    prompt: { type: String, required: true },

    // Follow-ups are stored to keep session deterministic.
    followUps: { type: [String], default: [] },
    parentQuestion: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewQuestion", default: null },
    sequence: { type: Number, default: 0 },

    // Answer lifecycle
    answer: { type: String, default: "" },
    followUpAnswers: { type: [String], default: [] },
    transcript: { type: String, default: "" },

    // AI feedback (Phase 4)
    scores: {
      communication: { type: Number, default: 0 },
      confidence: { type: Number, default: 0 },
      technical: { type: Number, default: 0 },
      completeness: { type: Number, default: 0 },
      relevance: { type: Number, default: 0 },
      overall: { type: Number, default: 0 }
    },

    feedback: {
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      missingConcepts: { type: [String], default: [] },
      suggestedImprovements: { type: [String], default: [] }
    },

    status: { type: String, enum: ["pending", "active", "answered", "skipped"], default: "pending" },
    askedAt: Date,
    answeredAt: Date,
    responseDurationSeconds: { type: Number, default: 0 }
  },
  { timestamps: true }
);

interviewQuestionSchema.index({ interview: 1, sequence: 1 }, { unique: true });

export default mongoose.model("InterviewQuestion", interviewQuestionSchema);
