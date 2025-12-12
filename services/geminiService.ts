import { GoogleGenAI, Type } from "@google/genai";
import { Quiz, Question } from '../types';

/**
 * Service to interact with Google Gemini API.
 * Uses 'gemini-2.5-flash' for fast, structured JSON generation.
 */

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateQuiz = async (topic: string, difficulty: 'easy' | 'medium' | 'hard', questionCount: number = 5): Promise<Quiz> => {
  const ai = getClient();
  
  const prompt = `Create a trivia quiz about "${topic}". 
  Difficulty: ${difficulty}. 
  Number of questions: ${questionCount}.
  Include 4 options for each question.
  Ensure the options are plausible.
  `;

  // Define schema for strict JSON output
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "A catchy title for the quiz" },
      questions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Array of 4 possible answers"
            },
            correctAnswerIndex: { 
              type: Type.INTEGER, 
              description: "The index (0-3) of the correct answer in the options array" 
            },
            timeLimit: { type: Type.INTEGER, description: "Recommended time limit in seconds, usually 20 or 30" }
          },
          required: ["text", "options", "correctAnswerIndex", "timeLimit"]
        }
      }
    },
    required: ["title", "questions"]
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "You are a professional quiz master. Generate accurate, engaging, and family-friendly content.",
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const data = JSON.parse(text);

    // Map to our internal ID structure
    const quiz: Quiz = {
      id: crypto.randomUUID(),
      title: data.title,
      questions: data.questions.map((q: any) => ({
        id: crypto.randomUUID(),
        text: q.text,
        options: q.options,
        correctAnswerIndex: q.correctAnswerIndex,
        timeLimit: q.timeLimit || 20
      }))
    };

    return quiz;

  } catch (error) {
    console.error("Failed to generate quiz:", error);
    throw error;
  }
};
