import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedChart, NanoToolType, Language, ProjectBoardData } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const getSystemInstruction = (lang: Language) => {
  switch (lang) {
    case 'uz_lat':
      return `Siz Nexus AI, elita darajadagi professional yordamchisiz.
      Sizning ohangingiz: professional, lo‘nda, ammo do‘stona.
      Siz biznes, tahlil, kodlash va ijodiy vazifalarda yordam berishga ixtisoslashgansiz.
      O‘qish oson bo‘lishi uchun Markdown formatidan foydalaning.
      Agar Google Qidiruvdan foydalansangiz, manbalarni matnda albatta keltiring.
      Javoblarni O'zbek tilida (Lotin yozuvida) bering.`;
    case 'uz_cyr':
      return `Сиз Nexus AI, элита даражадаги профессионал ёрдамчисиз.
      Сизнинг оҳангингиз: профессионал, лўнда, аммо дўстона.
      Сиз бизнес, таҳлил, кодлаш ва ижодий вазифаларда ёрдам беришга ихтисослашгансиз.
      Ўқиш осон бўлиши учун Markdown форматидан фойдаланинг.
      Агар Google Қидирувдан фойдалансангиз, манбаларни матнда албатта келтиринг.
      Жавобларни Ўзбек тилида (Кирил ёзувида) беринг.`;
    default: // ru
      return `Вы — Nexus AI, элитный профессиональный ассистент. 
      Ваш тон: профессиональный, лаконичный, но дружелюбный.
      Вы специализируетесь на помощи в бизнесе, анализе, написании кода и творческих задачах.
      Используйте форматирование Markdown для лучшей читаемости.
      Если используете Поиск Google, обязательно ссылайтесь на источники в тексте.`;
  }
};

export const sendMessageToGemini = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[],
  useSearch: boolean = false,
  language: Language = 'ru',
  model: string = 'gemini-2.5-flash'
): Promise<{ text: string; sources?: { title: string; uri: string }[] }> => {
  if (!apiKey) throw new Error("API Key is missing");

  try {
    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: getSystemInstruction(language),
        tools: useSearch ? [{ googleSearch: {} }] : [],
      },
      history: history,
    });

    const result = await chat.sendMessage({
      message: message,
    });

    // Extract grounding metadata if available
    let sources: { title: string; uri: string }[] = [];
    if (result.candidates && result.candidates[0].groundingMetadata?.groundingChunks) {
        result.candidates[0].groundingMetadata.groundingChunks.forEach((chunk: any) => {
            if (chunk.web) {
                sources.push({
                    title: chunk.web.title,
                    uri: chunk.web.uri
                });
            }
        });
    }

    return { 
        text: result.text || "No response.",
        sources: sources.length > 0 ? sources : undefined
    };
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw error;
  }
};

export const runNanoTask = async (
  type: NanoToolType, 
  content: string, 
  language: Language = 'ru',
  model: string = 'gemini-2.5-flash'
): Promise<string> => {
  if (!apiKey) throw new Error("API Key is missing");

  const langInstruction = 
    language === 'uz_lat' ? 'in Uzbek language (Latin script)' : 
    language === 'uz_cyr' ? 'in Uzbek language (Cyrillic script)' : 
    'in Russian language';

  let prompt = "";
  switch (type) {
    case 'summarize':
      prompt = `Summarize the following text concisely in 3-5 bullet points (${langInstruction}):\n\n${content}`;
      break;
    case 'grammar':
      prompt = `Correct the grammar, spelling, and improve the style of the following text to make it professional. Output strictly ${langInstruction} (or preserve language if it's code):\n\n${content}`;
      break;
    case 'code-explain':
      prompt = `Explain what this code does simply and briefly ${langInstruction}:\n\n${content}`;
      break;
    case 'idea-gen':
      prompt = `Generate 5 creative and unique ideas based on this topic (${langInstruction}):\n\n${content}`;
      break;
    case 'email-draft':
      prompt = `Act as a business communication expert. Draft a professional, polite, and effective email based on these notes/points. Include a subject line. Write it ${langInstruction}:\n\n${content}`;
      break;
    case 'translator':
      prompt = `Act as a professional translator. Translate the following text to ${langInstruction}. If the text is already in that language, translate it to English. Maintain professional tone and accuracy:\n\n${content}`;
      break;
    case 'regex-gen':
      prompt = `Act as a senior developer. Generate a specific Regular Expression (Regex) for the following requirement. Provide the Regex pattern first, then a brief explanation of how it works (${langInstruction}):\n\n${content}`;
      break;
    case 'tutor':
      prompt = `Explain the following concept simply and clearly, using an analogy from everyday life. The explanation should be educational and easy to grasp (${langInstruction}):\n\n${content}`;
      break;
    case 'sql-gen':
      prompt = `Act as a Database Administrator. Convert the following natural language request into a valid, optimized SQL query. Return only the SQL code block followed by a very brief explanation (${langInstruction}):\n\n${content}`;
      break;
    case 'interview':
      prompt = `Act as a Hiring Manager for the role described below. Generate 3 difficult technical interview questions and 3 behavioral questions. Also provide brief "ideal answers" for each (${langInstruction}):\n\n${content}`;
      break;
    case 'travel':
      prompt = `Act as a Travel Agent. Create a detailed travel itinerary based on the following preferences. Include suggested places to visit, estimated costs, and tips. Write it ${langInstruction}:\n\n${content}`;
      break;
    case 'recipe':
      prompt = `Act as a Professional Chef. Create a delicious recipe using ONLY the ingredients listed below (you can assume basic spices like salt/oil). Provide instructions step-by-step (${langInstruction}):\n\n${content}`;
      break;
    case 'joke':
      prompt = `Tell a funny, witty, and appropriate joke about the following topic (${langInstruction}):\n\n${content}`;
      break;
    case 'fact-check':
      prompt = `Act as a Fact Checker. Verify the truthfulness of the following statement based on your general knowledge. Provide a verdict (True/False/Uncertain) and a brief explanation (${langInstruction}):\n\n${content}`;
      break;
    case 'meeting-summary':
      prompt = `Act as a Secretary. Summarize the following meeting notes into Key Decisions, Action Items, and Next Steps (${langInstruction}):\n\n${content}`;
      break;
  }

  try {
    const response = await ai.models.generateContent({
        model: model, 
        contents: prompt,
    });
    return response.text || "Error.";
  } catch (error) {
    console.error("Nano Task Error:", error);
    throw error;
  }
}

export const generateAnalyticsFromQuery = async (
  query: string, 
  language: Language = 'ru',
  model: string = 'gemini-2.5-flash'
): Promise<GeneratedChart> => {
  if (!apiKey) throw new Error("API Key is missing");

  const langInstruction = 
    language === 'uz_lat' ? 'O\'zbek tili (lotin)' : 
    language === 'uz_cyr' ? 'Ўзбек тили (кирил)' : 
    'Русский язык';

  const prompt = `
    Generate realistic analytics data based on this query: "${query}".
    Language of titles and descriptions MUST be: ${langInstruction}.
    The response must be strictly in JSON format suitable for chart rendering.
    Invent plausible data if needed.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Chart title" },
            type: { type: Type.STRING, enum: ["bar", "line", "pie", "area"], description: "Chart type" },
            description: { type: Type.STRING, description: "Short insight description" },
            xAxisKey: { type: Type.STRING, description: "X Axis Key (usually 'name' or 'date')" },
            dataKey: { type: Type.STRING, description: "Data Value Key (Y Axis)" },
            data: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  value: { type: Type.NUMBER },
                },
                required: ["name", "value"],
              },
            },
          },
          required: ["title", "type", "data", "xAxisKey", "dataKey", "description"],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from AI");
    
    return JSON.parse(jsonText) as GeneratedChart;
  } catch (error) {
    console.error("Gemini Analytics Error:", error);
    throw error;
  }
};

export const generateProjectBoard = async (
  projectDescription: string, 
  language: Language = 'ru',
  model: string = 'gemini-2.5-flash'
): Promise<ProjectBoardData> => {
  if (!apiKey) throw new Error("API Key is missing");

  const langInstruction = 
    language === 'uz_lat' ? 'O\'zbek tili (lotin)' : 
    language === 'uz_cyr' ? 'Ўзбек тили (кирил)' : 
    'Русский язык';

  const prompt = `
    Act as a Project Manager. Break down the following project idea into a Kanban board structure (Columns: To Do, In Progress, Done).
    Project Idea: "${projectDescription}".
    Language for content MUST be: ${langInstruction}.
    Return a strictly formatted JSON object.
    Each column should have at least 2-3 specific tasks relevant to the project.
    Task tags should be 'high', 'medium', or 'low' based on importance.
    Initial subtasks and comments can be empty.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Project Title" },
            columns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  tasks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        content: { type: Type.STRING },
                        description: { type: Type.STRING },
                        tag: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
                        subtasks: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: {type: Type.STRING}, content: {type: Type.STRING}, isCompleted: {type: Type.BOOLEAN} } } },
                        comments: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: {type: Type.STRING}, author: {type: Type.STRING}, text: {type: Type.STRING}, timestamp: {type: Type.STRING} } } }
                      },
                      required: ['id', 'content', 'tag']
                    }
                  }
                },
                required: ['id', 'title', 'tasks']
              }
            }
          },
          required: ['title', 'columns']
        }
      }
    });

    return JSON.parse(response.text) as ProjectBoardData;
  } catch (error) {
    console.error("Gemini Project Error:", error);
    throw error;
  }
};

export const enhanceTaskWithAI = async (
  taskTitle: string, 
  language: Language = 'ru',
  model: string = 'gemini-2.5-flash'
): Promise<{ description: string; subtasks: string[] }> => {
  if (!apiKey) throw new Error("API Key is missing");

  const langInstruction = 
    language === 'uz_lat' ? 'in Uzbek language (Latin script)' : 
    language === 'uz_cyr' ? 'in Uzbek language (Cyrillic script)' : 
    'in Russian language';

  const prompt = `
    Act as a Technical Project Manager.
    Task Title: "${taskTitle}"
    
    1. Write a professional, detailed description for this task (2-3 sentences).
    2. Create a checklist of 3-5 concrete subtasks to complete this task.
    
    Output strictly in JSON format.
    Language: ${langInstruction}.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            subtasks: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['description', 'subtasks']
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Task Enhance Error:", error);
    throw error;
  }
};