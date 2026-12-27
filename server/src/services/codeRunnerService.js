import { judge0Config } from "../config/judge0.js";
import { pollJudge0, submitToJudge0 } from "./judge0Service.js";

const jsLanguageIdMap = {
  javascript: 92, // JavaScript (Node)
  python: 71,
  java: 62,
  cpp: 54,
  c: 50
};

const languageIdFromAppLanguage = (language) => {
  const key = String(language || "").toLowerCase();
  return jsLanguageIdMap[key] || null;
};

export const evaluateSubmission = async ({ language, code, challenge }) => {
  const languageId = languageIdFromAppLanguage(language);
  if (!languageId) {
    return {
      status: "runtime_error",
      passedTests: 0,
      totalTests: challenge.testCases.length,
      runtimeMs: 0,
      score: 0,
      testCaseResults: [],
      judge0Token: null,
      memoryUsage: null
    };
  }

  const tests = challenge.testCases || [];
  const totalTests = tests.length;

  const testCaseResults = [];
  let passedTests = 0;

  const start = Date.now();

  // Execute tests sequentially to keep memory pressure low.
  let lastExecutionTime = null;
  let lastMemoryUsage = null;
  let lastJudge0Token = null;
  let judge0Unavailable = false;

  for (const test of tests) {
    if (judge0Unavailable) {
      testCaseResults.push({
        input: (test.input ?? "").toString(),
        expectedOutput: (test.expectedOutput ?? "").toString(),
        actualOutput: "",
        passed: false,
        status: "runtime_error"
      });
      continue;
    }
    const expectedOutput = (test.expectedOutput ?? "").toString();
    const stdin = (test.input ?? "").toString();

    let result;
    try {
      const token = await submitToJudge0({
        languageId,
        sourceCode: code,
        stdin,
        expectedOutput
      });
      result = await pollJudge0(token);
      lastJudge0Token = token;
      lastExecutionTime = result?.executionTime ?? null;
      lastMemoryUsage = result?.memoryUsage ?? null;
    } catch (err) {
      judge0Unavailable = true;
      result = {
        status: "runtime_error",
        stdout: "",
        stderr: err.message
      };
    }

    const actualOutput = (result?.stdout ?? "").toString().trim();
    const expectedTrimmed = expectedOutput.trim();

    const passed = result.status === "accepted" && actualOutput === expectedTrimmed;
    if (passed) passedTests += 1;

    testCaseResults.push({
      input: stdin,
      expectedOutput: expectedOutput,
      actualOutput: actualOutput,
      passed,
      status:
        passed
          ? "passed"
          : result.status === "runtime_error"
            ? "runtime_error"
            : "wrong_answer"
    });
  }

  const status = judge0Unavailable ? "runtime_error" : passedTests === totalTests ? "accepted" : "wrong_answer";
  const executionTime = Date.now() - start;

  return {
    status,
    passedTests,
    totalTests,
    runtimeMs: executionTime,
    score: totalTests ? Math.round((passedTests / totalTests) * 100) : 0,
    testCaseResults,

    judge0Token: lastJudge0Token,
    executionTime: lastExecutionTime ?? executionTime,
    memoryUsage: lastMemoryUsage,

    // Optional judge0 warning for frontend
    ...(judge0Unavailable
      ? {
        judge0Unavailable: true,
        judge0UnavailableBaseUrl: judge0Config.baseUrl
      }
      : {})
  };
};
