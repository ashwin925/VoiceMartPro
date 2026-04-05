import { GoogleGenerativeAI } from '@google/generative-ai';

let model;

const getModel = () => {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }

  if (!model) {
    const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  return model;
};

export const generateChatReply = async (prompt) => {
  const geminiModel = getModel();

  if (!geminiModel) {
    return 'Gemini is not configured yet. Add your API key to enable AI chat.';
  }

  const result = await geminiModel.generateContent([
    'You are VoiceMartz, a concise e-commerce assistant. Keep replies short unless the user explicitly asks for explanation.',
    prompt
  ]);

  return result.response.text();
};
