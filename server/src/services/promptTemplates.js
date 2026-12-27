export const prompts = {
  interviewQuestions: ({ type, role, difficulty, categories, resumeSkills, customInstructions, questionCount = 5 }) => {
    const categoryHint = categories?.length ? `Categories to focus on: ${categories.join(", ")}.` : "";
    const resumeHint = resumeSkills?.length ? `Resume skills detected: ${resumeSkills.join(", ")}. Use them where relevant.` : "";

    return [
      {
        role: "system",
        content:
          "You are an expert interview coach. Generate an interview question set as strict JSON."
      },
      {
        role: "user",
        content: [
          `Interview type: ${type}.`,
          `Role: ${role}.`,
          `Difficulty: ${difficulty}.`,
          categoryHint,
          resumeHint,
          customInstructions ? `Custom interview instructions: ${customInstructions}` : "",
          `Generate EXACTLY ${questionCount} questions in this JSON shape:`,
          "{\n  \"questions\": [\n    {\"category\": string, \"prompt\": string, \"followUps\": [string]}\n  ]\n}",
          "Ensure prompts are specific and include technical or behavioral expectations depending on type."
        ].filter(Boolean).join("\n")
      }
    ];
  },

  interviewFollowUp: ({ question, type, difficulty, lastAnswer, category }) => {
    return [
      { role: "system", content: "You generate concise, high-signal follow-up interview questions as strict JSON." },
      {
        role: "user",
        content: [
          `Type: ${type}. Difficulty: ${difficulty}. Category: ${category}.`,
          `Original question: ${question}`,
          `Candidate answer: ${lastAnswer || ""}`,
          "Return EXACTLY 2 follow-up questions in JSON:",
          "{\"followUps\":[string,string]}"
        ].join("\n")
      }
    ];
  },

  interviewFeedback: ({ type, role, difficulty, prompt, answer, category, resumeSkills }) => {
    return [
      { role: "system", content: "You are a senior interviewer. Score and give coaching feedback as strict JSON." },
      {
        role: "user",
        content: [
          `Interview type: ${type}.`,
          `Target role: ${role || "Software Developer"}. Difficulty: ${difficulty || "medium"}. Category: ${category || "general"}.`,
          resumeSkills?.length ? `Candidate resume skills: ${resumeSkills.join(", ")}.` : "",
          `Question: ${prompt}`,
          `Answer: ${answer || ""}`,
          "Return EXACTLY this JSON shape:",
          "{\n  \"scores\": {\n    \"communication\": number,\n    \"confidence\": number,\n    \"technical\": number,\n    \"completeness\": number,\n    \"relevance\": number,\n    \"overall\": number\n  },\n  \"strengths\": [string],\n  \"weaknesses\": [string],\n  \"missingConcepts\": [string],\n  \"suggestedImprovements\": [string]\n}",
          "Scores must be integers 0-100. Keep lists to max 5 items each."
        ].join("\n")
      }
    ];
  },

  interviewReport: ({ interview, questionFeedback }) => {
    return [
      { role: "system", content: "You are a rigorous interview coach. Synthesize a concise final report as strict JSON." },
      {
        role: "user",
        content: [
          `Interview: ${interview.type}, ${interview.role}, ${interview.difficulty}.`,
          `Question feedback: ${JSON.stringify(questionFeedback)}`,
          "Return JSON with arrays strengths, weaknesses, missingConcepts, suggestedImprovements (maximum 6 each)."
        ].join("\n")
      }
    ];
  }
};
