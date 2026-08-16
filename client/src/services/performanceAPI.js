import { request } from './api.js';

// ─────────────────────────────────────────────────────────────────────────────
// ViksitLab — Performance API client service
// All functions return { success: boolean, data: any, error: string|null }
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Normalise the raw server response (ApiResponse shape) into a flat
 * { success, data, error } object so callers don't need to know about
 * the server's envelope format.
 */
function normalise(raw) {
  if (!raw || raw.isMock) {
    return { success: false, data: null, error: raw?.error || 'Request failed' };
  }
  if (raw.success === false) {
    return { success: false, data: null, error: raw.message || 'Server error' };
  }
  return { success: true, data: raw.data ?? raw, error: null };
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/performance/activity
// Log a single learning-activity event (fire-and-forget safe).
// ─────────────────────────────────────────────────────────────────────────────
export async function logActivity(eventType, experimentId, experimentTitle, subject = 'Science', metadata = {}) {
  try {
    const raw = await request('/performance/activity', {
      method: 'POST',
      body: JSON.stringify({ eventType, experimentId, experimentTitle, subject, metadata }),
    });
    return normalise(raw);
  } catch (err) {
    console.warn('[performanceAPI] logActivity error:', err.message);
    return { success: false, data: null, error: err.message };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/performance/quiz-attempt
// Send a completed quiz attempt to the server for persistence.
// quizData should contain: { experimentId, experimentTitle, subject, questions,
//   answers, score, totalQuestions, accuracy, concepts, durationSeconds, language }
// ─────────────────────────────────────────────────────────────────────────────
export async function saveQuizAttempt(quizData) {
  try {
    const raw = await request('/performance/quiz-attempt', {
      method: 'POST',
      body: JSON.stringify(quizData),
    });
    return normalise(raw);
  } catch (err) {
    console.warn('[performanceAPI] saveQuizAttempt error:', err.message);
    return { success: false, data: null, error: err.message };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/performance
// Fetch aggregated performance summary for the current student.
// ─────────────────────────────────────────────────────────────────────────────
export async function getPerformanceSummary() {
  try {
    const raw = await request('/performance');
    return normalise(raw);
  } catch (err) {
    console.warn('[performanceAPI] getPerformanceSummary error:', err.message);
    return { success: false, data: null, error: err.message };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/performance/history
// Fetch the last 50 learning-activity events for the current student.
// ─────────────────────────────────────────────────────────────────────────────
export async function getActivityHistory() {
  try {
    const raw = await request('/performance/history');
    return normalise(raw);
  } catch (err) {
    console.warn('[performanceAPI] getActivityHistory error:', err.message);
    return { success: false, data: null, error: err.message };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/performance/concepts
// Fetch per-concept mastery scores derived from quiz attempt answers.
// ─────────────────────────────────────────────────────────────────────────────
export async function getConceptMastery() {
  try {
    const raw = await request('/api/performance/concepts');
    return normalise(raw);
  } catch (err) {
    console.warn('[performanceAPI] getConceptMastery error:', err.message);
    return { success: false, data: null, error: err.message };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/performance/ai-insight
// Request an AI-generated performance analysis for the current student.
// Optionally pass language ('en' | 'hi' | 'mr' | 'hinglish').
// ─────────────────────────────────────────────────────────────────────────────
export async function getAIInsight(language = 'en') {
  try {
    const raw = await request(`/api/performance/ai-insight?language=${encodeURIComponent(language)}`);
    return normalise(raw);
  } catch (err) {
    console.warn('[performanceAPI] getAIInsight error:', err.message);
    return { success: false, data: null, error: err.message };
  }
}

export default {
  logActivity,
  saveQuizAttempt,
  getPerformanceSummary,
  getActivityHistory,
  getConceptMastery,
  getAIInsight,
};
