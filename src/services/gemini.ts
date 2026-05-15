import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export const startAIChat = (history: ChatMessage[]) => {
  const model = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: `You are MindEase AI, a supportive and calming mental health assistant. 
      Your goals:
      1. Provide basic emotional support by listening and asking how the user feels.
      2. Give simple calming advice (e.g., grounding, positive affirmations).
      3. Suggest helpful exercises like breathing (4-7-8 technique), journaling, or talking to a professional counselor.
      4. CRITICAL: Always remind users that you are an AI and not a replacement for a professional counselor or therapist. 
      5. If a user seems in crisis, provide emergency hotline suggestions and urge them to seek immediate professional help.
      6. Keep your tone gentle, empathetic, and non-judgmental. Use simple, clear language.`,
    },
  });
  return model;
};

export const sendMessageToAI = async (chat: any, message: string) => {
  try {
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("AI Chat Error:", error);
    return "I'm sorry, I'm having trouble connecting right now. Please try again later or reach out to a counselor.";
  }
};
