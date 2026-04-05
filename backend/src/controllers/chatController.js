import { generateChatReply } from '../services/chatService.js';
import { AppError } from '../utils/appError.js';

export const askChat = async (req, res, next) => {
  try {
    const { prompt } = req.body;

    if (!prompt?.trim().toLowerCase().startsWith('tell me')) {
      throw new AppError('Chat commands must begin with "tell me".');
    }

    const reply = await generateChatReply(prompt.trim());
    res.json({ reply });
  } catch (error) {
    next(error);
  }
};
