
import { GoogleGenAI } from "@google/genai";
import { Device } from "../types";

export const getDeviceInsights = async (device: Device): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Analyze the following device telemetry and provide a brief (max 3 sentences) expert diagnostic insight.
    Device Name: ${device.name}
    OS: ${device.os}
    Status: ${device.status}
    Current CPU Usage: ${device.currentTelemetry.cpu}%
    Current Memory Usage: ${device.currentTelemetry.memory}%
    Network: Up ${device.currentTelemetry.networkUp} KB/s, Down ${device.currentTelemetry.networkDown} KB/s
    Top Running Apps: ${device.apps.slice(0, 3).map(a => `${a.name} (${a.cpu}% CPU)`).join(', ')}
    
    Identify potential bottlenecks or provide optimization advice.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    
    if (!response.text) {
      throw new Error("Empty response from AI model.");
    }

    return response.text;
  } catch (error: any) {
    console.error("Gemini Insight Error:", error);
    
    // Check for common API error patterns
    if (error?.message?.includes('429')) {
      return "Diagnostic service is temporarily rate-limited. Please try again in a moment.";
    }
    if (error?.message?.includes('403') || error?.message?.includes('API_KEY')) {
      return "AI Authorization failed. Please verify your API key configuration.";
    }
    if (error?.message?.includes('500') || error?.message?.includes('503')) {
      return "AI service is currently unavailable. Telemetry analysis suspended.";
    }

    return "System diagnostic failed due to an unexpected API error.";
  }
};
