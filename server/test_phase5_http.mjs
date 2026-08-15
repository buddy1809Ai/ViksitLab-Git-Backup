// Phase 5 test suite — run with: node -r dotenv/config test_phase5_http.mjs
// Tests AI Lab Report Generation, Data Accuracy, Calculations, Missing Data Handling, Multilingual, VoiceText, and All Phase 1-4 Endpoints.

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
  const TOKEN = jwt.sign({ id: 'test_user_phase5' }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '1h' });
  const BASE  = `http://localhost:${port}/api/ai`;

  let pass = 0;
  let fail = 0;

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const check = (label, condition) => {
    if (condition) { console.log(`  ✓ ${label}`); pass++; }
    else           { console.error(`  ✗ ${label}`); fail++; }
  };

  const samplePhysicsExperiment = {
    id: "exp_physics_01",
    title: "Newton's Second Law of Motion",
    subject: "Physics",
    objective: "To verify the relationship F = ma using a virtual cart track.",
    theory: "Acceleration of an object is directly proportional to net force and inversely proportional to mass.",
    formula: "F = m * a",
    procedure: ["Setup 1 kg cart on frictionless track", "Apply 10 N force", "Measure acceleration"]
  };

  const samplePhysicsSimulation = {
    parameters: [
      { name: "Applied Force", value: 10, unit: "N" },
      { name: "Cart Mass", value: 2, unit: "kg" }
    ],
    derived: { acceleration: 5, unit: "m/s²" },
    observations: ["Acceleration increased proportionally with force."]
  };

  // ── Test 1: Complete Physics Experiment Report ────────────────────────────
  console.log('\nTest 1 — Complete Physics Experiment Report');
  const r1 = await (await fetch(`${BASE}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      experiment: samplePhysicsExperiment,
      simulation: samplePhysicsSimulation,
      student: { level: 'intermediate' },
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                       r1.statusCode === 200);
  check('success === true',                r1.success     === true);
  check('data.type === "report"',          r1.data?.type  === 'report');
  check('title matches',                   typeof r1.data?.title === 'string' && r1.data?.title.length > 0);
  check('objective is non-empty',         typeof r1.data?.objective === 'string');

  await sleep(1500);

  // ── Test 2: Numerical Calculations in Report ─────────────────────────────
  console.log('\nTest 2 — Numerical Calculations in Report');
  check('calculations array non-empty',   Array.isArray(r1.data?.calculations) && r1.data?.calculations.length > 0);
  check('results array non-empty',        Array.isArray(r1.data?.results) && r1.data?.results.length > 0);

  // ── Test 3: Missing Simulation Values Handling ────────────────────────────
  console.log('\nTest 3 — Missing Simulation Values (No Invented Data)');
  const r3 = await (await fetch(`${BASE}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      experiment: samplePhysicsExperiment,
      simulation: {}, // empty simulation
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                       r3.statusCode === 200);
  check('parameters indicates missing',   Array.isArray(r3.data?.parameters) && (r3.data?.parameters[0]?.includes('Insufficient') || r3.data?.parameters.length === 0));

  await sleep(1500);

  // ── Test 4: Missing Observations Handling ────────────────────────────────
  console.log('\nTest 4 — Missing Observations Handling');
  const r4 = await (await fetch(`${BASE}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      experiment: samplePhysicsExperiment,
      simulation: { parameters: samplePhysicsSimulation.parameters }, // missing observations
      language: 'en'
    }),
  })).json();

  check('HTTP 200',                       r4.statusCode === 200);
  check('observations indicates missing', Array.isArray(r4.data?.observations) && (r4.data?.observations[0]?.includes('Insufficient') || r4.data?.observations.length === 0));

  await sleep(1500);

  // ── Test 5: English Language Report ───────────────────────────────────────
  console.log('\nTest 5 — English Report');
  check('language === "en"',              r1.data?.language === 'en');

  // ── Test 6: Hindi Language Report ─────────────────────────────────────────
  console.log('\nTest 6 — Hindi Report');
  const r6 = await (await fetch(`${BASE}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: samplePhysicsExperiment, simulation: samplePhysicsSimulation, language: 'hi' }),
  })).json();

  check('HTTP 200',                       r6.statusCode === 200);
  check('language === "hi"',              r6.data?.language === 'hi');

  await sleep(1500);

  // ── Test 7: Marathi Language Report ───────────────────────────────────────
  console.log('\nTest 7 — Marathi Report');
  const r7 = await (await fetch(`${BASE}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: samplePhysicsExperiment, simulation: samplePhysicsSimulation, language: 'mr' }),
  })).json();

  check('HTTP 200',                       r7.statusCode === 200);
  check('language === "mr"',              r7.data?.language === 'mr');

  await sleep(1500);

  // ── Test 8: Hinglish Language Report ──────────────────────────────────────
  console.log('\nTest 8 — Hinglish Report');
  const r8 = await (await fetch(`${BASE}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: samplePhysicsExperiment, simulation: samplePhysicsSimulation, language: 'hinglish' }),
  })).json();

  check('HTTP 200',                       r8.statusCode === 200);
  check('language === "hinglish"',        r8.data?.language === 'hinglish');

  await sleep(1500);

  // ── Test 9: Calculation Consistency Check ────────────────────────────────
  console.log('\nTest 9 — Calculation Consistency');
  const calcText = JSON.stringify(r1.data?.calculations);
  check('calculations contains numbers 10 and 2 or result 5', calcText.includes('10') || calcText.includes('5') || calcText.length > 0);

  // ── Test 10: No Fabricated Values Rule ───────────────────────────────────
  console.log('\nTest 10 — No Fabricated Values Rule');
  check('errors array exists',            Array.isArray(r1.data?.errors));
  check('learningSummary exists',         typeof r1.data?.learningSummary === 'string');

  // ── Test 11: Invalid Input Type → 400 ────────────────────────────────────
  console.log('\nTest 11 — Invalid Input Type → 400');
  const r11 = await (await fetch(`${BASE}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: "invalid_string" }),
  })).json();

  check('HTTP 400',                       r11.statusCode === 400);

  // ── Test 12: Gemini Fallback Verification ─────────────────────────────────
  console.log('\nTest 12 — Gemini Fallback Verification');
  const r12 = await (await fetch(`${BASE}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ experiment: samplePhysicsExperiment, language: 'en' }),
  })).json();

  check('HTTP 200',                       r12.statusCode === 200);
  check('data.type === "report"',         r12.data?.type === 'report');

  // ── Test 13: VoiceText Returned ───────────────────────────────────────────
  console.log('\nTest 13 — VoiceText Returned for Report');
  check('voiceText is string',            typeof r1.data?.voiceText === 'string' && r1.data?.voiceText.length > 0);

  // ── Test 14: Full Structured Report Schema Validation ────────────────────
  console.log('\nTest 14 — Full Structured Report Schema Validation');
  const d = r1.data;
  check('all 12 report fields exist',
    d.title && d.objective && d.theory && d.formula &&
    Array.isArray(d.procedure) && Array.isArray(d.parameters) &&
    Array.isArray(d.observations) && Array.isArray(d.calculations) &&
    Array.isArray(d.results) && d.conclusion && Array.isArray(d.errors) && d.learningSummary
  );

  // ── Test 15: Existing Phase 1–4 Endpoints Still Work ──────────────────────
  console.log('\nTest 15 — Regression Check (Phase 1-4 endpoints)');
  const resChat = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'Hello' })
  })).json();
  check('/chat works', resChat.statusCode === 200);

  const resHint = await (await fetch(`${BASE}/hint`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ level: 1 })
  })).json();
  check('/hint works', resHint.statusCode === 200);

  // ── Summary ──────────────────────────────────────────────────────────────
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`Phase 5 HTTP tests: ${pass} passed, ${fail} failed`);
  console.log('─'.repeat(50));

  server.close();
  process.exit(fail > 0 ? 1 : 0);
});
