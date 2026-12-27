import Interview from "../models/Interview.js";
import InterviewQuestion from "../models/InterviewQuestion.js";

const average = (questions, key) => {
  if (!questions.length) return 0;
  return Math.round(questions.reduce((sum, question) => sum + (question.scores?.[key] || 0), 0) / questions.length);
};

const unique = (values, limit = 8) => [...new Set(values.filter(Boolean))].slice(0, limit);

export const getOwnedInterview = (userId, interviewId) => Interview.findOne({ _id: interviewId, user: userId });

export const getSessionSnapshot = async ({ userId, interviewId }) => {
  const interview = await getOwnedInterview(userId, interviewId);
  if (!interview) return null;
  let questions = await InterviewQuestion.find({ interview: interviewId, user: userId }).sort("sequence createdAt");
  if (!questions.length && interview.status !== "completed" && interview.questions?.length) {
    questions = await InterviewQuestion.insertMany(interview.questions.map((question, sequence) => ({
      user: userId,
      interview: interviewId,
      category: question.category || "general",
      type: interview.type,
      difficulty: interview.difficulty,
      prompt: question.prompt,
      followUps: question.followUps || [],
      answer: question.answer || "",
      sequence,
      status: question.answer ? "answered" : "pending"
    })));
    interview.sessionStartedAt ||= interview.createdAt || new Date();
    interview.lastActivityAt = new Date();
    if (interview.status === "draft") interview.status = "active";
    await interview.save();
  }
  const elapsedSeconds = interview.sessionStartedAt
    ? Math.max(0, Math.floor((Date.now() - interview.sessionStartedAt.getTime()) / 1000))
    : interview.durationSeconds || 0;
  const remainingSeconds = Math.max(0, (interview.timeLimitSeconds || 0) - elapsedSeconds);
  return { interview, questions, elapsedSeconds, remainingSeconds };
};

export const saveSessionTranscript = async ({ userId, interviewId, transcript, questionId }) => {
  const interview = await getOwnedInterview(userId, interviewId);
  if (!interview) return null;

  const safeTranscript = String(transcript || "").slice(0, 100000);
  interview.transcript = safeTranscript;
  interview.transcriptUpdatedAt = new Date();
  interview.lastActivityAt = new Date();
  if (interview.status === "draft") interview.status = "active";
  await interview.save();

  if (questionId) {
    await InterviewQuestion.updateOne(
      { _id: questionId, interview: interviewId, user: userId },
      { transcript: safeTranscript, $set: { updatedAt: new Date() } }
    );
  }
  return interview;
};

export const buildDetailedReport = async ({ userId, interview }) => {
  const questions = await InterviewQuestion.find({ interview: interview._id, user: userId, status: { $in: ["answered", "skipped"] } }).sort("sequence");
  const scored = questions.filter((question) => question.status === "answered");
  const strengths = unique(scored.flatMap((question) => question.feedback?.strengths || []));
  const weaknesses = unique(scored.flatMap((question) => question.feedback?.weaknesses || []));
  const missingConcepts = unique(scored.flatMap((question) => question.feedback?.missingConcepts || []));
  const suggestedImprovements = unique(scored.flatMap((question) => question.feedback?.suggestedImprovements || []));

  return {
    communicationScore: average(scored, "communication"),
    confidenceScore: average(scored, "confidence"),
    technicalScore: average(scored, "technical"),
    completenessScore: average(scored, "completeness"),
    relevanceScore: average(scored, "relevance"),
    overallScore: average(scored, "overall"),
    strengths: strengths.length ? strengths : ["Completed the interview and established a useful practice baseline."],
    weaknesses: weaknesses.length ? weaknesses : ["More answer evidence is needed for a detailed assessment."],
    missingConcepts,
    suggestedImprovements: suggestedImprovements.length ? suggestedImprovements : ["Use a clear situation, action, and measurable result in each answer."],
    recommendations: suggestedImprovements.length ? suggestedImprovements : ["Keep practicing with structured, role-specific answers."],
    generatedAt: new Date()
  };
};

export const completeSession = async ({ userId, interviewId, durationSeconds }) => {
  const interview = await getOwnedInterview(userId, interviewId);
  if (!interview) return null;
  const calculatedDuration = interview.sessionStartedAt
    ? Math.floor((Date.now() - interview.sessionStartedAt.getTime()) / 1000)
    : 0;
  interview.durationSeconds = Math.min(
    interview.timeLimitSeconds || 7200,
    Math.max(0, Number(durationSeconds) || calculatedDuration || interview.durationSeconds || 0)
  );
  interview.sessionEndedAt = new Date();
  interview.lastActivityAt = new Date();
  const transcriptQuestions = await InterviewQuestion.find({ interview: interviewId, user: userId, status: "answered" }).sort("sequence").select("prompt answer followUpAnswers");
  if (transcriptQuestions.length) {
    interview.transcript = transcriptQuestions.map((question) => [
      `Interviewer: ${question.prompt}`,
      `Candidate: ${question.answer}`,
      ...(question.followUpAnswers || []).map((answer) => `Candidate follow-up: ${answer}`)
    ].filter(Boolean).join("\n")).join("\n\n");
    interview.transcriptUpdatedAt = new Date();
  }
  interview.report = await buildDetailedReport({ userId, interview });
  interview.status = "completed";
  await interview.save();
  return interview;
};

export const listInterviewHistory = async ({ userId, page = 1, limit = 20, type, status }) => {
  const query = { user: userId };
  if (["hr", "technical", "behavioral", "system_design", "custom"].includes(type)) query.type = type;
  if (["draft", "active", "paused", "completed", "expired"].includes(status)) query.status = status;
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const safePage = Math.max(1, Number(page) || 1);
  const [interviews, total] = await Promise.all([
    Interview.find(query)
      .select("type role difficulty status report durationSeconds timeLimitSeconds createdAt updatedAt")
      .sort("-createdAt")
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Interview.countDocuments(query)
  ]);
  return { interviews, pagination: { page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) } };
};

export const getInterviewAnalytics = async ({ userId }) => {
  const interviews = await Interview.find({ user: userId, status: "completed", "report.overallScore": { $exists: true } })
    .sort("createdAt")
    .select("type difficulty role report createdAt durationSeconds");
  const trends = interviews.map((interview) => ({
    id: interview._id,
    date: interview.createdAt,
    type: interview.type,
    overall: interview.report?.overallScore || 0,
    technical: interview.report?.technicalScore || 0,
    communication: interview.report?.communicationScore || 0,
    confidence: interview.report?.confidenceScore || 0
  }));
  const latest = trends.at(-1);
  const previous = trends.at(-2);
  return {
    totalInterviews: interviews.length,
    averageScore: interviews.length ? Math.round(interviews.reduce((sum, item) => sum + (item.report?.overallScore || 0), 0) / interviews.length) : 0,
    progress: latest && previous ? latest.overall - previous.overall : 0,
    totalPracticeMinutes: Math.round(interviews.reduce((sum, item) => sum + (item.durationSeconds || 0), 0) / 60),
    trends,
    byType: Object.values(interviews.reduce((groups, interview) => {
      const key = interview.type;
      groups[key] ||= { type: key, count: 0, total: 0 };
      groups[key].count += 1;
      groups[key].total += interview.report?.overallScore || 0;
      groups[key].averageScore = Math.round(groups[key].total / groups[key].count);
      return groups;
    }, {}))
  };
};
