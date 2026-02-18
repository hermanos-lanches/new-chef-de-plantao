import { GoogleGenAI } from "@google/genai";
import { JobRole } from "../types";

// Helper to ensure we always use the latest API key from env (important for key selection flow)
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- JOB DESCRIPTION ---
export const generateJobDescription = async (role: JobRole, atmosphere: string, tasks: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const model = 'gemini-3-flash-preview';
    const prompt = `
      You are an expert HR assistant for the gastronomy sector.
      Write a professional, attractive, and concise job description for a ${role} position.
      
      Context:
      - Atmosphere/Vibe of the place: ${atmosphere}
      - Key Tasks: ${tasks}
      
      Keep it under 100 words. Use emojis where appropriate. Focus on attracting reliable professionals.
      Do not include placeholders like "[Insert Name]". Just the description body.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "Could not generate description.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Experienced professional needed for this role. Punctuality and hygiene are mandatory.";
  }
};

// --- IMAGE GENERATION ---
export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9';

export const generateImage = async (prompt: string, size: '1K' | '2K' | '4K', aspectRatio: AspectRatio): Promise<string | null> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          imageSize: size,
          aspectRatio: aspectRatio,
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image Gen Error:", error);
    throw error;
  }
};

// --- IMAGE EDITING ---
export const editImage = async (base64Image: string, prompt: string): Promise<string | null> => {
  try {
    const ai = getAiClient();
    const base64Data = base64Image.includes('base64,') ? base64Image.split('base64,')[1] : base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: 'image/png',
            },
          },
          { text: prompt },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image Edit Error:", error);
    throw error;
  }
};

// --- VIDEO GENERATION (VEO) ---
export const generateVideo = async (base64Image: string, prompt: string, aspectRatio: '16:9' | '9:16'): Promise<string | null> => {
  const ai = getAiClient();
  const base64Data = base64Image.includes('base64,') ? base64Image.split('base64,')[1] : base64Image;

  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      image: {
        imageBytes: base64Data,
        mimeType: 'image/png', // Assuming PNG for upload, Veo supports common formats
      },
      prompt: prompt, // prompt is optional but helpful
      config: {
        numberOfVideos: 1,
        resolution: '720p', // Only 720p supported for fast-generate-preview with image?
        aspectRatio: aspectRatio
      }
    });

    // Polling Loop
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
      operation = await ai.operations.getVideosOperation({operation: operation});
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) return null;

    // Fetch the actual video bytes using the key
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const videoBlob = await response.blob();
    return URL.createObjectURL(videoBlob);

  } catch (error) {
    console.error("Veo Video Error:", error);
    throw error;
  }
}

// --- GOOGLE MAPS GROUNDING ---
export const findNearbyPlaces = async (query: string, lat: number, lng: number): Promise<string> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        tools: [{googleMaps: {}}],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      },
    });
    return response.text || "Could not find location data.";
  } catch (error) {
    console.error("Maps Error:", error);
    return "Error connecting to Maps services.";
  }
};

// --- THINKING MODEL (CONSULTANT) ---
export const askChefConsultant = async (query: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: query,
      config: { 
        thinkingConfig: { thinkingBudget: 32768 } // Max thinking budget
      } 
    });
    return response.text || "The consultant is deep in thought but returned no words.";
  } catch (error) {
    console.error("Thinking Error:", error);
    throw error;
  }
};