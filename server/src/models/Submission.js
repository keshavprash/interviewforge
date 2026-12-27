import mongoose from "mongoose";

const testCaseResultSchema = new mongoose.Schema(
  {
    input: String,
    expectedOutput: String,
    actualOutput: String,
    passed: { type: Boolean, default: false },
    status: { type: String, enum: ["passed", "wrong_answer", "runtime_error", "compile_error"], default: "wrong_answer" }
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    challenge: { type: mongoose.Schema.Types.ObjectId, ref: "CodingChallenge", required: true },

    // Submission details
    language: { type: String, required: true },
    code: { type: String, required: true },

    // Compatibility fields (existing)
    status: { type: String, enum: ["accepted", "wrong_answer", "runtime_error"], default: "wrong_answer" },
    passedTests: { type: Number, default: 0 },
    totalTests: { type: Number, default: 0 },
    runtimeMs: Number,
    score: { type: Number, default: 0 },

    // Judge0 details (new)
    judge0Token: String,
    executionTime: Number,
    memoryUsage: Number,
    sourceCode: { type: String },
    stdin: { type: String },

    // Judge0 offline diagnostics (optional)
    judge0Unavailable: { type: Boolean, default: false },
    judge0UnavailableBaseUrl: { type: String },


    // Per-test evaluation (new)
    testCaseResults: [testCaseResultSchema]
  },
  { timestamps: true }
);

submissionSchema.index({ user: 1, createdAt: -1 });
submissionSchema.index({ challenge: 1, status: 1 });

export default mongoose.model("Submission", submissionSchema);
