// Phase 2 test suite — run with: node -r dotenv/config test_phase2_http.mjs
// Tests context-aware chat, multilingual support (en/hi/mr/hinglish), progressive hints (lvl 1-4), voiceText, and validation.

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
  const TOKEN = jwt.sign({ id: 'test_user_phase2' }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '1h' });
  const BASE  = `http://localhost:${port}/api/ai`;

  let pass = 0;
  let fail = 0;

  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const check = (label, condition) => {
    if (condition) { console.log(`  ✓ ${label}`); pass++; }
    else           { console.error(`  ✗ ${label}`); fail++; }
  };

  const sampleContext = {
    experiment: {
      title: "Newton's Second Law of Motion",
      subject: "Physics",
      objective: "To verify F = ma by manipulating force and mass.",
      theory: "Acceleration is directly proportional to force and inversely proportional to mass.",
      currentStep: 2
    },
    simulation: {
      isRunning: true,
      parameters: [
        { name: "Applied Force", value: 4.0, unit: "N" },
        { name: "Cart Mass",     value: 2.0, unit: "kg" }
      ],
      derived: { acceleration: 2.0, unit: "m/s²" },
      observations: "Cart accelerated smoothy across track."
    }
  };

  // ── Test 1: English Chat ──────────────────────────────────────────────────
  console.log('\nTest 1 — English Chat (/api/ai/chat, lang=en)');
  const r1 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'What is the relationship between force and acceleration?', language: 'en', context: sampleContext }),
  })).json();

  check('HTTP 200',                  r1.statusCode === 200);
  check('success === true',           r1.success     === true);
  check('data.type === "chat"',       r1.data?.type  === 'chat');
  check('reply is non-empty string',  typeof r1.data?.reply === 'string' && r1.data?.reply.length > 0);
  check('voiceText is present',       typeof r1.data?.voiceText === 'string');
  check('language === "en"',         r1.data?.language === 'en');

  // ── Test 2: Hindi Chat ────────────────────────────────────────────────────
  console.log('\nTest 2 — Hindi Chat (/api/ai/chat, lang=hi)');
  const r2 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'बल और त्वरण में क्या संबंध है?', language: 'hi', context: sampleContext }),
  })).json();

  check('HTTP 200',                  r2.statusCode === 200);
  check('language === "hi"',         r2.data?.language === 'hi');
  check('reply is non-empty string',  typeof r2.data?.reply === 'string' && r2.data?.reply.length > 0);

  // ── Test 3: Marathi Chat ──────────────────────────────────────────────────
  console.log('\nTest 3 — Marathi Chat (/api/ai/chat, lang=mr)');
  const r3 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'बल आणि त्वरण यांच्यातील संबंध सांगा.', language: 'mr', context: sampleContext }),
  })).json();

  check('HTTP 200',                  r3.statusCode === 200);
  check('language === "mr"',         r3.data?.language === 'mr');
  check('reply is non-empty string',  typeof r3.data?.reply === 'string');

  // ── Test 4: Hinglish Chat ─────────────────────────────────────────────────
  console.log('\nTest 4 — Hinglish Chat (/api/ai/chat, lang=hinglish)');
  const r4 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'Force ko double karne par acceleration pe kya farak padega?', language: 'hinglish', context: sampleContext }),
  })).json();

  check('HTTP 200',                  r4.statusCode === 200);
  check('language === "hinglish"',   r4.data?.language === 'hinglish');
  check('reply is non-empty string',  typeof r4.data?.reply === 'string');

  // ── Test 5: Invalid Language Fallback ────────────────────────────────────
  console.log('\nTest 5 — Invalid Language Fallback (lang=de → en)');
  const r5 = await (await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'Explain acceleration', language: 'de', context: sampleContext }),
  })).json();

  check('HTTP 200',                  r5.statusCode === 200);
  check('language falls back to en', r5.data?.language === 'en');

  // ── Test 6: Hint Level 1 ──────────────────────────────────────────────────
  console.log('\nTest 6 — Hint Level 1 (/api/ai/hint, level=1)');
  const r6 = await (await fetch(`${BASE}/hint`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'How do I complete step 2?', level: 1, language: 'en', context: sampleContext }),
  })).json();

  check('HTTP 200',                  r6.statusCode === 200);
  check('data.type === "hint"',       r6.data?.type  === 'hint');
  check('data.level === 1',          r6.data?.level === 1);
  check('hint is string',            typeof r6.data?.hint === 'string');
  check('nudge is string',           typeof r6.data?.nudge === 'string');
  check('voiceText is string',       typeof r6.data?.voiceText === 'string');

  // ── Test 7: Hint Level 2 ──────────────────────────────────────────────────
  console.log('\nTest 7 — Hint Level 2 (/api/ai/hint, level=2)');
  const r7 = await (await fetch(`${BASE}/hint`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'What formula should I use?', level: 2, language: 'en', context: sampleContext }),
  })).json();

  check('HTTP 200',                  r7.statusCode === 200);
  check('data.level === 2',          r7.data?.level === 2);

  // ── Test 8: Hint Level 3 (Numerical Guidance) ────────────────────────────
  console.log('\nTest 8 — Hint Level 3 (/api/ai/hint, level=3)');
  const r8 = await (await fetch(`${BASE}/hint`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'Help me calculate with my current parameters', level: 3, language: 'en', context: sampleContext }),
  })).json();

  check('HTTP 200',                  r8.statusCode === 200);
  check('data.level === 3',          r8.data?.level === 3);

  // ── Test 9: Hint Level 4 (Direct Worked Solution) ───────────────────────
  console.log('\nTest 9 — Hint Level 4 (/api/ai/hint, level=4)');
  const r9 = await (await fetch(`${BASE}/hint`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ message: 'I am completely stuck', level: 4, language: 'en', context: sampleContext }),
  })).json();

  check('HTTP 200',                  r9.statusCode === 200);
  check('data.level === 4',          r9.data?.level === 4);

  // ── Test 10: Missing Context Handling ────────────────────────────────────
  console.log('\nTest 10 — Hint with Missing Context');
  const r10 = await (await fetch(`${BASE}/hint`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${TOKEN}` },
    body: JSON.stringify({ level: 1, language: 'en' }),
  })).json();

  check('HTTP 200',                  r10.statusCode === 200);
  check('data.type === "hint"',      r10.data?.type  === 'hint');

  // ── Summary ──────────────────────────────────────────────────────────────
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`Phase 2 HTTP tests: ${pass} passed, ${fail} failed`);
  console.log('─'.repeat(50));

  server.close();
  process.exit(fail > 0 ? 1 : 0);
});
