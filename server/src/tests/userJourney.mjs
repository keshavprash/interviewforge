import { getOrCreateTestSession } from "./e2eAuthClient.mjs";

const session = await getOrCreateTestSession();
const expect = (condition, message) => { if (!condition) throw new Error(message); };

const profile = await session.authedRequest("/users/profile", { method: "PATCH", body: { name: "Journey Candidate", targetRole: "Full Stack Engineer", bio: "Preparing for product engineering interviews." } });
expect(profile.status === 200 && profile.data.user.targetRole === "Full Stack Engineer", "Profile update failed");

const pdf = Buffer.from("%PDF-1.3\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF", "utf8");
const formData = new FormData();
formData.append("resume", new Blob([pdf], { type: "application/pdf" }), "journey-resume.pdf");
const resume = await session.authedRequest("/resumes", { method: "POST", body: formData });
expect(resume.status === 201 && Number.isFinite(resume.data.resume.atsScore), "Resume analysis failed");

const catalog = await session.authedRequest("/catalog?kind=category");
const engineeringCategory = catalog.data?.entries?.find((entry) => entry.slug === "engineering");
expect(catalog.status === 200 && engineeringCategory, "Configurable interview catalog failed");
const start = await session.authedRequest("/interviews/v2", { method: "POST", body: { type: "technical", role: "Full Stack Engineer", difficulty: "medium", questionCount: 1, timeLimitSeconds: 600, categoryId: engineeringCategory._id } });
expect(start.status === 201 && start.data.interview.categories.includes("Engineering"), "Category-aware interview start failed");
const interviewId = start.data.interview._id;
const next = await session.authedRequest(`/interviews/v2/${interviewId}/next`);
expect(next.status === 200 && next.data.nextQuestion?._id, "Interview question retrieval failed");
const answer = await session.authedRequest(`/interviews/v2/${interviewId}/answer`, { method: "POST", body: { questionId: next.data.nextQuestion._id, answer: "I designed a Node API with indexed MongoDB queries, caching, tests, and measured latency improvements.", transcript: "I designed a Node API with indexed MongoDB queries, caching, tests, and measured latency improvements.", responseDurationSeconds: 45 } });
expect(answer.status === 200, "Interview answer failed");
const end = await session.authedRequest(`/interviews/v2/${interviewId}/end`, { method: "POST", body: { durationSeconds: 60 } });
expect(end.status === 200 && end.data.interview.report?.overallScore >= 0, "Interview report generation failed");

const challenges = await session.authedRequest("/coding/challenges");
expect(challenges.status === 200 && challenges.data.challenges.length, "Coding challenge listing failed");
const coding = await session.authedRequest(`/coding/challenges/${challenges.data.challenges[0]._id}/submit`, { method: "POST", body: { language: "javascript", code: "console.log('journey')" } });
expect(coding.status === 201, "Coding submission failed");

const dashboard = await session.authedRequest("/dashboard");
expect(dashboard.status === 200 && dashboard.data.resumeScores.length && dashboard.data.submissions.length, "Dashboard aggregation failed");
expect(dashboard.data.interviewAnalytics.totalInterviews >= 1, "Dashboard interview analytics failed");

const report = await session.authedRequest(`/interviews/v2/${interviewId}/report`);
expect(report.status === 200 && report.data.report, "Detailed report retrieval failed");
const notifications = await session.authedRequest("/notifications");
expect(notifications.status === 200 && notifications.data.notifications.length >= 2, "Persisted notifications failed");

const logout = await session.authedRequest("/auth/logout", { method: "POST" });
expect(logout.status === 200, "Logout failed");

console.log("User journey passed: profile -> resume -> interview -> report -> coding -> dashboard -> notifications -> logout");
