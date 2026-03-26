import { GoogleGenAI, GenerateContentResponse, Modality, Part, Type } from "@google/genai";
import { ThinkingMode, Message, ImageEditOptions, VideoGenerateOptions, ApiServiceError, Attachment, Task } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Central model whitelist to keep service calls aligned with approved backend models.
const GEMINI_MODELS = {
  CHAT_DEEP: 'gemini-2.5-pro',
  CHAT_STANDARD: 'gemini-2.5-flash',
  GROUNDED_MAPS: 'gemini-2.5-flash',
  GROUNDED_SEARCH: 'gemini-2.5-flash',
  TRANSCRIBE: 'gemini-2.5-flash',
  TASK_EXTRACTION: 'gemini-2.5-flash',
  TTS: 'gemini-2.5-flash',
} as const;

const handleError = (error: unknown, context: string): never => {
  console.error(`Gemini Service Error (${context}):`, error);
  if (error instanceof ApiServiceError) {
    throw error;
  }
  const message = error instanceof Error ? error.message : 'Ein unbekannter API-Fehler ist aufgetreten.';
  throw new ApiServiceError(`Fehler während ${context}: ${message}`, error);
};

export const getAiResponse = async (
  prompt: string,
  attachments: Attachment[] | undefined,
  thinkingMode: ThinkingMode,
  history: Message[]
): Promise<GenerateContentResponse> => {
  try {
    const modelName = thinkingMode === 'deep' ? GEMINI_MODELS.CHAT_DEEP : GEMINI_MODELS.CHAT_STANDARD;
    
    const chatHistory = history.map(msg => {
      const parts: Part[] = [{ text: msg.content }];
      if (msg.attachments) {
        msg.attachments.forEach(att => {
          parts.push({ inlineData: { data: att.data, mimeType: att.mimeType } });
        });
      }
      return { role: msg.role, parts };
    });

    const currentMessageParts: Part[] = [{ text: prompt }];
    if (attachments) {
      attachments.forEach(att => {
        currentMessageParts.push({ inlineData: { data: att.data, mimeType: att.mimeType } });
      });
    }

    const result = await ai.models.generateContent({
      model: modelName,
      contents: [...chatHistory, { role: 'user', parts: currentMessageParts }],
      config: {
        systemInstruction: "Du bist ein intelligenter, hilfreicher persönlicher Assistent namens CogniCore. Du sprichst fließend Deutsch. Antworte dem Benutzer immer höflich und präzise auf Deutsch.",
        // Specific thinking config for deep mode
        ...(thinkingMode === 'deep' && { 
          thinkingConfig: { thinkingBudget: 32768 } 
        })
      }
    });

    if (!result.text) {
      throw new ApiServiceError("Das Modell hat eine leere Antwort zurückgegeben. Bitte formuliere deine Anfrage um.");
    }

    return result;
  } catch (error) {
    handleError(error, 'KI-Antwortgenerierung');
    throw error;
  }
};

export const getGroundedResponse = async (prompt: string, useMaps: boolean): Promise<GenerateContentResponse> => {
  try {
    const isMaps = useMaps;
    const modelName = isMaps ? GEMINI_MODELS.GROUNDED_MAPS : GEMINI_MODELS.GROUNDED_SEARCH;
    
    const tools = useMaps ? [{ googleMaps: {} }] : [{ googleSearch: {} }];

    const result = await ai.models.generateContent({
      model: modelName,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        tools: tools,
        systemInstruction: "Du bist ein hilfreicher Assistent. Antworte immer auf Deutsch. Nutze die bereitgestellten Tools, um genaue Informationen zu liefern.",
      }
    });

    if (!result.text) {
      throw new ApiServiceError("Die fundierte Suche lieferte keine Antwort. Bitte versuche eine andere Anfrage.");
    }
    
    return result;
  } catch (error) {
    handleError(error, 'fundierte Suche');
    throw error;
  }
};

export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: aspectRatio,
      },
    });

    const imageBytes = response?.generatedImages?.[0]?.image?.imageBytes;
    if (!imageBytes) {
      throw new ApiServiceError("Das Modell hat kein Bild generiert. Bitte versuche einen anderen Prompt.");
    }
    return `data:image/jpeg;base64,${imageBytes}`;
  } catch (error) {
    handleError(error, 'Bildgenerierung');
    throw error;
  }
};

export const editImage = async ({ prompt, image }: ImageEditOptions): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: image.data, mimeType: image.mimeType } },
          { text: prompt },
        ],
      },
      config: { responseModalities: [Modality.IMAGE] },
    });

    const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (!imagePart?.inlineData) {
      throw new ApiServiceError("Das Modell hat kein bearbeitetes Bild zurückgegeben. Bitte versuche es erneut.");
    }
    return `data:image/png;base64,${imagePart.inlineData.data}`;
  } catch (error) {
    handleError(error, 'Bildbearbeitung');
    throw error;
  }
};

export const generateVideo = async ({ prompt, image, aspectRatio }: VideoGenerateOptions): Promise<string> => {
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt,
      ...(image && {
        image: { imageBytes: image.data, mimeType: image.mimeType },
      }),
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
      throw new ApiServiceError("Videogenerierung abgeschlossen, aber kein Download-Link erhalten.");
    }

    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if (!videoResponse.ok) {
      throw new ApiServiceError(`Fehler beim Herunterladen des Videos (Status: ${videoResponse.statusText}).`);
    }
    const blob = await videoResponse.blob();
    return URL.createObjectURL(blob);
  } catch (error) {
    handleError(error, 'Videogenerierung');
    throw error;
  }
};

export const generateSpeech = async (text: string): Promise<string | undefined> => {
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODELS.TTS,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    const audioPart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData)?.inlineData;
    const audioData = audioPart?.data;
    const audioMimeType = audioPart?.mimeType;

    if (!audioData) {
        console.warn("TTS-Generierung lieferte keine Audiodaten.");
        return undefined;
    }

    // Current player expects raw PCM (L16, 24kHz mono). Warn if backend format drifts.
    if (audioMimeType && !audioMimeType.toLowerCase().includes('l16')) {
      console.warn(`Unerwartetes TTS-Audioformat erhalten: ${audioMimeType}. Der Player erwartet aktuell audio/L16.`);
    }

    return audioData;
  } catch (error) {
    console.error("Fehler während der Sprachgenerierung:", error);
    return undefined;
  }
};

export const transcribeAudio = async (audioBase64: string, mimeType: string): Promise<string> => {
  try {
    const result = await ai.models.generateContent({
      model: GEMINI_MODELS.TRANSCRIBE,
      contents: {
        parts: [
          { inlineData: { data: audioBase64, mimeType } },
          { text: "Transkribiere das Audio exakt so, wie es gesprochen wurde. Antworte nur mit dem Transkript." }
        ]
      }
    });

    if (!result.text) {
        throw new ApiServiceError("Audio konnte nicht transkribiert werden.");
    }

    return result.text;
  } catch (error) {
    handleError(error, 'Audiotranskription');
    throw error;
  }
};

export const extractTasksFromChat = async (history: Message[]): Promise<Partial<Task>[]> => {
    try {
        // Prepare chat history text
        const chatText = history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
        
        const response = await ai.models.generateContent({
            model: GEMINI_MODELS.TASK_EXTRACTION,
            contents: `Analysiere den folgenden Chat-Verlauf und extrahiere alle Aufgaben, Verpflichtungen oder Aktionspunkte.
            
            CHAT VERLAUF:
            ${chatText}
            
            Gib eine Liste von Aufgaben im JSON-Format zurück.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING, description: "Kurzer, prägnanter Titel der Aufgabe." },
                            description: { type: Type.STRING, description: "Details zur Aufgabe, falls vorhanden." },
                            priority: { type: Type.STRING, description: "Priorität: 'High', 'Medium', oder 'Low'." },
                            status: { type: Type.STRING, description: "Status: 'Todo', 'In Progress', oder 'Done'." }
                        },
                        required: ["title", "priority", "status"]
                    }
                }
            }
        });

        const jsonString = response.text || "[]";
        return JSON.parse(jsonString);
    } catch (error) {
        handleError(error, 'Aufgabenextraktion');
        throw error;
    }
}
