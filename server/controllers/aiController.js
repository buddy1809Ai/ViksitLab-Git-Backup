import { generateChatResponse, generateHintResponse } from '../services/aiService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';

// ─────────────────────────────────────────────────────────────────────────────
// Allowed language codes
// ─────────────────────────────────────────────────────────────────────────────
const SUPPORTED_LANGUAGES = new Set(['en', 'hi', 'mr', 'hinglish']);

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/ai/chat
//
// Body:
//   message   {string}  required — the student's question (max 2000 chars)
//   context   {object}  optional — { experiment, simulation, student }
//   history   {Array}   optional — [ { role, content } ]
//   language  {string}  optional — 'en' | 'hi' | 'mr' | 'hinglish' (default: 'en')
// ─────────────────────────────────────────────────────────────────────────────
export const chatWithAI = async (req, res, next) => {
  const { message, context, history, language } = req.body;

  // Input validation
  if (!message || typeof message !== 'string' || message.trim() === '') {
    return next(new ApiError(400, '"message" is required and must be a non-empty string.'));
  }

  if (message.trim().length > 2000) {
    return next(new ApiError(400, '"message" must not exceed 2000 characters.'));
  }

  const resolvedLanguage = SUPPORTED_LANGUAGES.has(language) ? language : 'en';

  if (history !== undefined && !Array.isArray(history)) {
    return next(new ApiError(400, '"history" must be an array when provided.'));
  }

  try {
    const aiResponse = await generateChatResponse(
      message.trim(),
      context  || {},
      history  || [],
      resolvedLanguage
    );

    return res.status(200).json(
      new ApiResponse(200, aiResponse, 'AI response generated successfully')
    );
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/ai/hint
//
// Body:
//   message   {string}  optional — question or context query
//   context   {object}  optional — { experiment, simulation, student }
//   history   {Array}   optional — [ { role, content } ]
//   level     {number}  optional — hint level (1, 2, 3, or 4; default: 1)
//   language  {string}  optional — 'en' | 'hi' | 'mr' | 'hinglish' (default: 'en')
// ─────────────────────────────────────────────────────────────────────────────
export const getAIHint = async (req, res, next) => {
  const { message, context, history, level, language } = req.body;

  if (message !== undefined && typeof message !== 'string') {
    return next(new ApiError(400, '"message" must be a string when provided.'));
  }

  if (message && message.length > 2000) {
    return next(new ApiError(400, '"message" must not exceed 2000 characters.'));
  }

  if (history !== undefined && !Array.isArray(history)) {
    return next(new ApiError(400, '"history" must be an array when provided.'));
  }

  const resolvedLanguage = SUPPORTED_LANGUAGES.has(language) ? language : 'en';
  const parsedLevel = parseInt(level, 10);
  const resolvedLevel = isNaN(parsedLevel) ? 1 : Math.min(Math.max(parsedLevel, 1), 4);

  try {
    const hintResponse = await generateHintResponse(
      (message || '').trim(),
      context  || {},
      history  || [],
      resolvedLevel,
      resolvedLanguage
    );

    return res.status(200).json(
      new ApiResponse(200, hintResponse, 'AI hint generated successfully')
    );
  } catch (error) {
    next(error);
  }
};
