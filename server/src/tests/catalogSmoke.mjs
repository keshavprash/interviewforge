import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";
import { getOrCreateTestSession } from "./e2eAuthClient.mjs";

dotenv.config();
const expect = (condition, message) => { if (!condition) throw new Error(message); };
const session = await getOrCreateTestSession();

await mongoose.connect(process.env.MONGODB_URI);
await User.updateOne({ email: session.email }, { role: "admin" });
await mongoose.disconnect();

const suffix = Date.now();
const category = await session.authedRequest("/admin/catalog", { method: "POST", body: { kind: "category", name: `Test Domain ${suffix}`, description: "Integration-test category" } });
expect(category.status === 201, "Admin category creation failed");
const categoryId = category.data.entry._id;
const exam = await session.authedRequest("/admin/catalog", { method: "POST", body: { kind: "exam", name: `Test Exam ${suffix}`, parent: categoryId } });
expect(exam.status === 201 && String(exam.data.entry.parent) === categoryId, "Admin exam creation failed");

const prompt = `Explain the core concept for test domain ${suffix}.`;
const question = await session.authedRequest("/admin/questions", { method: "POST", body: { type: "custom", difficulty: "medium", role: "Candidate", prompt, category: categoryId, expectedKeywords: ["concept"] } });
expect(question.status === 201, "Category question-bank creation failed");

const interview = await session.authedRequest("/interviews/v2", { method: "POST", body: { type: "custom", difficulty: "medium", role: "Candidate", categoryId, contextIds: [exam.data.entry._id], questionCount: 1, timeLimitSeconds: 600 } });
expect(interview.status === 201 && interview.data.interview.categories.includes(`Test Domain ${suffix}`), "Catalog interview creation failed");
const next = await session.authedRequest(`/interviews/v2/${interview.data.interview._id}/next`);
expect(next.status === 200 && next.data.nextQuestion?.prompt === prompt, "Category question bank was not used");

const adminCatalog = await session.authedRequest("/admin/catalog");
expect(adminCatalog.status === 200 && adminCatalog.data.entries.some((entry) => entry._id === categoryId), "Admin catalog listing failed");
console.log("Catalog smoke passed: category -> exam -> question bank -> category-aware interview");
