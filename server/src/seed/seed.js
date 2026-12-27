import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import CodingChallenge from "../models/CodingChallenge.js";
import Question from "../models/Question.js";
import User from "../models/User.js";

dotenv.config();

const run = async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Question.deleteMany(), CodingChallenge.deleteMany()]);

  const admin = await User.create({
    name: "Admin Recruiter",
    email: "admin@example.com",
    password: "Password123!",
    role: "admin",
    isVerified: true
  });

  await User.create({
    name: "Demo Candidate",
    email: "demo@example.com",
    password: "Password123!",
    role: "user",
    isVerified: true
  });

  await Question.insertMany([
    { type: "hr", difficulty: "easy", prompt: "Walk me through your resume.", expectedKeywords: ["experience", "project"], createdBy: admin._id },
    { type: "technical", difficulty: "medium", prompt: "Design a URL shortener.", expectedKeywords: ["database", "cache", "scale"], createdBy: admin._id },
    { type: "behavioral", difficulty: "medium", prompt: "Describe a time you disagreed with a teammate.", expectedKeywords: ["communication", "team"], createdBy: admin._id }
  ]);

  await CodingChallenge.insertMany([
    {
      title: "Two Sum",
      slug: "two-sum",
      description: "Return indices of two numbers that add up to the target.",
      difficulty: "easy",
      tags: ["array", "hash-map"],
      starterCode: { javascript: "function twoSum(nums, target) {\n  // return [i, j]\n}" },
      testCases: [
        { input: "[2,7,11,15], 9", expectedOutput: "[0,1]" },
        { input: "[3,2,4], 6", expectedOutput: "[1,2]", isHidden: true }
      ],
      createdBy: admin._id
    },
    {
      title: "Valid Parentheses",
      slug: "valid-parentheses",
      description: "Determine whether a bracket string is valid.",
      difficulty: "medium",
      tags: ["stack", "strings"],
      starterCode: { javascript: "function isValid(s) {\n  // return boolean\n}" },
      testCases: [{ input: "()[]{}", expectedOutput: "true" }],
      createdBy: admin._id
    }
  ]);

  console.log("Seed complete. Admin: admin@example.com / Password123!, Demo: demo@example.com / Password123!");
  process.exit(0);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
