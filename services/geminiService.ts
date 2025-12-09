import { GoogleGenAI, Type } from "@google/genai";
import { MoodAnalysisResult } from "../types";

// 移除模块作用域的初始化，防止在应用加载时因 process.env.API_KEY 未定义而崩溃
// const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMoodEntry = async (text: string): Promise<MoodAnalysisResult> => {
  if (!text || text.trim().length === 0) {
    return {
      score: 3,
      emoji: '😐',
      comment: '今天看起来很平静。'
    };
  }

  try {
    // 在函数内部安全地获取 API Key
    const apiKey = process.env.API_KEY;

    // 如果没有配置 Key，优雅降级，返回基础数据，避免报错
    if (!apiKey) {
      console.warn("未检测到 API Key，切换至离线模式。");
      return {
        score: 3,
        emoji: '📝',
        comment: '（未配置 API Key，无法进行 AI 分析，已作为普通日记保存）'
      };
    }

    // 仅在需要时初始化客户端
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `分析以下日记内容的情感，并给出一个1-5的分数（1非常糟糕，5非常好），一个代表该心情的Emoji，以及一段简短、温暖、支持性的中文评论（不超过50字）。\n\n日记内容: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.INTEGER,
              description: "Mood score from 1 (bad) to 5 (good)",
            },
            emoji: {
              type: Type.STRING,
              description: "A single emoji representing the mood",
            },
            comment: {
              type: Type.STRING,
              description: "A short, supportive comment in Chinese",
            },
          },
          required: ["score", "emoji", "comment"],
        },
      },
    });

    const jsonStr = response.text;
    if (!jsonStr) throw new Error("No response from AI");
    
    return JSON.parse(jsonStr) as MoodAnalysisResult;
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    // AI 分析失败时的降级处理
    return {
      score: 3,
      emoji: '🤔',
      comment: '记录下来就是迈向更好的一步。系统暂时繁忙，但您的心情已被记录。'
    };
  }
};