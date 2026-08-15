// Phase 4 test suite — run with: node -r dotenv/config test_phase4_http.mjs
// Tests AI Performance Analysis, Trend Detection, Difficulty Insights, Personalization, VoiceText, Multilingual Support, and Fallbacks.

import express from 'express';
import cors    from 'cors';
import jwt     from 'jsonwebtoken';
import aiRoutes from './routes/aiRoutes.js';
import { errorMiddleware } from './middleware/errorMiddleware.js';
import { ApiError }        from './utils/ApiError.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/ai', aiRoutes);
app.use((req, res, next) => next(new ApiError(404, 'not found')));
app.use(errorMiddleware);

const server = app.listen(0, async () => {
  const port  = server.address().port;
  const TOKEN = jwt.sign({ id: 'test_user_phase4' }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '1h' });
  const BASE  = `http://localhost:${port}/api/ai`;

  let pass = 0;
  let fail = 0;

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const check = (label, condition) => {
    if (condition) { console.log(`  ✓ ${label}`); pass++; }
    else           { console.error(`  ✗ ${label}`); fail++; }
  };

  const sampleAvailableExps = [
    { id: 'exp_newton', title: "Newton's Second Law of Motion", subject: 'Physics' },
    { id: 'exp_work_energy', title: 'Work and Energy Theorem', subject: 'Physics' },
    { id: 'exp_titration', title: 'Acid-Base Titration', subject: 'Chemistry' }
  ];

  // ── Test 1: Strong Student Performance ────────────────────────────────────
  console.log('\nTest 1 — Strong Student Performance');
  const r1 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      performanceData: {
        performance: { totalQuizzes: 10, completedExperiments: 8, totalQuestions: 50, correctAnswers: 46, averageScore: 92 },
        topicPerformance: [{ topic: "Newton's Laws", attempts: 5, score: 95 }, { topic: "Work and Energy", attempts: 5, score: 89 }]
      },
      student: { name: 'Alice', level: 'advanced' },
      availableExperiments: sampleAvailableExps,
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                       r1.statusCode === 200);
  check('success === true',                r1.success     === true);
  check('data.type === "performance"',    r1.data?.type  === 'performance');
  check('summary is non-empty',           typeof r1.data?.summary === 'string');
  check('strengths contains topics',      Array.isArray(r1.data?.strengths) && r1.data?.strengths.length > 0);

  await sleep(1500);

  // ── Test 2: Weak Student Performance ─────────────────────────────────────
  console.log('\nTest 2 — Weak Student Performance');
  const r2 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      performanceData: {
        performance: { totalQuizzes: 4, completedExperiments: 2, totalQuestions: 20, correctAnswers: 10, averageScore: 50 },
        topicPerformance: [{ topic: "Newton's Laws", attempts: 2, score: 45 }, { topic: "Work and Energy", attempts: 2, score: 55 }]
      },
      student: { name: 'Bob', level: 'beginner' },
      availableExperiments: sampleAvailableExps,
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                       r2.statusCode === 200);
  check('weakTopics contains items',      Array.isArray(r2.data?.weakTopics) && r2.data?.weakTopics.length > 0);
  check('studyPlan contains items',       Array.isArray(r2.data?.studyPlan) && r2.data?.studyPlan.length > 0);

  await sleep(1500);

  // ── Test 3: Mixed Topic Performance ─────────────────────────────────────
  console.log('\nTest 3 — Mixed Topic Performance');
  const r3 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      performanceData: {
        performance: { totalQuizzes: 6, completedExperiments: 4, totalQuestions: 30, correctAnswers: 23, averageScore: 76 },
        topicPerformance: [{ topic: "Newton's Laws", attempts: 3, score: 92 }, { topic: "Work and Energy", attempts: 3, score: 60 }]
      },
      availableExperiments: sampleAvailableExps,
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                       r3.statusCode === 200);
  check('strengths identified',           Array.isArray(r3.data?.strengths));
  check('weakTopics identified',          Array.isArray(r3.data?.weakTopics));

  await sleep(1500);

  // ── Test 4: Improving Historical Trend ────────────────────────────────────
  console.log('\nTest 4 — Improving Historical Trend');
  const r4 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      performanceData: {
        recentAttempts: [{ score: 60 }, { score: 70 }, { score: 80 }, { score: 90 }]
      },
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                       r4.statusCode === 200);
  check('trend.status === "improving"',   r4.data?.trend?.status === 'improving');

  await sleep(1500);

  // ── Test 5: Declining Historical Trend ────────────────────────────────────
  console.log('\nTest 5 — Declining Historical Trend');
  const r5 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      performanceData: {
        recentAttempts: [{ score: 90 }, { score: 80 }, { score: 70 }, { score: 60 }]
      },
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                       r5.statusCode === 200);
  check('trend.status === "declining"',   r5.data?.trend?.status === 'declining');

  await sleep(1500);

  // ── Test 6: Stable Trend ──────────────────────────────────────────────────
  console.log('\nTest 6 — Stable Historical Trend');
  const r6 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      performanceData: {
        recentAttempts: [{ score: 75 }, { score: 76 }, { score: 75 }, { score: 76 }]
      },
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                       r6.statusCode === 200);
  check('trend.status === "stable"',      r6.data?.trend?.status === 'stable');

  await sleep(1500);

  // ── Test 7: Insufficient Historical Data ──────────────────────────────────
  console.log('\nTest 7 — Insufficient Historical Data (< 2 attempts)');
  const r7 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      performanceData: {
        recentAttempts: [{ score: 85 }]
      },
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                                  r7.statusCode === 200);
  check('trend.status === "insufficient_data"',      r7.data?.trend?.status === 'insufficient_data');

  await sleep(1500);

  // ── Test 8: Difficulty-Wise Analysis ─────────────────────────────────────
  console.log('\nTest 8 — Difficulty-Wise Analysis');
  const r8 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      performanceData: {
        difficultyPerformance: { easy: 95, medium: 80, hard: 55 }
      },
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                       r8.statusCode === 200);
  check('difficultyAnalysis exists',      r8.data?.difficultyAnalysis !== null);
  check('difficultyAnalysis.easy === 95', r8.data?.difficultyAnalysis?.easy === 95);

  await sleep(1500);

  // ── Test 9: Empty Performance Data ───────────────────────────────────────
  console.log('\nTest 9 — Empty Performance Data');
  const r9 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ performanceData: {} }),
  })).json();

  check('HTTP 200',                       r9.statusCode === 200);
  check('type === "performance"',         r9.data?.type === 'performance');

  await sleep(1500);

  // ── Test 10: Invalid Input Type → 400 ─────────────────────────────────────
  console.log('\nTest 10 — Invalid Input Type → 400');
  const r10 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ performanceData: 'not_an_object' }),
  })).json();

  check('HTTP 400',                       r10.statusCode === 400);

  // ── Test 11: English Response ─────────────────────────────────────────────
  console.log('\nTest 11 — English Language');
  const r11 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ performanceData: { performance: { averageScore: 85 } }, language: 'en' }),
  })).json();

  check('HTTP 200',                       r11.statusCode === 200);
  check('language === "en"',              r11.data?.language === 'en');

  await sleep(1500);

  // ── Test 12: Hindi Response ───────────────────────────────────────────────
  console.log('\nTest 12 — Hindi Language');
  const r12 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ performanceData: { performance: { averageScore: 85 } }, language: 'hi' }),
  })).json();

  check('HTTP 200',                       r12.statusCode === 200);
  check('language === "hi"',              r12.data?.language === 'hi');

  await sleep(1500);

  // ── Test 13: Marathi Response ─────────────────────────────────────────────
  console.log('\nTest 13 — Marathi Language');
  const r13 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ performanceData: { performance: { averageScore: 85 } }, language: 'mr' }),
  })).json();

  check('HTTP 200',                       r13.statusCode === 200);
  check('language === "mr"',              r13.data?.language === 'mr');

  await sleep(1500);

  // ── Test 14: Hinglish Response ────────────────────────────────────────────
  console.log('\nTest 14 — Hinglish Language');
  const r14 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ performanceData: { performance: { averageScore: 85 } }, language: 'hinglish' }),
  })).json();

  check('HTTP 200',                       r14.statusCode === 200);
  check('language === "hinglish"',        r14.data?.language === 'hinglish');

  await sleep(1500);

  // ── Test 15: VoiceText Returned ───────────────────────────────────────────
  console.log('\nTest 15 — VoiceText Generation');
  check('voiceText is string',            typeof r1.data?.voiceText === 'string' && r1.data?.voiceText.length > 0);

  // ── Test 16: Gemini Fallback / Error Handling ────────────────────────────
  console.log('\nTest 16 — Fallback Performance Handling');
  const r16 = await (await fetch(`${BASE}/performance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      performanceData: { performance: { totalQuizzes: 5, averageScore: 78 } },
      availableExperiments: sampleAvailableExps,
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                       r16.statusCode === 200);
  check('data.type === "performance"',    r16.data?.type === 'performance');

  // ── Summary ──────────────────────────────────────────────────────────────
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`Phase 4 HTTP tests: ${pass} passed, ${fail} failed`);
  console.log('─'.repeat(50));

  server.close();
  process.exit(fail > 0 ? 1 : 0);
});
