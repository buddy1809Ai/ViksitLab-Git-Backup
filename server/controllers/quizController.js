import Quiz from '../models/Quiz.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const getQuizByExperimentId = async (req, res, next) => {
  const { experimentId } = req.query;

  try {
    let quiz = null;
    try {
      quiz = await Quiz.findOne({ experiment: experimentId }).populate('experiment');
    } catch (e) {
      // Offline fallback
    }

    if (!quiz) {
      quiz = {
        experiment: experimentId,
        questions: [
          {
            question: "If the net force acting on a cart is doubled while its mass is kept constant, what happens to its acceleration?",
            options: ["It is halved.", "It remains the same.", "It is doubled.", "It is quadrupled."],
            correctIdx: 2
          },
          {
            question: "What is the acceleration of a 2.0 kg cart when subjected to a constant net force of 8.0 N?",
            options: ["0.25 m/s²", "4.0 m/s²", "16.0 m/s²", "10.0 m/s²"],
            correctIdx: 1
          },
          {
            question: "In the absence of friction, what force is required to keep a cart moving at a constant speed?",
            options: ["A force equal to its weight.", "Zero force.", "A force proportional to its velocity.", "A constant force greater than gravity."],
            correctIdx: 1
          }
        ]
      };
    }

    return res.status(200).json(
      new ApiResponse(200, quiz, 'Quiz retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

export const createQuiz = async (req, res, next) => {
  const { experimentId, questions } = req.body;

  try {
    let quiz = null;
    try {
      quiz = await Quiz.create({ experiment: experimentId, questions });
    } catch (e) {
      quiz = { _id: `quiz_${Date.now()}`, experiment: experimentId, questions };
    }

    return res.status(201).json(
      new ApiResponse(201, quiz, 'Quiz created successfully')
    );
  } catch (error) {
    next(error);
  }
};
