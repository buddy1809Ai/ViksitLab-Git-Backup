import express from 'express';
import { getUserRecommendations } from '../controllers/recommendationController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getUserRecommendations);

export default router;
