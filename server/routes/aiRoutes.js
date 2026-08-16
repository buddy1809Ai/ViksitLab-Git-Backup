import express from 'express';
import {
  chatWithAI,
  synthesizeVoice,
  synthesizeVoiceStream,
  getAIHint,
  generateAIQuiz,
  evaluateAIQuizAnswer,
  analyzeStudentPerformance,
  generateAILabReport,
  getAIHealth,
  getVoiceHealth
} from '../controllers/aiController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// ─── Public Diagnostic / Health Endpoints ─────────────────────────────────────
router.get('/health', getAIHealth);
router.get('/voice/health', getVoiceHealth);

// All operational AI routes require an authenticated user
router.use(authMiddleware);

// ─── Phase 1: Context-aware chat & Voice ─────────────────────────────────────
router.post('/chat', chatWithAI);
router.post('/voice', synthesizeVoice);
router.post('/voice/tts', synthesizeVoiceStream);

// ─── Phase 2: Socratic hint system ──────────────────────────────────────────
router.post('/hint', getAIHint);

// ─── Phase 3: AI quiz generation and answer evaluation ──────────────────────
router.post('/quiz',     generateAIQuiz);
router.post('/evaluate', evaluateAIQuizAnswer);

// ─── Phase 4: Student performance analysis ─────────────────────────────────
router.post('/performance', analyzeStudentPerformance);

// ─── Phase 5: Lab report generation ─────────────────────────────────────────
router.post('/report', generateAILabReport);

export default router;
