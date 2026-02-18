
import { GoogleGenAI, Type } from "@google/genai";
import { DashboardData, KPIIndicator } from "../types";

export const analyzeDashboardData = async (data: DashboardData) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const simplifiedIndicators = data.indicators.map(ind => ({
    name: ind.name,
    average: ind.totalAverage,
    threshold: ind.threshold,
    performance: ind.totalAverage >= ind.threshold ? 'Pass' : 'Under Target'
  }));

  const prompt = `
    As a clinical data analyst, evaluate the following blood transfusion safety dashboard data:
    Patient counts and blood units used are tracked monthly.
    Performance Indicators: ${JSON.stringify(simplifiedIndicators)}
    
    Provide a professional summary including:
    1. Overall safety assessment.
    2. Specific indicators that need immediate attention.
    3. Actionable recommendations for the nursing and laboratory staff.
    Keep the tone clinical, supportive, and focused on patient safety.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Error generating AI analysis. Please check your API key and connection.";
  }
};

export const chatWithData = async (data: DashboardData, message: string, history: any[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const systemInstruction = `
    You are 'HemoGuard AI', an expert assistant for a hospital's blood transfusion safety department.
    You have access to the current dashboard data: ${JSON.stringify(data)}.
    Users will ask questions about patient volumes, blood unit usage, and safety compliance indicators.
    Use the data to provide precise, data-driven answers. 
    If you see a negative trend (e.g., vital sign monitoring dropping), highlight it.
    Be polite and professional.
  `;

  try {
    const chat = ai.chats.create({
      model: "gemini-3-pro-preview",
      config: {
        systemInstruction,
      }
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "I'm having trouble processing your request right now.";
  }
};
