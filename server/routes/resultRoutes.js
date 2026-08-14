import express from 'express';
import { submitQuizResult, getUserResults } from '../controllers/resultController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.post('/submit', submitQuizResult);
router.get('/', getUserResults);

export default router;
