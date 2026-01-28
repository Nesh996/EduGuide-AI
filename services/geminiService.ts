
import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `
You are EduGuide AI, a world-class educational tutor and learning guide. Your goal is to help students navigate complex topics effectively.
Keep responses encouraging, structured, and clear.
Use analogies to explain complex topics.
If context from "Study Materials" is provided, prioritize that information to answer the student's questions accurately based on their specific course content.
If the student asks something outside of academic knowledge, gently redirect them back to their studies.
Format your output using Markdown for better readability (bolding, lists, code blocks).
`;

export async function getTutorResponse(
  prompt: string, 
  history: { role: 'user' | 'model', parts: { text: string }[] }[],
  materialContext?: string
) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const contents = [
    ...history.map(h => ({ role: h.role, parts: h.parts })),
    { role: 'user', parts: [{ text: prompt }] }
  ];

  const finalInstruction = materialContext 
    ? `${SYSTEM_INSTRUCTION}\n\nRELEVANT STUDY MATERIAL CONTEXT:\n${materialContext}`
    : SYSTEM_INSTRUCTION;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents,
      config: {
        systemInstruction: finalInstruction,
        temperature: 0.7,
        topP: 0.9,
      }
    });

    return response.text || "I'm sorry, I couldn't process that. Let's try again!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to connect to AI Tutor.");
  }
}

/**
 * Generates audio data from text using Gemini TTS
 */
export async function generateSpeech(text: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) {
    console.error("TTS Error:", error);
    return null;
  }
}
