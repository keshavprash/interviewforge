import assert from "node:assert/strict";
import test from "node:test";
import { analyzeResumeText, buildPerformanceReport, scoreInterviewAnswer } from "../services/aiService.js";
import { evaluateSubmission } from "../services/codeRunnerService.js";
import { clampScore, extractJson, normalizeFeedback } from "../utils/aiUtils.js";

test("extractJson accepts fenced JSON and rejects invalid content", () => {
  assert.deepEqual(extractJson('```json\n{"ok":true}\n```'), { ok: true });
  assert.equal(extractJson("not json"), null);
});

test("feedback scores are clamped and overall is derived", () => {
  assert.equal(clampScore(140), 100);
  assert.equal(clampScore(-10), 0);
  const feedback = normalizeFeedback({ scores: { communication: 100, confidence: 80, technical: 60, completeness: 40, relevance: 20 } });
  assert.equal(feedback.scores.overall, 60);
});

test("resume and interview fallbacks return bounded scores", () => {
  const resume = analyzeResumeText("JavaScript React Node experience project");
  assert.ok(resume.atsScore >= 0 && resume.atsScore <= 100);
  assert.ok(resume.detectedSkills.includes("javascript"));
  const scores = scoreInterviewAnswer("I built an API and database with my team and measured impact.", ["api", "database"]);
  const report = buildPerformanceReport([{ scores }]);
  assert.equal(report.overallScore, scores.overall);
});

test("unsupported code language fails safely without an external runner", async () => {
  const result = await evaluateSubmission({ language: "brainfuck", code: "+", challenge: { testCases: [{ input: "", expectedOutput: "" }] } });
  assert.equal(result.status, "runtime_error");
  assert.equal(result.totalTests, 1);
});
