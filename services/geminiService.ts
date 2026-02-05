
import { GoogleGenAI } from "@google/genai";

// Initialize the GenAI client using the correct named parameter and direct process.env.API_KEY access
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIStrategyAdvice = async (gameMode: string, playerHand: string, boardState: string, lang: 'id' | 'zh') => {
  // Define system instruction separately to pass it via config
  const systemInstruction = lang === 'id' 
    ? "Kamu adalah asisten strategi Domino profesional untuk pemain Indonesia. Berikan saran singkat (maks 2 kalimat) dalam Bahasa Indonesia kasual agar menang."
    : "你是一个专业的多米诺骨牌策略助手。请用简洁的中文（最多2句）提供赢牌建议。";

  try {
    // Generate content using the recommended pattern for Gemini 3 series models
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Game: ${gameMode}. 
      Tangan Pemain/Player Hand: ${playerHand}. 
      Keadaan Papan/Board State: ${boardState}.`,
      config: {
        systemInstruction: systemInstruction,
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    
    // Access the response text directly via the .text property
    return response.text || (lang === 'id' ? "Mainkan kartu dengan bijak!" : "明智地出牌！");
  } catch (error) {
    console.error("Gemini Error:", error);
    return lang === 'id' ? "Terjadi masalah saat menghubungi AI." : "无法连接 AI。";
  }
};
