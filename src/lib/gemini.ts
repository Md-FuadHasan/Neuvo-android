import "server-only";
import { GoogleGenAI, Type } from "@google/genai";

export type CreditAdviceTip = {
  title: string;
  content: string;
};

export type CreditAdviceResult = {
  analysis: string;
  tips: CreditAdviceTip[];
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets."
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

export async function generateCreditScoreCoaching(
  creditScore: number
): Promise<CreditAdviceResult> {
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: `The user's estimated personal finance credit score is ${creditScore} (on a 300-850 scale). Provide:
1. A brief, encouraging one-sentence analysis explaining what this score range generally means.
2. Between 3 and 5 concrete, prioritized, actionable tips to maintain or improve their financial health and credit standing. Start with the highest-impact steps first.`,
    config: {
      systemInstruction:
        "You are NeuvoPay's Credit Coach. Give practical, clear, encouraging personal finance education. Never claim to access official credit bureaus.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          analysis: {
            type: Type.STRING,
            description:
              "A concise one-sentence summary of what the user's score range generally means.",
          },
          tips: {
            type: Type.ARRAY,
            description: "3 to 5 prioritized, actionable improvement tips.",
            items: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: "Short, clear title for the tip.",
                },
                content: {
                  type: Type.STRING,
                  description: "Actionable paragraph explaining how to apply the tip.",
                },
              },
              required: ["title", "content"],
            },
          },
        },
        required: ["analysis", "tips"],
      },
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error("Empty response received from Gemini credit coach.");
  }

  const parsed = JSON.parse(text) as CreditAdviceResult;
  if (!parsed.analysis || !Array.isArray(parsed.tips)) {
    throw new Error("Invalid coaching payload returned from Gemini.");
  }

  return parsed;
}
