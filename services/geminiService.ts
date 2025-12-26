
import { GoogleGenAI, Type } from "@google/genai";
import { Move } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const predictNextMove = async (history: Move[]): Promise<{ prediction: Move; commentary: string }> => {
  try {
    const historyStr = history.join(', ');
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are playing Rock Paper Scissors. Here is the user's history of moves from oldest to newest: [${historyStr}]. 
      Predict their next move based on psychological patterns (e.g., people often don't pick the same thing 3 times, or losers change moves).
      Then provide a short, witty, competitive piece of 'mind reader' commentary.
      Return the response in JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prediction: {
              type: Type.STRING,
              enum: [Move.ROCK, Move.PAPER, Move.SCISSORS],
              description: "The move you predict the user will play next."
            },
            commentary: {
              type: Type.STRING,
              description: "A short, witty comment about the prediction or the user's style."
            }
          },
          required: ["prediction", "commentary"]
        }
      }
    });

    const result = JSON.parse(response.text);
    // AI picks the move that BEATS the prediction
    const aiChoice = getBeatingMove(result.prediction);
    
    return {
      prediction: aiChoice,
      commentary: result.commentary
    };
  } catch (error) {
    console.error("Gemini Error:", error);
    // Fallback to random if API fails
    const moves = [Move.ROCK, Move.PAPER, Move.SCISSORS];
    return {
      prediction: moves[Math.floor(Math.random() * moves.length)],
      commentary: "My psychic connection is flickering, but I still sense your next move..."
    };
  }
};

const getBeatingMove = (move: Move): Move => {
  if (move === Move.ROCK) return Move.PAPER;
  if (move === Move.PAPER) return Move.SCISSORS;
  return Move.ROCK;
};
