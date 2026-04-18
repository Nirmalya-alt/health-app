import { GoogleGenAI } from "@google/genai";
import { HealthData } from "../types";

export async function getHealthRecommendations(data: HealthData, risk: number): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    return "Gemini API Key is not configured. Please set it in the AI Studio Secrets panel.";
  }

  const prompt = `
    As a medical AI assistant, provide personalized health recommendations for a user with the following heart health profile:
    - Age: ${data.age}
    - Sex: ${data.sex === 1 ? 'Male' : 'Female'}
    - Risk Percentage: ${risk}%
    - Resting Blood Pressure: ${data.trestbps} mmHg
    - Cholesterol: ${data.chol} mg/dl
    - Max Heart Rate: ${data.thalach} bpm
    - Exercise Induced Angina: ${data.exang === 1 ? 'Yes' : 'No'}

    Provide 3-4 specific, actionable recommendations in a friendly, professional tone. 
    Include a disclaimer that this is an AI prediction and not a substitute for professional medical advice.
    Format the output as a clean, bulleted list.
  `;

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Use the correct pattern: ai.models.generateContent
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    const text = response.text;

    if (!text) {
      throw new Error("Empty response from AI");
    }

    return text;
  } catch (error: any) {
    console.error("Gemini API Error details:", error);
    
    // Specific error classification
    if (error.message?.includes("API_KEY_INVALID")) {
      return "Critical: The Gemini API Key provided is invalid. Please check your secrets.";
    }
    
    if (error.message?.includes("SAFETY")) {
      return "Health advice was restricted by safety filters. Generally, maintain a balanced diet and regular exercise.";
    }

    return `Expert recommendations are currently unavailable. Recommended Action: Please monitor your heart health closely and consult a professional given your ${risk}% risk score.`;
  }
}
