import express from 'express';
import {
  chatWithAI,
  getAIHint,
  generateAIQuiz,
  evaluateAIQuizAnswer,
  analyzeStudentPerformance
} from '../controllers/aiController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All AI routes require an authenticated user
router.use(authMiddleware);

// ─── Phase 1: Context-aware chat ─────────────────────────────────────────────
router.post('/chat', chatWithAI);

// ─── Phase 2: Socratic hint system ──────────────────────────────────────────
router.post('/hint', getAIHint);

// ─── Phase 3: AI quiz generation and answer evaluation ──────────────────────
router.post('/quiz',     generateAIQuiz);
router.post('/evaluate', evaluateAIQuizAnswer);

// ─── Phase 4: Student performance analysis ─────────────────────────────────
router.post('/performance', analyzeStudentPerformance);

// ─── Phase 5: Lab report generation (coming next) ───────────────────────────
// router.post('/report', generateLabReport);

export default router;
