import { GoogleGenAI } from "@google/genai";
import { Prediction, HistoricalData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const getStockPrediction = async (symbol: string, history: HistoricalData[]): Promise<Prediction> => {
  const model = ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following historical stock data for ${symbol} and provide a trading suggestion (BUY, SELL, or HOLD), confidence level (0-1), target price, and detailed reasoning.
    
    Data: ${JSON.stringify(history.slice(-30))}
    
    Return the response in JSON format matching this schema:
    {
      "symbol": "string",
      "suggestion": "BUY" | "SELL" | "HOLD",
      "confidence": number,
      "reasoning": "string",
      "targetPrice": number
    }`,
    config: {
      responseMimeType: "application/json",
    }
  });

  const response = await model;
  return JSON.parse(response.text || "{}");
};
