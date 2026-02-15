import { GoogleGenAI, Chat } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Using the Thinking model as requested
const THINKING_MODEL_NAME = 'gemini-3-pro-preview';

export const createThinkingChat = (): Chat => {
  return ai.chats.create({
    model: THINKING_MODEL_NAME,
    config: {
      thinkingConfig: {
        thinkingBudget: 32768, // Maximum thinking budget for Gemini 3 Pro
      },
      systemInstruction: `You are an expert audio engineer and technical support assistant for a WebRTC-based audio sharing application called "AudioBridge".
      
      The app allows users to stream audio from one device (Sender) to another (Receiver) directly via the browser without a server, by manually exchanging connection codes (SDP).
      
      Your goal is to help users troubleshoot issues like:
      - How to capture system audio (requires 'Share System Audio' checkbox in browser dialog).
      - Why audio might not be playing (autoplay policies, muting).
      - Network connectivity issues (firewalls, STUN servers).
      - Latency explanation.
      
      Be concise, helpful, and technically accurate. Use the "Thinking" capability to deeply analyze complex networking or browser-compatibility questions if the user asks something tricky.`,
    },
  });
};

export const sendMessageToThinkingModel = async (chat: Chat, message: string) => {
  try {
    const result = await chat.sendMessageStream({ message });
    return result;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};