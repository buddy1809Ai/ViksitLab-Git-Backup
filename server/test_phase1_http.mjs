// Phase 1 live HTTP test — run with: node -r dotenv/config test_phase1_http.mjs
// Spins up a mini Express server and tests the /api/ai/chat endpoint end-to-end.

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
  const TOKEN = jwt.sign({ id: 'test_user_001' }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '1h' });
  const BASE  = `http://localhost:${port}/api/ai`;

  let pass = 0;
  let fail = 0;

  const check = (label, condition) => {
    if (condition) { console.log(`  ✓ ${label}`); pass++; }
    else           { console.error(`  ✗ ${label}`); fail++; }
  };

  // ── Test 1: Valid chat request with full context ───────────────────────────
  console.log('\nTest 1 — Valid POST /api/ai/chat (full context, en)');
  const r1 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({
      message:  'Why did acceleration decrease when I doubled the mass?',
      language: 'en',
      context: {
        experiment: {
          title:     "Newton's Second Law",
          subject:   'Physics',
          objective: 'Verify F = ma',
          theory:    'Acceleration is proportional to force and inversely proportional to mass.',
          currentStep: 3,
        },
        simulation: {
          isRunning: true,
          parameters: [
            { name: 'Applied Force', value: 2.0, unit: 'N'  },
            { name: 'Cart Mass',     value: 2.0, unit: 'kg' },
          ],
          derived: { acceleration: 1.0, unit: 'm/s²' },
          observations: 'Acceleration halved when mass doubled.',
        },
      },
      history: [
        { role: 'user',      content: 'What is F = ma?' },
        { role: 'assistant', content: "F = ma is Newton's Second Law." },
      ],
    }),
  })).json();

  check('HTTP 200',                     r1.statusCode === 200);
  check('success: true',                r1.success     === true);
  check('data.type === "chat"',         r1.data?.type  === 'chat');
  check('reply is a string',            typeof r1.data?.reply === 'string');
  check('suggestedPrompts is array',    Array.isArray(r1.data?.suggestedPrompts));
  check('voiceText is a string',        typeof r1.data?.voiceText === 'string');
  check('isFallback handled safely (undefined/false on API success, true on fallback)', r1.data?.isFallback === undefined || typeof r1.data?.isFallback === 'boolean');
  check('language: "en"',              r1.data?.language === 'en');

  // ── Test 2: Empty message → 400 ───────────────────────────────────────────
  console.log('\nTest 2 — Empty message → 400');
  const r2 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: '' }),
  })).json();
  check('HTTP 400',         r2.statusCode === 400);
  check('success: false',   r2.success    === false);

  // ── Test 3: No auth token → 401 ───────────────────────────────────────────
  console.log('\nTest 3 — No auth token → 401');
  const r3 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Hello' }),
  })).json();
  check('HTTP 401',         r3.statusCode === 401);
  check('success: false',   r3.success    === false);

  // ── Test 4: Unsupported language → falls back to "en" ────────────────────
  console.log('\nTest 4 — Unknown language "fr" → falls back to "en"');
  const r4 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'What is titration?', language: 'fr' }),
  })).json();
  check('HTTP 200',               r4.statusCode === 200);
  check('language returns "en"',  r4.data?.language === 'en');

  // ── Test 5: Hindi language ───────────────────────────────────────────────
  console.log('\nTest 5 — Hindi language "hi"');
  const r5 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'Newton ka doosra niyam kya hai?', language: 'hi' }),
  })).json();
  check('HTTP 200',               r5.statusCode === 200);
  check('language returns "hi"',  r5.data?.language === 'hi');

  // ── Test 6: Message too long → 400 ───────────────────────────────────────
  console.log('\nTest 6 — Message > 2000 chars → 400');
  const r6 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'A'.repeat(2001) }),
  })).json();
  check('HTTP 400',         r6.statusCode === 400);
  check('success: false',   r6.success    === false);

  // ── Test 7: Invalid history type → 400 ───────────────────────────────────
  console.log('\nTest 7 — history as string (not array) → 400');
  const r7 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'Explain acceleration', history: 'not an array' }),
  })).json();
  check('HTTP 400',         r7.statusCode === 400);
  check('success: false',   r7.success    === false);

  // ── Summary ──────────────────────────────────────────────────────────────
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`Phase 1 HTTP tests: ${pass} passed, ${fail} failed`);
  console.log('─'.repeat(50));

  server.close();
  process.exit(fail > 0 ? 1 : 0);
});
