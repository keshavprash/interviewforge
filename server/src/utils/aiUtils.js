const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

export const extractJson = (value) => {
  if (!value || typeof value !== "string") return null;
  const cleaned = value.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const objectStart = cleaned.indexOf("{");
    const objectEnd = cleaned.lastIndexOf("}");
    if (objectStart < 0 || objectEnd <= objectStart) return null;
    try {
      return JSON.parse(cleaned.slice(objectStart, objectEnd + 1));
    } catch {
      return null;
    }
  }
};

export const clampScore = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(Math.min(100, Math.max(0, number))) : fallback;
};

export const normalizeFeedback = (feedback = {}) => {
  const scores = feedback.scores || {};
  const normalizedScores = {
    communication: clampScore(scores.communication),
    confidence: clampScore(scores.confidence),
    technical: clampScore(scores.technical),
    completeness: clampScore(scores.completeness),
    relevance: clampScore(scores.relevance)
  };
  normalizedScores.overall = clampScore(
    scores.overall,
    Math.round(Object.values(normalizedScores).reduce((sum, score) => sum + score, 0) / 5)
  );

  const list = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === "string" && item.trim()).slice(0, 6) : []);
  return {
    scores: normalizedScores,
    strengths: list(feedback.strengths),
    weaknesses: list(feedback.weaknesses),
    missingConcepts: list(feedback.missingConcepts || feedback.missingPoints),
    suggestedImprovements: list(feedback.suggestedImprovements || feedback.recommendations)
  };
};

export const withRetry = async (operation, { attempts = 3, baseDelayMs = 500, shouldRetry } = {}) => {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const retryable = shouldRetry ? shouldRetry(error) : true;
      if (!retryable || attempt === attempts - 1) throw error;
      const retryAfter = Number(error?.headers?.["retry-after"] || error?.response?.headers?.["retry-after"]);
      await sleep(Number.isFinite(retryAfter) ? retryAfter * 1000 : baseDelayMs * 2 ** attempt);
    }
  }
  throw lastError;
};
