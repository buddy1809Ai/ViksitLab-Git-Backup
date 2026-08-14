import { generateAIResponse } from '../services/aiService.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const chatWithAI = async (req, res, next) => {
  const { message, context } = req.body;

  try {
    const response = await generateAIResponse(message, context);
    return res.status(200).json(
      new ApiResponse(200, { response }, 'AI response generated successfully')
    );
  } catch (error) {
    next(error);
  }
};
