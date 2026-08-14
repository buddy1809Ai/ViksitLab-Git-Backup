import express from 'express';
import { getQuizByExperimentId, createQuiz } from '../controllers/quizController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', authMiddleware, getQuizByExperimentId);
router.post('/', authMiddleware, roleMiddleware('teacher'), createQuiz);

export default router;
