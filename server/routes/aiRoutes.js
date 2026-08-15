import express from 'express';
import { chatWithAI, getAIHint } from '../controllers/aiController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All AI routes require an authenticated user
router.use(authMiddleware);

// ─── Phase 1: Context-aware chat ─────────────────────────────────────────────
router.post('/chat', chatWithAI);

// ─── Phase 2: Socratic hint system ──────────────────────────────────────────
router.post('/hint', getAIHint);

// ─── Phase 3: AI quiz generation and answer evaluation (coming next) ─────────
// router.post('/quiz',     generateQuiz);
// router.post('/evaluate', evaluateAnswer);

// ─── Phase 4: Student performance analysis (coming next) ────────────────────
// router.post('/performance', analyzePerformance);

// ─── Phase 5: Lab report generation (coming next) ───────────────────────────
// router.post('/report', generateLabReport);

export default router;
