import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisDataPoint } from "../types";

const apiKey = process.env.API_KEY || ''; 
// Note: In a real environment, we'd handle the missing key more gracefully, 
// but the prompt instructions say to assume it's valid/pre-configured.

const ai = new GoogleGenAI({ apiKey });

// 1. Creative Writing / Continuation (Streaming)
export const streamStoryContinuation = async (
  currentText: string,
  instruction: string,
  onChunk: (text: string) => void
) => {
  try {
    const model = 'gemini-3-pro-preview'; // Better for complex creative writing
    const prompt = `
      You are a co-author. 
      Context: "${currentText.slice(-2000)}" 
      Instruction: ${instruction}
      
      Continue the story or rewrite strictly following the instruction. 
      Do not add conversational filler. Just write the story content.
    `;

    const response = await ai.models.generateContentStream({
      model,
      contents: prompt,
    });

    for await (const chunk of response) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (error) {
    console.error("Error streaming story:", error);
    throw error;
  }
};

// 2. Brainstorming Chat
export const sendChatMessage = async (history: { role: string; parts: { text: string }[] }[], newMessage: string) => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash', // Fast for chat
      history: history,
      config: {
        systemInstruction: "You are a helpful, creative writing assistant named Muse. Be concise, encouraging, and full of ideas.",
      }
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
  } catch (error) {
    console.error("Chat error:", error);
    throw error;
  }
};

// 3. Image Generation for Scenes/Characters
export const generateSceneImage = async (prompt: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        // config is optional for default generation, but good practice to be explicit if needed
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image gen error:", error);
    throw error;
  }
};

// 4. Story Analysis (JSON Output)
export const analyzeStoryArc = async (text: string): Promise<AnalysisDataPoint[]> => {
  try {
    if (!text || text.length < 50) return [];

    const prompt = "Analyze the provided story text. Break it down into 5-10 logical segments (chronological). For each segment, rate the Tension (0-100), Sentiment (-100 to 100), and Pacing (0-100). Return ONLY JSON.";

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Text to analyze: "${text.slice(0, 15000)}" \n\n ${prompt}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              segment: { type: Type.STRING, description: "A short 3-5 word label for this section of the story" },
              tension: { type: Type.NUMBER, description: "Level of conflict or suspense (0-100)" },
              sentiment: { type: Type.NUMBER, description: "Emotional tone (-100 negative, 0 neutral, 100 positive)" },
              pacing: { type: Type.NUMBER, description: "Speed of the narrative (0 slow, 100 fast)" }
            },
            required: ["segment", "tension", "sentiment", "pacing"]
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) return [];
    
    return JSON.parse(jsonText) as AnalysisDataPoint[];
  } catch (error) {
    console.error("Analysis error:", error);
    // Return empty array on failure to prevent app crash
    return [];
  }
};
