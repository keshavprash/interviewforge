import dotenv from "dotenv";
import OpenAI from "openai";
import { withRetry } from "../utils/aiUtils.js";

dotenv.config();

const getClient = () => {
  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is missing");
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

export const openAIChat = async ({ model, messages, temperature = 0.2, maxTokens = 800, timeoutMs = 30000 }) => {
  const client = getClient();
  const completion = await withRetry(
    () => client.chat.completions.create(
      {
        model: model || process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages,
        temperature,
        max_tokens: maxTokens,
        response_format: { type: "json_object" }
      },
      { timeout: timeoutMs }
    ),
    {
      attempts: 3,
      shouldRetry: (error) => error?.status === 429 || error?.status >= 500 || error?.code === "ETIMEDOUT"
    }
  );

  const content = completion.choices?.[0]?.message?.content;
  return content || "";
};
