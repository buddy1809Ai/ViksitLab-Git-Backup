import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import {
  logActivity,
  saveQuizAttempt,
  getPerformanceSummary,
  getActivityHistory,
  getConceptMastery,
  getAIInsight,
} from '../controllers/performanceController.js';

const router = express.Router();

// All performance routes require a valid JWT
router.use(authMiddleware);

// ── GET routes ───────────────────────────────────────────────────────────────
router.get('/', getPerformanceSummary);
router.get('/history', getActivityHistory);
router.get('/concepts', getConceptMastery);
router.get('/ai-insight', getAIInsight);

// ── POST routes ──────────────────────────────────────────────────────────────
router.post('/activity', logActivity);
router.post('/quiz-attempt', saveQuizAttempt);

export default router;
