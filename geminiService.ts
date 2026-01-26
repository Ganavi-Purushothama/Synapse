
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { MemoryItem, SourceType, FusionResult, GameQuestion, Flashcard } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_QUESTIONS: GameQuestion[] = [
  {
    id: 'sys-1',
    sourceId: 'system',
    question: "In neural networks, what is the role of an activation function?",
    options: ["Determines if a neuron should fire", "Stores the weight of the input", "Increases the learning rate", "Reduces the number of layers"],
    correctAnswer: 0,
    explanation: "Activation functions decide whether a neuron's input to the network is important or not in the process of prediction.",
    difficulty: 'sprint'
  },
  {
    id: 'sys-2',
    sourceId: 'system',
    question: "What does the 'attention mechanism' allow a transformer model to do?",
    options: ["Focus on specific parts of the input", "Reduce the model size", "Skip training entirely", "Browse the internet"],
    correctAnswer: 0,
    explanation: "Attention allows models to weigh the importance of different parts of the input data differently.",
    difficulty: 'sprint'
  },
  {
    id: 'sys-3',
    sourceId: 'system',
    question: "Which of these is a hallmark of 'Supervised Learning'?",
    options: ["Labeled data", "No input data", "Random outputs", "Self-evolving hardware"],
    correctAnswer: 0,
    explanation: "Supervised learning relies on training data that includes the desired output labels.",
    difficulty: 'sprint'
  }
];

export const generateFlashcards = async (items: MemoryItem[]): Promise<Flashcard[]> => {
  const model = 'gemini-3-flash-preview';
  if (items.length === 0) return [];
  
  const context = items.map(m => `[${m.title}] ${m.summary}`).join('\n');
  const prompt = `Based on these notes, generate 8 high-quality flashcards for active recall. Make them concise and challenging. Notes:\n${context}`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              front: { type: Type.STRING },
              back: { type: Type.STRING },
              sourceId: { type: Type.STRING }
            }
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    return [];
  }
};

export const generateGamePack = async (items: MemoryItem[]): Promise<GameQuestion[]> => {
  // If no items or only few, combine with system questions
  const model = 'gemini-3-flash-preview';
  const context = items.map(m => `[Topic: ${m.tags.join(',')}] ${m.title}: ${m.summary}`).join('\n');
  
  const prompt = `
    Generate 10 challenging multiple-choice questions for a high-speed study game.
    Tone: Cyberpunk, intellectual, high-stakes.
    Use the following notes as the primary source of truth:
    ${context || "No user notes available. Generate general CS/AI/Science questions."}
    
    Output JSON format: Array of {id, sourceId, question, options (exactly 4), correctAnswer (index 0-3), explanation, difficulty ('sprint'|'marathon'|'boss')}.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              sourceId: { type: Type.STRING },
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.NUMBER },
              explanation: { type: Type.STRING },
              difficulty: { type: Type.STRING }
            },
            required: ["id", "question", "options", "correctAnswer"]
          }
        }
      }
    });
    const parsed = JSON.parse(response.text || "[]");
    return parsed.length > 5 ? parsed : [...parsed, ...SYSTEM_QUESTIONS];
  } catch (error) {
    return SYSTEM_QUESTIONS;
  }
};

export const processContent = async (content: string, type: SourceType, title?: string): Promise<Partial<MemoryItem>> => {
  const model = 'gemini-3-flash-preview';
  const prompt = `Analyze this ${type} content: ${content}. Provide JSON: title, summary (1 sentence), tags (max 3), concepts (max 5).`;
  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            concepts: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return { title: title || "Subconscious Cluster", summary: "Neural mapping failed, but content stored.", tags: [type], concepts: [] };
  }
};

export const fuseIdeas = async (itemA: MemoryItem, itemB: MemoryItem): Promise<FusionResult> => {
  const model = 'gemini-3-pro-preview';
  const prompt = `CRITICAL FUSION: Combine the core logic of "${itemA.title}" (${itemA.summary}) with "${itemB.title}" (${itemB.summary}). Create a new, synthesized concept. Output JSON: title, insight (deep philosophical/tech insight), projectIdea (a practical app for this fusion), combinedTags.`;
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          insight: { type: Type.STRING },
          projectIdea: { type: Type.STRING },
          combinedTags: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const chatWithMemory = async (query: string, context: MemoryItem[]): Promise<string> => {
  const model = 'gemini-3-pro-preview';
  const memoryContext = context.map(m => `[Source: ${m.title}] ${m.content}`).join('\n\n');
  const response = await ai.models.generateContent({
    model,
    contents: `You are the 'Synapse' AI, a direct interface to the user's second brain. 
    Use the following memory context to answer their query accurately. 
    If you don't know, suggest they ingest more data on that topic.
    
    Context:
    ${memoryContext}
    
    Query: ${query}`,
    config: { thinkingConfig: { thinkingBudget: 4000 } }
  });
  return response.text || "Neural connection timed out.";
};

export const extractImageText = async (base64Image: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: 'image/png' } },
        { text: "Extract all text from this image including handwritten notes if any." }
      ]
    }
  });
  return response.text || "";
};
