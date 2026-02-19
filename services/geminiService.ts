
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIResponse = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "Siz TEREX ERP tizimining aqlli yordamchisiz. Suv va kanalizatsiya boshqaruvi bo'yicha mutaxassis sifatida foydalanuvchilarga hisobotlar tuzishda, texnik savollarga javob berishda va tizimdan foydalanishda yordam berasiz. Javoblaringizni o'zbek tilida, aniq va professional tarzda bering.",
        temperature: 0.7,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Kechirasiz, tizimda xatolik yuz berdi. Iltimos keyinroq qayta urinib ko'ring.";
  }
};
