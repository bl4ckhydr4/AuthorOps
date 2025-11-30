
import { GoogleGenAI, Type, LiveServerMessage, Modality, Blob as GenAIBlob } from "@google/genai";

// Ensure API Key exists
const apiKey = process.env.API_KEY || '';

// Helper to get fresh client instance (important for Veo/Pro Image key selection)
const getClient = () => new GoogleGenAI({ apiKey });

// 1. Fast AI Responses (Flash Lite) - For quick suggestions/rewrites
export const quickTextEdit = async (text: string, instruction: string): Promise<string> => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest',
      contents: `Instruction: ${instruction}\n\nContent:\n${text}`,
      config: {
        systemInstruction: "You are a professional editor. Output only the modified text without conversational filler.",
      }
    });
    return response.text || "";
  } catch (error) {
    console.error("Quick Edit Error:", error);
    throw error;
  }
};

// 2. Complex Reasoning (Pro) - For heavy lifting
export const complexAnalysis = async (text: string, prompt: string): Promise<string> => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `${prompt}\n\nContext:\n${text}`,
      config: {
        thinkingConfig: { thinkingBudget: 1024 } // Enable some thinking for better analysis
      }
    });
    return response.text || "";
  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};

// 3. Search Grounding (Flash) - For fact checking
export const groundedSearch = async (query: string): Promise<{ text: string; urls: Array<{ title: string; uri: string }> }> => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-latest',
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "No response generated.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const urls = chunks
      .filter((c: any) => c.web?.uri)
      .map((c: any) => ({ title: c.web.title || 'Source', uri: c.web.uri }));

    return { text, urls };
  } catch (error) {
    console.error("Search Error:", error);
    throw error;
  }
};

// 4. Generate Images (Nano Banana Pro)
export const generateImagePro = async (prompt: string, size: '1K' | '2K' | '4K'): Promise<string> => {
  const ai = getClient();
  // IMPORTANT: User must select key for this model
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          imageSize: size,
          aspectRatio: "1:1"
        }
      }
    });

    // Extract image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Image Gen Error:", error);
    throw error;
  }
};

// 5. Edit Images (Nano Banana / Flash Image)
export const editImage = async (base64Image: string, prompt: string): Promise<string> => {
  const ai = getClient();
  try {
    // Remove header if present
    const base64Data = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: 'image/png' // Assuming PNG or standard image
            }
          },
          { text: prompt }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No edited image returned");
  } catch (error) {
    console.error("Image Edit Error:", error);
    throw error;
  }
};

// 6. Generate Video (Veo)
export const generateVeoVideo = async (imageBytes: string, prompt: string, aspectRatio: '16:9' | '9:16' = '16:9'): Promise<string> => {
  const ai = getClient();
  try {
    const base64Data = imageBytes.split(',')[1] || imageBytes;
    
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt || "Animate this image cinematically",
      image: {
        imageBytes: base64Data,
        mimeType: 'image/png',
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("No video URI returned");

    // Fetch the actual video bytes using the key
    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await videoResponse.blob();
    return URL.createObjectURL(blob);

  } catch (error) {
    console.error("Veo Error:", error);
    throw error;
  }
};

// 7. KDP Metadata Optimization (Pro)
export const optimizeMetadata = async (synopsis: string): Promise<{ keywords: string[], description: string }> => {
    const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `Generate 7 high-ranking Amazon KDP keywords and a compelling HTML-formatted book description based on this synopsis.
            
            Synopsis: ${synopsis}`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        keywords: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "7 specific keyword phrases for Amazon KDP",
                        },
                        description: {
                            type: Type.STRING,
                            description: "HTML formatted book description with bolding and bullet points",
                        },
                    },
                    required: ["keywords", "description"],
                }
            }
        });
        
        return JSON.parse(response.text || '{"keywords": [], "description": ""}');
    } catch (error) {
        console.error("Metadata Optimization Error:", error);
        throw error;
    }
}

// 8. Live API Connection (Voice)
// AUDIO HELPERS
function createBlob(data: Float32Array): GenAIBlob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = data[i] * 32768;
    }
    
    // Manual Encode
    let binary = '';
    const bytes = new Uint8Array(int16.buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    const base64Data = btoa(binary);

    return {
        data: base64Data,
        mimeType: 'audio/pcm;rate=16000',
    };
}

function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
}

export const connectLiveSession = async (onTranscript?: (text: string) => void) => {
    const ai = getClient();
    let nextStartTime = 0;
    
    const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 16000});
    const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
    const outputNode = outputAudioContext.createGain();
    const sources = new Set<AudioBufferSourceNode>();
    
    // Connect output to speaker
    outputNode.connect(outputAudioContext.destination);

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
            onopen: () => {
                console.log("Live Session Connected");
                const source = inputAudioContext.createMediaStreamSource(stream);
                const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                
                scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                    const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                    const pcmBlob = createBlob(inputData);
                    sessionPromise.then((session) => {
                         session.sendRealtimeInput({ media: pcmBlob });
                    });
                };
                
                source.connect(scriptProcessor);
                scriptProcessor.connect(inputAudioContext.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
                // Handle Audio Output
                const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                if (base64Audio) {
                     nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
                     const audioBuffer = await decodeAudioData(
                         decode(base64Audio),
                         outputAudioContext,
                         24000,
                         1
                     );
                     const source = outputAudioContext.createBufferSource();
                     source.buffer = audioBuffer;
                     source.connect(outputNode);
                     source.addEventListener('ended', () => {
                         sources.delete(source);
                     });
                     source.start(nextStartTime);
                     nextStartTime = nextStartTime + audioBuffer.duration;
                     sources.add(source);
                }

                // Handle Interruption
                if (message.serverContent?.interrupted) {
                    for (const source of sources.values()) {
                        source.stop();
                        sources.delete(source);
                    }
                    nextStartTime = 0;
                }
            },
            onerror: (e) => {
                console.error("Live API Error:", e);
            },
            onclose: (e) => {
                console.log("Live Session Closed");
            }
        },
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
            },
            systemInstruction: "You are a highly intelligent and professional creative assistant for a novelist. Be concise, insightful, and sophisticated.",
        }
    });

    return { session: await sessionPromise, audioContext: inputAudioContext };
};

// Key Selection Helpers
// We cast window to any to access aistudio to avoid type conflicts if it is already defined in the environment.
export const checkAndRequestApiKey = async (): Promise<boolean> => {
  const win = window as any;
  if (win.aistudio) {
    const hasKey = await win.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await win.aistudio.openSelectKey();
      return true; // Assume success after modal interaction
    }
    return true;
  }
  return true; // Fallback if not in that specific environment, assume env var is enough
};
