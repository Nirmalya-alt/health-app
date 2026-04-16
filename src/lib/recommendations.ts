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
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text || "Consult a healthcare professional for personalized advice.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to generate personalized recommendations at this time. Please consult a doctor.";
  }
}
