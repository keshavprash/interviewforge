const skillBank = [
  "javascript",
  "react",
  "node",
  "express",
  "mongodb",
  "typescript",
  "docker",
  "aws",
  "system design",
  "testing",
  "sql",
  "git"
];

export const analyzeResumeText = (text) => {
  const normalized = text.toLowerCase();
  const detectedSkills = skillBank.filter((skill) => normalized.includes(skill));
  const missingSkills = skillBank.filter((skill) => !detectedSkills.includes(skill)).slice(0, 6);
  const atsScore = Math.min(
    98,
    35 + detectedSkills.length * 5 + (normalized.includes("experience") ? 10 : 0) + (normalized.includes("project") ? 8 : 0)
  );

  return {
    atsScore,
    detectedSkills,
    missingSkills,
    suggestions: [
      "Add measurable impact bullets using action verbs and numeric outcomes.",
      "Mirror important keywords from target job descriptions naturally.",
      "Keep formatting ATS-friendly with simple headings and no dense tables.",
      missingSkills.length ? `Consider adding evidence for: ${missingSkills.slice(0, 3).join(", ")}.` : "Your core skills coverage looks strong."
    ]
  };
};

export const generateInterviewQuestions = ({ type, role, difficulty }) => {
  const base = {
    hr: ["Tell me about yourself.", "Why are you interested in this role?", "Describe a time you handled conflict."],
    technical: [`Explain a scalable architecture for a ${role} product.`, "How would you debug a slow API?", "Compare SQL and NoSQL tradeoffs."],
    behavioral: ["Tell me about a failure and what changed after it.", "How do you prioritize under pressure?", "Describe a time you mentored someone."],
    system_design: [`Design a resilient, scalable platform for ${role} users.`, "How would you partition data as traffic grows?", "Explain your reliability and observability strategy."],
    custom: [`Describe the experience most relevant to a ${role} role.`, "Walk through a difficult decision and its trade-offs.", "What topic should an interviewer explore more deeply with you?"]
  };

  return (base[type] || base.hr).map((prompt) => ({
    prompt: `${prompt} (${difficulty})`,
    followUps: ["Can you give a concrete example?", "What would you do differently next time?"]
  }));
};

export const scoreInterviewAnswer = (answer = "", expectedKeywords = []) => {
  const normalized = answer.trim();
  const words = normalized.split(/\s+/).filter(Boolean).length;
  const keywordHits = expectedKeywords.filter((keyword) => normalized.toLowerCase().includes(keyword.toLowerCase())).length;
  const communication = Math.min(100, 45 + Math.min(words, 120) * 0.35);
  const confidence = Math.min(100, 45 + (normalized.match(/\b(I|we|built|led|delivered|decided|achieved)\b/gi)?.length || 0) * 6);
  const technical = Math.min(100, 40 + keywordHits * 15 + (words > 60 ? 15 : 0));
  const completeness = Math.min(100, 30 + Math.min(words, 140) * 0.45 + (/\b(result|outcome|impact|trade-?off)\b/i.test(normalized) ? 10 : 0));
  const relevance = Math.min(100, 40 + keywordHits * 12 + (words >= 20 ? 15 : 0));
  const overall = Math.round((communication + confidence + technical + completeness + relevance) / 5);
  return { communication, confidence, technical, completeness, relevance, overall };
};

export const buildPerformanceReport = (questions) => {
  const totals = questions.reduce(
    (acc, q) => {
      acc.communication += q.scores?.communication || 0;
      acc.confidence += q.scores?.confidence || 0;
      acc.technical += q.scores?.technical || 0;
      acc.completeness += q.scores?.completeness || 0;
      acc.relevance += q.scores?.relevance || 0;
      return acc;
    },
    { communication: 0, confidence: 0, technical: 0, completeness: 0, relevance: 0 }
  );
  const count = Math.max(questions.length, 1);
  const communicationScore = Math.round(totals.communication / count);
  const confidenceScore = Math.round(totals.confidence / count);
  const technicalScore = Math.round(totals.technical / count);
  const completenessScore = Math.round(totals.completeness / count);
  const relevanceScore = Math.round(totals.relevance / count);
  const overallScore = Math.round((communicationScore + confidenceScore + technicalScore + completenessScore + relevanceScore) / 5);

  return {
    communicationScore,
    confidenceScore,
    technicalScore,
    completenessScore,
    relevanceScore,
    overallScore,
    recommendations: [
      "Use the STAR structure for behavioral answers.",
      "Add more implementation details when answering technical prompts.",
      "Practice concise openings before expanding into examples."
    ]
  };
};
