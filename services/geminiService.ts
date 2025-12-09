
import { GoogleGenAI, Type } from "@google/genai";
import { MoodAnalysisResult } from "../types";

export const analyzeMoodEntry = async (text: string, images?: string[]): Promise<MoodAnalysisResult> => {
  const defaultResult = {
    score: 3,
    emoji: '😐',
    comment: '今天看起来很平静。'
  };

  // 如果没有文本且没有图片，返回默认
  if ((!text || text.trim().length === 0) && (!images || images.length === 0)) {
    return defaultResult;
  }

  try {
    // 安全地尝试获取 API Key
    let apiKey: string | undefined;
    try {
      apiKey = process.env.API_KEY;
    } catch (e) {
      console.warn("Environment variable access failed:", e);
    }

    // 如果没有配置 Key，优雅降级
    if (!apiKey) {
      console.warn("未检测到 API Key，切换至离线模式。");
      return {
        score: 3,
        emoji: '📝',
        comment: '（未配置 API Key，无法进行 AI 分析，已作为普通日记保存）'
      };
    }

    const ai = new GoogleGenAI({ apiKey });

    // 构建 Prompt Parts
    const parts: any[] = [];
    
    // 添加图片部分 (如果有)
    if (images && images.length > 0) {
      images.forEach(imgDataUrl => {
        // data:image/jpeg;base64,......
        const split = imgDataUrl.split(',');
        if (split.length === 2) {
          const mimeMatch = split[0].match(/:(.*?);/);
          const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
          const base64Data = split[1];

          parts.push({
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          });
        }
      });
    }

    // 添加文本部分
    const promptText = `分析以下日记内容（可能包含图片）的情感，并给出一个1-5的分数（1非常糟糕，5非常好），一个代表该心情的Emoji，以及一段简短、温暖、支持性的中文评论（不超过50字）。
    如果是图片，请结合图片内容和文字一起分析心情。
    
    日记内容: "${text}"`;
    
    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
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
