export const judge0Config = {
  baseUrl: process.env.JUDGE0_API_URL || "http://localhost:23500/v1",
  apiKey: process.env.JUDGE0_API_KEY || undefined,
  // Timeouts + polling
  executionTimeout: Number(process.env.JUDGE0_EXECUTION_TIMEOUT || 2_000), // ms per test
  maxPollAttempts: Number(process.env.JUDGE0_MAX_POLL_ATTEMPTS || 60), // ~ maxPollAttempts * pollInterval
  pollIntervalMs: Number(process.env.JUDGE0_POLL_INTERVAL_MS || 1_000),
  // Resource limits (Judge0 expects these as part of the run request)
  cpuLimit: Number(process.env.JUDGE0_CPU_LIMIT || 1), // seconds
  memoryLimitMb: Number(process.env.JUDGE0_MEMORY_LIMIT_MB || 256),
  maxOutputSizeKb: Number(process.env.JUDGE0_MAX_OUTPUT_SIZE_KB || 256)
};

