import {
  generateChatResponse,
  generateHintResponse,
  generateQuizResponse,
  evaluateQuizAnswerResponse,
  generatePerformanceAnalysisResponse,
  generateLabReportResponse
} from '../services/aiService.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';

// ─────────────────────────────────────────────────────────────────────────────
// Allowed language codes and difficulties
// ─────────────────────────────────────────────────────────────────────────────
const SUPPORTED_LANGUAGES = new Set(['en', 'hi', 'mr', 'hinglish']);
const SUPPORTED_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/ai/chat
// ─────────────────────────────────────────────────────────────────────────────
export const chatWithAI = async (req, res, next) => {
  const { message, context, history, language } = req.body;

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

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/ai/quiz
// ─────────────────────────────────────────────────────────────────────────────
export const generateAIQuiz = async (req, res, next) => {
  const {
    experiment,
    simulation,
    difficulty,
    questionCount,
    questionTypes,
    language,
    studentLevel
  } = req.body;

  const resolvedLanguage = SUPPORTED_LANGUAGES.has(language) ? language : 'en';
  const resolvedDifficulty = SUPPORTED_DIFFICULTIES.has(difficulty?.toLowerCase())
    ? difficulty.toLowerCase()
    : 'medium';

  let resolvedCount = parseInt(questionCount, 10);
  if (isNaN(resolvedCount)) {
    resolvedCount = 5;
  } else if (resolvedCount < 1 || resolvedCount > 10) {
    return next(new ApiError(400, '"questionCount" must be an integer between 1 and 10.'));
  }

  try {
    const quizResponse = await generateQuizResponse(
      experiment || {},
      simulation || {},
      {
        difficulty: resolvedDifficulty,
        questionCount: resolvedCount,
        questionTypes: Array.isArray(questionTypes) ? questionTypes : ['mcq', 'true_false'],
        studentLevel: studentLevel || 'intermediate'
      },
      resolvedLanguage
    );

    return res.status(200).json(
      new ApiResponse(200, quizResponse, 'AI quiz generated successfully')
    );
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/ai/evaluate
// ─────────────────────────────────────────────────────────────────────────────
export const evaluateAIQuizAnswer = async (req, res, next) => {
  const { question, studentAnswer, experiment, language } = req.body;

  if (!question || typeof question !== 'object') {
    return next(new ApiError(400, '"question" object is required.'));
  }

  if (studentAnswer === undefined || studentAnswer === null || typeof studentAnswer !== 'string') {
    return next(new ApiError(400, '"studentAnswer" string is required.'));
  }

  const resolvedLanguage = SUPPORTED_LANGUAGES.has(language) ? language : 'en';

  try {
    const evaluationResponse = await evaluateQuizAnswerResponse(
      question,
      studentAnswer.trim(),
      experiment || {},
      resolvedLanguage
    );

    return res.status(200).json(
      new ApiResponse(200, evaluationResponse, 'Quiz answer evaluated successfully')
    );
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/ai/performance
// ─────────────────────────────────────────────────────────────────────────────
export const analyzeStudentPerformance = async (req, res, next) => {
  const { performanceData, performance, student, availableExperiments, language } = req.body;

  const perfData = performanceData || performance || {};

  if (typeof perfData !== 'object') {
    return next(new ApiError(400, '"performanceData" must be an object when provided.'));
  }

  const resolvedLanguage = SUPPORTED_LANGUAGES.has(language) ? language : 'en';

  try {
    const perfResponse = await generatePerformanceAnalysisResponse(
      perfData,
      student || {},
      Array.isArray(availableExperiments) ? availableExperiments : [],
      resolvedLanguage
    );

    return res.status(200).json(
      new ApiResponse(200, perfResponse, 'Student performance analyzed successfully')
    );
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/ai/report
//
// Body:
//   experiment    {object}  optional — experiment metadata
//   simulation    {object}  optional — simulation parameters, derived values, observations
//   student       {object}  optional — student profile info
//   language      {string}  optional — 'en' | 'hi' | 'mr' | 'hinglish' (default: 'en')
// ─────────────────────────────────────────────────────────────────────────────
export const generateAILabReport = async (req, res, next) => {
  const { experiment, simulation, student, language } = req.body;

  if (experiment !== undefined && typeof experiment !== 'object') {
    return next(new ApiError(400, '"experiment" must be an object when provided.'));
  }

  if (simulation !== undefined && typeof simulation !== 'object') {
    return next(new ApiError(400, '"simulation" must be an object when provided.'));
  }

  const resolvedLanguage = SUPPORTED_LANGUAGES.has(language) ? language : 'en';

  try {
    const reportResponse = await generateLabReportResponse(
      experiment || {},
      simulation || {},
      student || {},
      resolvedLanguage
    );

    return res.status(200).json(
      new ApiResponse(200, reportResponse, 'Lab report generated successfully')
    );
  } catch (error) {
    next(error);
  }
};
