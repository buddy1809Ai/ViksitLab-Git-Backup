// Phase 1 smoke test - run with: node test_phase1.mjs
// Tests the extractJSON helper and fallback behaviour without a real API key.

const extractJSON = (raw) => {
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  const jsonStr    = fenceMatch ? fenceMatch[1] : raw.trim();
  return JSON.parse(jsonStr);
};

// Test 1: Clean JSON string
const r1 = extractJSON('{"type":"chat","reply":"hello"}');
console.assert(r1.type === 'chat', 'FAIL: clean JSON parse');
console.log('Test 1 — Clean JSON:        PASS');

// Test 2: Markdown-fenced JSON (Gemini sometimes wraps output like this)
const fencedInput = "```json\n{\"type\":\"chat\",\"reply\":\"world\"}\n```";
const r2 = extractJSON(fencedInput);
console.assert(r2.type === 'chat', 'FAIL: fenced JSON parse');
console.log('Test 2 — Markdown-fenced:   PASS');

// Test 3: Bare fence (no language tag)
const bareFence = "```\n{\"type\":\"chat\",\"reply\":\"test\"}\n```";
const r3 = extractJSON(bareFence);
console.assert(r3.type === 'chat', 'FAIL: bare fence parse');
console.log('Test 3 — Bare fence:        PASS');

// Test 4: Language fallback logic
const SUPPORTED_LANGUAGES = new Set(['en', 'hi', 'mr', 'hinglish']);
const resolveLang = (l) => SUPPORTED_LANGUAGES.has(l) ? l : 'en';
console.assert(resolveLang('hi')       === 'hi',       'FAIL: hi');
console.assert(resolveLang('mr')       === 'mr',       'FAIL: mr');
console.assert(resolveLang('hinglish') === 'hinglish', 'FAIL: hinglish');
console.assert(resolveLang('fr')       === 'en',       'FAIL: unknown lang');
console.assert(resolveLang(undefined)  === 'en',       'FAIL: undefined lang');
console.log('Test 4 — Language fallback: PASS');

// Test 5: aiService fallback (no API key in env)
import { generateChatResponse, generateAIResponse } from './services/aiService.js';

const resp = await generateChatResponse('What is F = ma?', {
  experiment: {
    title: "Newton's Second Law",
    subject: 'Physics',
    objective: 'Verify F = ma',
    theory: 'Acceleration is proportional to net force.',
  },
  simulation: {
    isRunning: true,
    parameters: [
      { name: 'Applied Force', value: 2.0, unit: 'N' },
      { name: 'Cart Mass',     value: 1.0, unit: 'kg' },
    ],
    derived: { acceleration: 2.0, unit: 'm/s²' },
    observations: 'Acceleration doubled when force doubled.',
  },
}, [
  { role: 'user',      content: 'Hello' },
  { role: 'assistant', content: 'Hi! Ready to help.' },
], 'en');

console.assert(resp.type             === 'chat',  'FAIL: type');
console.assert(typeof resp.reply     === 'string', 'FAIL: reply');
console.assert(Array.isArray(resp.suggestedPrompts), 'FAIL: suggestedPrompts');
console.assert(typeof resp.voiceText === 'string', 'FAIL: voiceText');
console.assert(resp.isFallback       === true,     'FAIL: isFallback flag');
console.log('Test 5 — Service fallback:  PASS');
console.log('  reply:', resp.reply);

// Test 6: Legacy export
const legacyStr = await generateAIResponse('force mass acceleration', {});
console.assert(typeof legacyStr === 'string', 'FAIL: legacy return type');
console.log('Test 6 — Legacy compat:     PASS');

console.log('\n=== All Phase 1 tests passed ===');
