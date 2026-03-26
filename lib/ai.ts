import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export const aiModel = genAI.getGenerativeModel({
  model: "gemini-1.5-flash", // Default robust model
});

/**
 * Shared Nortex AI Utility for Integrated Features
 */
export async function streamChat(messages: { role: string; content: string }[]) {
  const history = messages.slice(0, -1).map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  
  const lastMsg = messages[messages.length - 1];
  
  const chat = aiModel.startChat({ history });
  const result = await chat.sendMessageStream(lastMsg.content);
  return result.stream;
}

export async function analyzeImage(prompt: string, base64Image: string, mimeType: string) {
  const result = await aiModel.generateContent([
    prompt,
    {
      inlineData: {
        data: base64Image,
        mimeType,
      },
    },
  ]);
  return result.response.text();
}
