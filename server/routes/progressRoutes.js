import express from 'express';
import { getProgress, updateProgress } from '../controllers/progressController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getProgress);
router.post('/', updateProgress);

export default router;
