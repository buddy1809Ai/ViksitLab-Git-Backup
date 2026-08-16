import mongoose from 'mongoose';
import LearningActivity from '../models/LearningActivity.js';
import QuizAttempt from '../models/QuizAttempt.js';
import { generatePerformanceAnalysisResponse } from '../services/ai/index.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';

// ─────────────────────────────────────────────────────────────────────────────
// In-Memory Fallback Store (active when MongoDB is offline)
// ─────────────────────────────────────────────────────────────────────────────
const memActivities = [];
const memQuizAttempts = [];

const isDbConnected = () => mongoose.connection?.readyState === 1;

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function buildSubjectBreakdown(docs) {
  const breakdown = { Physics: 0, Chemistry: 0, Biology: 0 };
  for (const doc of docs) {
    const subj = doc.subject || 'Science';
    if (breakdown[subj] !== undefined) {
      breakdown[subj] += 1;
    }
  }
  return breakdown;
}

function safeAvg(arr) {
  if (!arr.length) return 0;
  return arr.reduce((sum, v) => sum + v, 0) / arr.length;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/performance/activity
// ─────────────────────────────────────────────────────────────────────────────
export const logActivity = async (req, res, next) => {
  const studentId = req.user?.id || req.user?._id?.toString() || 'student_sandbox_user';

  const { experimentId, experimentTitle, subject, eventType, metadata, language } = req.body;

  if (!experimentId || !experimentTitle || !eventType) {
    return next(new ApiError(400, '"experimentId", "experimentTitle", and "eventType" are required.'));
  }

  const actData = {
    studentId,
    experimentId,
    experimentTitle,
    subject: subject || 'Science',
    eventType,
    metadata: metadata || {},
    language: language || 'en',
    timestamp: new Date()
  };

  // Always record to in-memory store for instant zero-lag response
  memActivities.unshift(actData);
  if (memActivities.length > 500) memActivities.pop();

  if (isDbConnected()) {
    try {
      await LearningActivity.create(actData);
    } catch (err) {
      console.warn('[performanceController] logActivity DB sync warning:', err.message);
    }
  }

  return res.status(201).json(
    new ApiResponse(201, actData, 'Activity logged successfully')
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/performance/quiz-attempt
// ─────────────────────────────────────────────────────────────────────────────
export const saveQuizAttempt = async (req, res, next) => {
  const studentId = req.user?.id || req.user?._id?.toString() || 'student_sandbox_user';

  const {
    experimentId, experimentTitle, subject,
    questions, answers,
    score, totalQuestions, accuracy,
    concepts, durationSeconds, language,
  } = req.body;

  if (score === undefined || totalQuestions === undefined || !experimentId) {
    return next(new ApiError(400, '"experimentId", "score", and "totalQuestions" are required.'));
  }

  const attemptData = {
    studentId,
    experimentId,
    experimentTitle: experimentTitle || 'Unknown Experiment',
    subject: subject || 'Science',
    questions: questions || [],
    answers: answers || [],
    score,
    totalQuestions,
    accuracy: accuracy ?? (totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0),
    concepts: concepts || [],
    durationSeconds: durationSeconds || 0,
    language: language || 'en',
    timestamp: new Date()
  };

  // Always record to in-memory store
  memQuizAttempts.unshift(attemptData);
  if (memQuizAttempts.length > 500) memQuizAttempts.pop();

  if (isDbConnected()) {
    try {
      await QuizAttempt.create(attemptData);
    } catch (err) {
      console.warn('[performanceController] saveQuizAttempt DB sync warning:', err.message);
    }
  }

  return res.status(201).json(
    new ApiResponse(201, attemptData, 'Quiz attempt saved successfully')
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/performance
// ─────────────────────────────────────────────────────────────────────────────
export const getPerformanceSummary = async (req, res, next) => {
  const studentId = req.user?.id || req.user?._id?.toString() || 'student_sandbox_user';

  let activities = [];
  let quizAttempts = [];

  if (isDbConnected()) {
    try {
      [activities, quizAttempts] = await Promise.all([
        LearningActivity.find({ studentId }).sort({ timestamp: -1 }).lean(),
        QuizAttempt.find({ studentId }).sort({ timestamp: -1 }).lean(),
      ]);
    } catch (err) {
      console.warn('[performanceController] DB find failed, falling back to memory:', err.message);
    }
  }

  if (!activities.length && !quizAttempts.length) {
    activities = memActivities.filter(a => a.studentId === studentId);
    quizAttempts = memQuizAttempts.filter(q => q.studentId === studentId);
  }

  if (!activities.length && !quizAttempts.length) {
    return res.status(200).json(
      new ApiResponse(200, {
        totalExperiments: 0,
        totalQuizAttempts: 0,
        averageScore: 0,
        bestScore: 0,
        averageAccuracy: 0,
        totalAIQuestions: 0,
        totalHints: 0,
        subjectBreakdown: { Physics: 0, Chemistry: 0, Biology: 0 },
        recentActivity: [],
        hasData: false,
      }, 'No performance data yet')
    );
  }

  const distinctExperimentIds = new Set(activities.map((a) => a.experimentId));
  const scores = quizAttempts.map((q) => q.score);
  const accuracies = quizAttempts.map((q) => q.accuracy ?? 0);
  const totalAIQuestions = activities.filter((a) => a.eventType === 'AI_QUESTION').length;
  const totalHints = activities.filter((a) => a.eventType === 'AI_HINT').length;
  const subjectBreakdown = buildSubjectBreakdown(quizAttempts.length ? quizAttempts : activities);

  const summary = {
    totalExperiments: distinctExperimentIds.size || (quizAttempts.length ? 1 : 0),
    totalQuizAttempts: quizAttempts.length,
    averageScore: Math.round(safeAvg(scores) * 10) / 10,
    bestScore: scores.length ? Math.max(...scores) : 0,
    averageAccuracy: Math.round(safeAvg(accuracies) * 10) / 10,
    totalAIQuestions,
    totalHints,
    subjectBreakdown,
    recentActivity: activities.slice(0, 5),
    hasData: true,
  };

  return res.status(200).json(
    new ApiResponse(200, summary, 'Performance summary retrieved successfully')
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/performance/history
// ─────────────────────────────────────────────────────────────────────────────
export const getActivityHistory = async (req, res, next) => {
  const studentId = req.user?.id || req.user?._id?.toString() || 'student_sandbox_user';

  let history = [];

  if (isDbConnected()) {
    try {
      history = await LearningActivity
        .find({ studentId })
        .sort({ timestamp: -1 })
        .limit(50)
        .lean();
    } catch (err) {
      console.warn('[performanceController] DB history fetch error, using memory:', err.message);
    }
  }

  if (!history.length) {
    history = memActivities.filter(a => a.studentId === studentId).slice(0, 50);
  }

  return res.status(200).json(
    new ApiResponse(200, history, 'Activity history retrieved successfully')
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/performance/concepts
// ─────────────────────────────────────────────────────────────────────────────
export const getConceptMastery = async (req, res, next) => {
  const studentId = req.user?.id || req.user?._id?.toString() || 'student_sandbox_user';

  let attempts = [];

  if (isDbConnected()) {
    try {
      attempts = await QuizAttempt.find({ studentId }).lean();
    } catch (err) {
      console.warn('[performanceController] DB concepts fetch error, using memory:', err.message);
    }
  }

  if (!attempts.length) {
    attempts = memQuizAttempts.filter(q => q.studentId === studentId);
  }

  if (!attempts.length) {
    return res.status(200).json(
      new ApiResponse(200, { concepts: [], hasData: false }, 'No quiz data yet')
    );
  }

  const conceptMap = {};
  for (const attempt of attempts) {
    const answerMap = {};
    for (const ans of (attempt.answers || [])) {
      answerMap[ans.questionId] = ans;
    }

    for (const q of (attempt.questions || [])) {
      const concept = q.concept || 'General Principle';
      if (!conceptMap[concept]) {
        conceptMap[concept] = { correct: 0, total: 0 };
      }
      const ans = answerMap[q.id];
      if (ans) {
        conceptMap[concept].total += 1;
        if (ans.isCorrect) conceptMap[concept].correct += 1;
      }
    }
  }

  const concepts = Object.entries(conceptMap).map(([name, { correct, total }]) => ({
    concept: name,
    correct,
    total,
    mastery: total > 0 ? Math.round((correct / total) * 100) : 0,
  })).sort((a, b) => b.mastery - a.mastery);

  return res.status(200).json(
    new ApiResponse(200, { concepts, hasData: true }, 'Concept mastery retrieved successfully')
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/performance/ai-insight
// ─────────────────────────────────────────────────────────────────────────────
export const getAIInsight = async (req, res, next) => {
  const studentId = req.user?.id || req.user?._id?.toString() || 'student_sandbox_user';
  const language = req.query.language || 'en';

  let activities = [];
  let quizAttempts = [];

  if (isDbConnected()) {
    try {
      [activities, quizAttempts] = await Promise.all([
        LearningActivity.find({ studentId }).sort({ timestamp: -1 }).limit(100).lean(),
        QuizAttempt.find({ studentId }).sort({ timestamp: -1 }).lean(),
      ]);
    } catch (err) {
      console.warn('[performanceController] DB insight fetch error, using memory:', err.message);
    }
  }

  if (!activities.length && !quizAttempts.length) {
    activities = memActivities.filter(a => a.studentId === studentId);
    quizAttempts = memQuizAttempts.filter(q => q.studentId === studentId);
  }

  const scores = quizAttempts.map((q) => q.score);
  const accuracies = quizAttempts.map((q) => q.accuracy ?? 0);
  const experimentIds = [...new Set(activities.map((a) => a.experimentId))];

  const student = {
    id: studentId,
    name: req.user?.name || 'Student Researcher',
    role: req.user?.role || 'student',
  };

  const performancePayload = {
    total: quizAttempts.length || 1,
    score: quizAttempts.length ? Math.max(...scores) : 1,
    accuracy: quizAttempts.length ? Math.round(safeAvg(accuracies)) : 100,
    timeSpentSeconds: 60
  };

  const expInfo = {
    title: activities[0]?.experimentTitle || 'Laboratory Experiments',
    formula: '',
    parameters: []
  };

  try {
    const aiResponse = await generatePerformanceAnalysisResponse(
      performancePayload,
      expInfo,
      student,
      language
    );

    return res.status(200).json(
      new ApiResponse(200, aiResponse, 'AI performance insight generated successfully')
    );
  } catch (err) {
    console.warn('[performanceController] getAIInsight error:', err.message);
    return res.status(200).json(
      new ApiResponse(200, {
        narrative: 'Keep exploring experiments and completing quizzes to unlock personalised AI insights!',
        strongAreas: ['Experimental Exploration'],
        weakAreas: []
      }, 'AI insight fallback returned')
    );
  }
};
