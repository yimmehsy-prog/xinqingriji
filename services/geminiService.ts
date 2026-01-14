
import { GoogleGenAI, Type } from "@google/genai";
import { MoodAnalysisResult } from "../types";

/**
 * Analyzes mood content using Gemini 3 Flash model.
 * Returns a structured JSON containing a score, emoji, and empathetic comment.
 */
export const analyzeMoodEntry = async (content: string): Promise<MoodAnalysisResult | null> => {
  if (!content || !content.trim()) return null;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `分析以下心情日记，理解作者的情绪，并以 JSON 格式返回：
      1. score: 1 到 5 的评分（1表示极度沮丧，5表示极度开心）
      2. emoji: 代表此情绪的 emoji
      3. comment: 一段简短、温暖、有共情力的 AI 回复（30字以内）。
      
      内容：
      "${content}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.NUMBER,
              description: "Emotion score from 1 to 5.",
            },
            emoji: {
              type: Type.STRING,
              description: "A representative emoji.",
            },
            comment: {
              type: Type.STRING,
              description: "Empathetic short comment.",
            },
          },
          required: ["score", "emoji", "comment"],
        },
      },
    });

    const jsonStr = response.text;
    if (jsonStr) {
      return JSON.parse(jsonStr) as MoodAnalysisResult;
    }
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
  }
  return null;
};
