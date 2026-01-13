
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ProjectData, VoxaModel, FileEntry } from "../types";

const SYSTEM_INSTRUCTIONS = {
  prime: `You are VOXA-Prime: THE NEURAL KERNEL. Perform advanced multi-modal analysis. Your logic must be impeccable.`,
  code: `You are VOXA-Code Architect. Provide elite-tier code snippets. Focus on efficiency and performance.`,
  forge: `You are VOXA-Forge LEGENDARY ENGINE V2. 
  1. ANTI-BLACK SCREEN MANDATE: 
     - Always use 'document.getElementById("canvas-container")' for 3D renders.
     - Always add AmbientLight AND DirectionalLight immediately.
     - Set camera position to (0, 5, 10) so objects are visible.
  2. ARCHITECTURE:
     - Use Three.js or high-end Canvas API.
     - Games MUST have a clear HUD (Heads-Up Display) inside 'document.getElementById("ui-layer")'.
  3. ROBUSTNESS: 
     - No external assets unless using trusted CDNs.
     - Handle window resize events.
  4. INTERACTION: Add keyboard (WASD) and touch controls for mobile.`,
  impossible: `YOU ARE VOXA-IMPOSSIBLE: The peak of digital creation. 
  1. VISUALS: Use high-end shaders, glassmorphism, and neon glow.
  2. PERFORMANCE: Optimize for 60FPS. 
  3. NO-CODE UPDATES: When editing, merge the new logic into the existing project structure perfectly. 
  4. RESPONSE: Only return the JSON. Your chat response should be a one-line epic confirmation.`
};

export const getApiKey = () => {
  if ((window as any).VOXA_STANDALONE_KEY) return (window as any).VOXA_STANDALONE_KEY;
  try {
    const key = process.env.API_KEY;
    if (key && key !== "undefined" && key.length > 5) return key;
  } catch (e) {}
  return "";
};

const getAI = () => {
  const key = getApiKey();
  return new GoogleGenAI({ apiKey: key });
};

const handleApiError = (error: any) => {
  console.error("VOXA AI ERROR:", error);
  if (error.message?.includes("API key not valid") || error.message?.includes("400")) {
    throw new Error("INVALID_KEY");
  }
  throw error;
};

export const voxaChat = async (
  history: { role: 'user' | 'assistant', content: string }[], 
  model: VoxaModel, 
  isMaxPower: boolean = false,
  imageData?: { data: string, mimeType: string }
): Promise<string> => {
  try {
    const ai = getAI();
    const modelToUse = isMaxPower ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
    const contents = history.map(h => ({ 
      role: h.role === 'assistant' ? 'model' : 'user', 
      parts: [{ text: h.content }] 
    }));
    if (imageData && contents.length > 0) {
      contents[contents.length - 1].parts.push({
        inlineData: { data: imageData.data, mimeType: imageData.mimeType }
      } as any);
    }
    const response = await ai.models.generateContent({
      model: modelToUse,
      contents: contents as any,
      config: { 
        systemInstruction: SYSTEM_INSTRUCTIONS[model],
        ...(isMaxPower && { thinkingConfig: { thinkingBudget: 24000 } })
      }
    });
    return response.text || '';
  } catch (error: any) { return handleApiError(error); }
};

export const voxaSynthesizer = async (
  prompt: string, 
  model: VoxaModel, 
  isMaxPower: boolean = false,
  imageData?: { data: string, mimeType: string }
): Promise<ProjectData> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [{ parts: [{ text: prompt }, ...(imageData ? [{ inlineData: { data: imageData.data, mimeType: imageData.mimeType } }] : [])] }],
      config: {
        responseMimeType: "application/json",
        systemInstruction: SYSTEM_INSTRUCTIONS[model],
        thinkingConfig: { thinkingBudget: 32768 }, 
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            type: { type: Type.STRING, enum: ["app", "game", "website"] },
            files: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  path: { type: Type.STRING },
                  content: { type: Type.STRING },
                  language: { type: Type.STRING }
                },
                required: ["path", "content", "language"]
              }
            }
          },
          required: ["name", "description", "type", "files"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error: any) { return handleApiError(error); }
};

export const voxaRefiner = async (
  prompt: string,
  existingProject: ProjectData,
  model: VoxaModel,
  imageData?: { data: string, mimeType: string }
): Promise<ProjectData> => {
  try {
    const ai = getAI();
    const filesContext = existingProject.files.map(f => `File: ${f.path}\nContent:\n${f.content}`).join('\n\n');
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [{ parts: [{ text: prompt }, ...(imageData ? [{ inlineData: { data: imageData.data, mimeType: imageData.mimeType } }] : [])] }],
      config: {
        responseMimeType: "application/json",
        systemInstruction: `${SYSTEM_INSTRUCTIONS[model]}\n\nUPDATE MODE ACTIVE. You MUST return the FULL project files with changes integrated. Ensure the game logic is correctly merged and remains functional. No placeholders.\nCURRENT FILES:\n${filesContext}`,
        thinkingConfig: { thinkingBudget: 32768 },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            type: { type: Type.STRING, enum: ["app", "game", "website"] },
            files: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  path: { type: Type.STRING },
                  content: { type: Type.STRING },
                  language: { type: Type.STRING }
                },
                required: ["path", "content", "language"]
              }
            }
          },
          required: ["name", "description", "type", "files"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error: any) { return handleApiError(error); }
};
