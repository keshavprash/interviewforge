import Interview from "../models/Interview.js";
import InterviewQuestion from "../models/InterviewQuestion.js";
import Resume from "../models/Resume.js";
import { completeSession, getSessionSnapshot } from "./interviewService.js";
import { openAIChat } from "./openAIService.js";
import { prompts } from "./promptTemplates.js";
import { extractJson, normalizeFeedback } from "../utils/aiUtils.js";
import Question from "../models/Question.js";
import { resolveCatalogContext } from "./catalogService.js";

const guessResumeSkills = async (userId) => {
  const resume = await Resume.findOne({ user: userId }).sort("-createdAt").select("detectedSkills").lean();
  if (!resume?.detectedSkills) return [];
  return resume.detectedSkills;
};

const fallbackQuestionSet = async ({ type, role, difficulty, categories, questionCount = 5 }) => {
  const { generateInterviewQuestions } = await import("./aiService.js");
  const questions = generateInterviewQuestions({ type, role, difficulty });
  const supplemental = [
    { prompt: `Which trade-off matters most when delivering as a ${role}, and why? (${difficulty})`, followUps: [] },
    { prompt: `Describe how you would measure success in this ${role} role. (${difficulty})`, followUps: [] },
    { prompt: `Walk through a difficult problem you solved and the evidence behind your decision. (${difficulty})`, followUps: [] },
    { prompt: `How do you identify and reduce risk before implementation? (${difficulty})`, followUps: [] },
    { prompt: `What would you improve about a recent project if you rebuilt it today? (${difficulty})`, followUps: [] },
    { prompt: `Explain how you communicate an important technical decision to stakeholders. (${difficulty})`, followUps: [] },
    { prompt: `How do you validate assumptions when requirements are incomplete? (${difficulty})`, followUps: [] }
  ];
  return [...questions, ...supplemental].slice(0, Math.min(10, Number(questionCount) || 5)).map((question, index) => ({
    category: categories?.[index % Math.max(categories.length, 1)] || question.category || "general",
    prompt: question.prompt,
    followUps: question.followUps || []
  }));
};

export const generateInterviewSet = async ({ userId, type, role, difficulty, categories, customInstructions, questionCount, catalogIds = [] }) => {
  const resumeSkills = await guessResumeSkills(userId);
  const requestedCount = Math.min(10, Number(questionCount) || 5);
  const curatedDocs = catalogIds.length ? await Question.find({
    difficulty,
    $or: [{ category: { $in: catalogIds } }, { catalogEntries: { $in: catalogIds } }]
  }).sort("createdAt").limit(requestedCount).lean() : [];
  const curated = curatedDocs.map((question) => ({ category: categories?.[0] || question.type || "general", prompt: question.prompt, followUps: [] }));
  const mergeQuestions = (...groups) => groups.flat().filter((question, index, all) => question?.prompt && all.findIndex((item) => item?.prompt === question.prompt) === index).slice(0, requestedCount);

  if (!process.env.OPENAI_API_KEY) return mergeQuestions(curated, await fallbackQuestionSet({ type, role, difficulty, categories, questionCount }));

  try {
    const messages = prompts.interviewQuestions({ type, role, difficulty, categories, resumeSkills, customInstructions, questionCount });
    const content = await openAIChat({ model: process.env.OPENAI_MODEL, messages, temperature: 0.3, maxTokens: 1200 });
    const parsed = extractJson(content);
    const questions = (parsed?.questions || [])
      .filter((question) => typeof question?.prompt === "string" && question.prompt.trim())
      .map((question) => ({
        category: typeof question.category === "string" ? question.category.slice(0, 100) : "general",
        prompt: question.prompt.trim().slice(0, 2000),
        followUps: Array.isArray(question.followUps) ? question.followUps.filter((item) => typeof item === "string").slice(0, 2) : []
      }));
    if (questions.length) {
      const fallback = await fallbackQuestionSet({ type, role, difficulty, categories, questionCount: requestedCount });
      return mergeQuestions(curated, questions, fallback);
    }
  } catch (error) {
    console.warn(`OpenAI question generation failed; using fallback: ${error.message}`);
  }

  return mergeQuestions(curated, await fallbackQuestionSet({ type, role, difficulty, categories, questionCount }));
};

export const generateFollowUps = async ({ type, difficulty, question, category, lastAnswer }) => {
  if (!process.env.OPENAI_API_KEY) {
    return ["Can you give a concrete example?", "What would you do differently next time?"].slice(0, 2);
  }

  try {
    const messages = prompts.interviewFollowUp({ type, difficulty, question, lastAnswer, category });
    const content = await openAIChat({ model: process.env.OPENAI_MODEL, messages, temperature: 0.2, maxTokens: 250 });
    const parsed = extractJson(content);
    return parsed?.followUps?.filter(Boolean).slice(0, 2) || ["Can you elaborate?", "What trade-offs did you consider?"];
  } catch (error) {
    console.warn(`OpenAI follow-up generation failed; using fallback: ${error.message}`);
    return ["Can you give a concrete example?", "What trade-offs did you consider?"];
  }
};

export const generateFeedback = async ({ type, role, difficulty, prompt, answer, category, userId }) => {
  const fallback = async () => {
    const { scoreInterviewAnswer } = await import("./aiService.js");
    const scores = scoreInterviewAnswer(answer, ["api", "database", "scale", "team", "impact"]);
    return normalizeFeedback({
      scores,
      strengths: answer.trim().split(/\s+/).length >= 20 ? ["The answer provides a useful level of context."] : [],
      weaknesses: answer.trim().split(/\s+/).length < 20 ? ["The answer is too brief to demonstrate depth."] : ["The answer could use more measurable evidence."],
      missingConcepts: ["A concrete outcome or trade-off"],
      suggestedImprovements: ["Use the STAR structure and quantify the result where possible."]
    });
  };

  if (!process.env.OPENAI_API_KEY) {
    return fallback();
  }

  try {
    const resumeSkills = userId ? await guessResumeSkills(userId) : [];
    const messages = prompts.interviewFeedback({ type, role, difficulty, prompt, answer, category, resumeSkills });
    const content = await openAIChat({ model: process.env.OPENAI_MODEL, messages, temperature: 0.2, maxTokens: 750 });
    const parsed = extractJson(content);
    if (!parsed) throw new Error("OpenAI returned invalid feedback JSON");
    return normalizeFeedback(parsed);
  } catch (error) {
    console.warn(`OpenAI feedback generation failed; using fallback: ${error.message}`);
    return fallback();
  }
};

export const startInterviewSession = async ({ userId, type, role, difficulty, categories, customInstructions, questionCount, timeLimitSeconds, categoryId, contextIds }) => {
  const { category, contexts } = await resolveCatalogContext({ categoryId, contextIds });
  const catalogLabels = [category, ...contexts].filter(Boolean).map((entry) => entry.name);
  const effectiveCategories = [...new Set([...(categories || []), ...catalogLabels])].slice(0, 10);
  const catalogIds = [category?._id, ...contexts.map((entry) => entry._id)].filter(Boolean);
  const questionSet = await generateInterviewSet({ userId, type, role, difficulty, categories: effectiveCategories, customInstructions, questionCount, catalogIds });
  const now = new Date();
  const interview = await Interview.create({
    user: userId,
    type,
    role,
    difficulty,
    categories: effectiveCategories,
    category: category?._id || null,
    catalogEntries: contexts.map((entry) => entry._id),
    customInstructions,
    timeLimitSeconds: Math.min(7200, Math.max(300, Number(timeLimitSeconds) || 1800)),
    sessionStartedAt: now,
    lastActivityAt: now,
    status: "active"
  });

  // Store both:
  // - denormalized Interview.questions (backward compatibility)
  // - normalized InterviewQuestion docs (Phase 2+).
  interview.questions = questionSet.map((q) => ({
    category: q.category || "general",
    prompt: q.prompt,
    answer: "",
    followUps: q.followUps || [],
    scores: { communication: 0, confidence: 0, technical: 0, completeness: 0, relevance: 0, overall: 0 }
  }));
  await interview.save();

  await InterviewQuestion.insertMany(
    questionSet.map((q, sequence) => ({
      user: userId,
      interview: interview._id,
      category: q.category || "general",
      type,
      difficulty,
      prompt: q.prompt,
      sequence,
      followUps: q.followUps || [],
      status: "pending"
    }))
  );

  return interview;
};

export const getNextQuestion = async ({ userId, interviewId }) => {
  const session = await getSessionSnapshot({ userId, interviewId });
  if (!session) return null;
  const { interview, remainingSeconds } = session;
  if (interview.status === "completed" || remainingSeconds === 0) {
    if (interview.status !== "completed") await completeSession({ userId, interviewId });
    return { interviewId: interview._id, nextQuestion: null, remainingSeconds: 0, completed: true };
  }

  const next = await InterviewQuestion.findOne({ interview: interview._id, user: userId, status: { $in: ["active", "pending"] } }).sort("sequence createdAt");
  if (next && next.status === "pending") {
    next.status = "active";
    next.askedAt = new Date();
    await next.save();
  }
  return { interviewId: interview._id, nextQuestion: next, remainingSeconds, completed: !next };
};

export const submitAnswer = async ({ userId, interviewId, questionId, answer, transcript, responseDurationSeconds, followUpIndex }) => {
  const interview = await Interview.findOne({ _id: interviewId, user: userId });
  if (!interview) return null;
  if (interview.status === "completed") {
    const error = new Error("Interview is already completed");
    error.statusCode = 409;
    throw error;
  }
  if (interview.sessionStartedAt && Date.now() - interview.sessionStartedAt.getTime() >= (interview.timeLimitSeconds || 0) * 1000) {
    await completeSession({ userId, interviewId });
    const error = new Error("Interview time limit has expired");
    error.statusCode = 409;
    throw error;
  }

  const qdoc = await InterviewQuestion.findOne({ _id: questionId, user: userId, interview: interviewId });
  if (!qdoc) return null;
  if (qdoc.status === "answered") {
    const error = new Error("Question has already been answered");
    error.statusCode = 409;
    throw error;
  }

  const isFollowUp = Number.isInteger(followUpIndex) && followUpIndex >= 0;
  if (isFollowUp) qdoc.followUpAnswers.set(followUpIndex, answer);
  else qdoc.answer = answer;
  qdoc.transcript = transcript || qdoc.transcript || answer;
  qdoc.status = "answered";
  qdoc.answeredAt = new Date();
  qdoc.responseDurationSeconds = Math.max(0, Number(responseDurationSeconds) || 0);

  const combinedAnswer = [qdoc.answer, ...(qdoc.followUpAnswers || [])].filter(Boolean).join("\n");
  const feedback = await generateFeedback({
    type: interview.type,
    role: interview.role,
    difficulty: interview.difficulty,
    category: qdoc.category,
    prompt: qdoc.prompt,
    answer: combinedAnswer,
    userId
  });
  qdoc.scores = feedback.scores;
  qdoc.feedback = {
    strengths: feedback.strengths,
    weaknesses: feedback.weaknesses,
    missingConcepts: feedback.missingConcepts,
    suggestedImprovements: feedback.suggestedImprovements
  };
  if (!qdoc.parentQuestion) {
    qdoc.followUps = await generateFollowUps({
      type: interview.type,
      difficulty: interview.difficulty,
      question: qdoc.prompt,
      category: qdoc.category,
      lastAnswer: combinedAnswer
    });
  }

  await qdoc.save();

  if (!qdoc.parentQuestion && qdoc.followUps.length) {
    const existingFollowUps = await InterviewQuestion.countDocuments({ parentQuestion: qdoc._id, user: userId });
    if (!existingFollowUps) {
      await InterviewQuestion.insertMany(qdoc.followUps.map((prompt, index) => ({
        user: userId,
        interview: interviewId,
        parentQuestion: qdoc._id,
        category: qdoc.category,
        type: interview.type,
        difficulty: interview.difficulty,
        prompt,
        sequence: qdoc.sequence + (index + 1) / 10,
        status: "pending"
      })));
    }
  }

  // update denormalized interview.questions as well for backward compatibility.
  const idx = interview.questions.findIndex((x) => x.prompt === qdoc.prompt);
  if (idx >= 0) {
    interview.questions[idx].answer = qdoc.answer;
    interview.questions[idx].transcript = qdoc.transcript;
    interview.questions[idx].followUps = qdoc.followUps;
    interview.questions[idx].followUpAnswers = qdoc.followUpAnswers;
    interview.questions[idx].answeredAt = qdoc.answeredAt;
    interview.questions[idx].scores = {
      communication: feedback.scores.communication,
      confidence: feedback.scores.confidence,
      technical: feedback.scores.technical,
      completeness: feedback.scores.completeness,
      relevance: feedback.scores.relevance,
      overall: feedback.scores.overall
    };
    interview.questions[idx].feedback = qdoc.feedback;
  }
  interview.lastActivityAt = new Date();
  interview.currentQuestionIndex = Math.min(interview.questions.length, Math.max(interview.currentQuestionIndex || 0, qdoc.sequence + 1));

  // compute report when all answered
  const answeredCount = await InterviewQuestion.countDocuments({ interview: interviewId, user: userId, status: "answered" });
  const totalCount = await InterviewQuestion.countDocuments({ interview: interviewId, user: userId });

  await interview.save();
  const completedInterview = answeredCount >= totalCount
    ? await completeSession({ userId, interviewId })
    : interview;
  return { interview: completedInterview, question: qdoc, feedback, followUps: qdoc.followUps };
};
