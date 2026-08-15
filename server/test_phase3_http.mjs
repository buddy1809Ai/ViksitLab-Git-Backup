// Phase 3 test suite — run with: node -r dotenv/config test_phase3_http.mjs
// Tests AI Quiz Generation, Answer Evaluation, Multilingual Quizzes, Difficulty Levels, VoiceText, and Fallbacks.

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
  const TOKEN = jwt.sign({ id: 'test_user_phase3' }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '1h' });
  const BASE  = `http://localhost:${port}/api/ai`;

  let pass = 0;
  let fail = 0;

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const check = (label, condition) => {
    if (condition) { console.log(`  ✓ ${label}`); pass++; }
    else           { console.error(`  ✗ ${label}`); fail++; }
  };

  const sampleExperiment = {
    title: "Newton's Second Law of Motion",
    subject: "Physics",
    objective: "To verify F = ma by varying net force and measuring acceleration.",
    theory: "Acceleration is directly proportional to net force and inversely proportional to mass.",
    procedure: ["Set mass to 1 kg", "Apply force of 2 N", "Record acceleration"]
  };

  const sampleQuestion = {
    id: "q101",
    question: "If net force is doubled while mass remains constant, what happens to acceleration?",
    type: "mcq",
    options: ["Halved", "Constant", "Doubled", "Quadrupled"],
    correctAnswer: "Doubled",
    explanation: "According to F = ma, acceleration is directly proportional to force.",
    hint: "Recall a = F/m.",
    concept: "Newton's Second Law"
  };

  // ── Test 1: Quiz Generation — English ─────────────────────────────────────
  console.log('\nTest 1 — Quiz Generation (English)');
  const r1 = await (await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: sampleExperiment, questionCount: 3, language: 'en' }),
  })).json();

  check('HTTP 200',                       r1.statusCode === 200);
  check('success === true',                r1.success     === true);
  check('data.type === "quiz"',            r1.data?.type  === 'quiz');
  check('data.questions is array',         Array.isArray(r1.data?.questions));
  check('question count === 3',            r1.data?.questions?.length === 3);
  check('language === "en"',              r1.data?.language === 'en');

  await sleep(1500);

  // ── Test 2: Quiz Generation — Hindi ───────────────────────────────────────
  console.log('\nTest 2 — Quiz Generation (Hindi)');
  const r2 = await (await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: sampleExperiment, questionCount: 2, language: 'hi' }),
  })).json();

  check('HTTP 200',                       r2.statusCode === 200);
  check('language === "hi"',              r2.data?.language === 'hi');

  await sleep(1500);

  // ── Test 3: Quiz Generation — Marathi ─────────────────────────────────────
  console.log('\nTest 3 — Quiz Generation (Marathi)');
  const r3 = await (await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: sampleExperiment, questionCount: 2, language: 'mr' }),
  })).json();

  check('HTTP 200',                       r3.statusCode === 200);
  check('language === "mr"',              r3.data?.language === 'mr');

  await sleep(1500);

  // ── Test 4: Quiz Generation — Hinglish ────────────────────────────────────
  console.log('\nTest 4 — Quiz Generation (Hinglish)');
  const r4 = await (await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: sampleExperiment, questionCount: 2, language: 'hinglish' }),
  })).json();

  check('HTTP 200',                       r4.statusCode === 200);
  check('language === "hinglish"',        r4.data?.language === 'hinglish');

  await sleep(1500);

  // ── Test 5: Easy Difficulty Quiz ──────────────────────────────────────────
  console.log('\nTest 5 — Easy Difficulty Quiz');
  const r5 = await (await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: sampleExperiment, difficulty: 'easy', questionCount: 2 }),
  })).json();

  check('HTTP 200',                       r5.statusCode === 200);
  check('difficulty === "easy"',          r5.data?.difficulty === 'easy');

  await sleep(1500);

  // ── Test 6: Medium Difficulty Quiz ────────────────────────────────────────
  console.log('\nTest 6 — Medium Difficulty Quiz');
  const r6 = await (await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: sampleExperiment, difficulty: 'medium', questionCount: 2 }),
  })).json();

  check('HTTP 200',                       r6.statusCode === 200);
  check('difficulty === "medium"',        r6.data?.difficulty === 'medium');

  await sleep(1500);

  // ── Test 7: Hard Difficulty Quiz ──────────────────────────────────────────
  console.log('\nTest 7 — Hard Difficulty Quiz');
  const r7 = await (await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: sampleExperiment, difficulty: 'hard', questionCount: 2 }),
  })).json();

  check('HTTP 200',                       r7.statusCode === 200);
  check('difficulty === "hard"',          r7.data?.difficulty === 'hard');

  await sleep(1500);

  // ── Test 8: MCQ Generation ────────────────────────────────────────────────
  console.log('\nTest 8 — MCQ Generation');
  const r8 = await (await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: sampleExperiment, questionTypes: ['mcq'], questionCount: 2 }),
  })).json();

  check('HTTP 200',                       r8.statusCode === 200);
  check('questions exist',                r8.data?.questions?.length > 0);

  await sleep(1500);

  // ── Test 9: True/False Generation ─────────────────────────────────────────
  console.log('\nTest 9 — True/False Generation');
  const r9 = await (await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: sampleExperiment, questionTypes: ['true_false'], questionCount: 2 }),
  })).json();

  check('HTTP 200',                       r9.statusCode === 200);
  check('questions exist',                r9.data?.questions?.length > 0);

  await sleep(1500);

  // ── Test 10: Question Count Validation ────────────────────────────────────
  console.log('\nTest 10 — Question Count Validation (> 10 → 400)');
  const r10 = await (await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: sampleExperiment, questionCount: 15 }),
  })).json();

  check('HTTP 400',                       r10.statusCode === 400);

  // ── Test 11: Invalid Difficulty Fallback ──────────────────────────────────
  console.log('\nTest 11 — Invalid Difficulty Fallback ("extreme" → "medium")');
  const r11 = await (await fetch(`${BASE}/quiz`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: sampleExperiment, difficulty: 'extreme', questionCount: 2 }),
  })).json();

  check('HTTP 200',                       r11.statusCode === 200);
  check('difficulty === "medium"',        r11.data?.difficulty === 'medium');

  await sleep(1500);

  // ── Test 12: Answer Evaluation — Correct ──────────────────────────────────
  console.log('\nTest 12 — Answer Evaluation (Correct Answer)');
  const r12 = await (await fetch(`${BASE}/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ question: sampleQuestion, studentAnswer: 'Doubled', experiment: sampleExperiment, language: 'en' }),
  })).json();

  check('HTTP 200',                       r12.statusCode === 200);
  check('correct === true',               r12.data?.correct  === true);
  check('score === 1',                    r12.data?.score    === 1);
  check('conceptGap === null',            r12.data?.conceptGap === null);

  await sleep(1500);

  // ── Test 13: Answer Evaluation — Incorrect ────────────────────────────────
  console.log('\nTest 13 — Answer Evaluation (Incorrect Answer)');
  const r13 = await (await fetch(`${BASE}/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ question: sampleQuestion, studentAnswer: 'Halved', experiment: sampleExperiment, language: 'en' }),
  })).json();

  check('HTTP 200',                       r13.statusCode === 200);
  check('correct === false',              r13.data?.correct  === false);
  check('score === 0',                    r13.data?.score    === 0);

  // ── Test 14: Concept Gap Returned for Incorrect Answer ────────────────────
  console.log('\nTest 14 — Concept Gap Returned for Incorrect Answer');
  check('conceptGap is string',           typeof r13.data?.conceptGap === 'string' && r13.data?.conceptGap.length > 0);
  check('hint is string',                 typeof r13.data?.hint === 'string');

  // ── Test 15: VoiceText Returned ───────────────────────────────────────────
  console.log('\nTest 15 — VoiceText Returned for Evaluation');
  check('voiceText is string',            typeof r12.data?.voiceText === 'string' && r12.data?.voiceText.length > 0);

  // ── Test 16: Missing/Invalid Input → 400 ──────────────────────────────────
  console.log('\nTest 16 — Missing Student Answer → 400');
  const r16 = await (await fetch(`${BASE}/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ question: sampleQuestion }),
  })).json();

  check('HTTP 400',                       r16.statusCode === 400);

  // ── Test 17: Gemini / API Failure Fallback Verification ───────────────────
  console.log('\nTest 17 — Fallback Verification for Evaluation');
  const r17 = await (await fetch(`${BASE}/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ question: sampleQuestion, studentAnswer: 'Doubled', language: 'en' }),
  })).json();

  check('HTTP 200',                       r17.statusCode === 200);
  check('data.type === "evaluation"',     r17.data?.type === 'evaluation');

  // ── Summary ──────────────────────────────────────────────────────────────
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`Phase 3 HTTP tests: ${pass} passed, ${fail} failed`);
  console.log('─'.repeat(50));

  server.close();
  process.exit(fail > 0 ? 1 : 0);
});
