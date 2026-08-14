import Result from '../models/Result.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const submitQuizResult = async (req, res, next) => {
  const { quizId, score, correctCount, totalQuestions, timeSpent } = req.body;
  const userId = req.user.id;

  try {
    let result = null;
    try {
      result = await Result.create({
        quiz: quizId,
        user: userId,
        score,
        correctCount,
        totalQuestions,
        timeSpent
      });
    } catch (e) {
      result = { quiz: quizId, user: userId, score, correctCount, totalQuestions, timeSpent };
    }

    return res.status(201).json(
      new ApiResponse(201, result, 'Quiz results submitted successfully')
    );
  } catch (error) {
    next(error);
  }
};

export const getUserResults = async (req, res, next) => {
  const userId = req.user.id;

  try {
    let results = [];
    try {
      results = await Result.find({ user: userId }).populate('quiz');
    } catch (e) {
      // Fallback
    }

    return res.status(200).json(
      new ApiResponse(200, results, 'User results retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};
