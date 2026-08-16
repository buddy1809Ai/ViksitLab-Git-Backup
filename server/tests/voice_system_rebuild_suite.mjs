import 'dotenv/config';
import {
  generateChatResponse
} from '../services/aiService.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passed++;
  } else {
    console.error(`  [FAIL] ${message}`);
    failed++;
  }
}

console.log('════════════════════════════════════════════════════════════════════════');
console.log('VIKSITLAB VOICE SYSTEM REBUILD ACCEPTANCE SUITE (NO GOOGLE CLOUD BILLING)');
console.log('════════════════════════════════════════════════════════════════════════\n');

// ─────────────────────────────────────────────────────────────────────────────
// PART 1: 4 Language Tests (English, Hindi, Marathi, Hinglish)
// ─────────────────────────────────────────────────────────────────────────────
console.log('TEST 1: 4-Language Voice Flow (Query -> Contextual Reasoning -> Native VoiceText)');

const ohmExp = {
  id: 'ohm',
  title: "Ohm's Law Circuit",
  subject: 'Physics',
  formula: 'V = IR',
  objective: 'To experimentally measure the relationship between Voltage and Current.',
  theory: 'Ohm\'s law establishes that current through a conductor is proportional to potential difference.'
};
const ohmSim = {
  parameters: [{ name: 'Voltage', value: 12, unit: 'V' }, { name: 'Resistance', value: 4, unit: 'Ω' }],
  derived: { current: 3, unit: 'A' }
};

// 1. English
const enRes = await generateChatResponse('What happens if resistance doubles?', { experiment: ohmExp, simulation: ohmSim }, [], 'en');
assert(enRes.reply.length > 10, 'TEST 1 (English): English response generated');
assert(Boolean(enRes.voiceText), 'TEST 1 (English): English voiceText generated');
assert(!/[अ-ह]/.test(enRes.reply), 'TEST 1 (English): Zero Devanagari in English output');

// 2. Hindi
const hiRes = await generateChatResponse('अगर द्रव्यमान दोगुना कर दें तो त्वरण पर क्या असर होगा?', { experiment: { id: 'newton', title: "Newton's Second Law", formula: 'F = ma', theory: 'F = ma governs dynamic acceleration.' }, simulation: { parameters: [{ name: 'Mass', value: 4, unit: 'kg' }, { name: 'Force', value: 8, unit: 'N' }], derived: { acceleration: 2, unit: 'm/s²' } } }, [], 'hi');
assert(/[अ-ह]/.test(hiRes.reply), 'TEST 2 (Hindi): Devanagari Hindi text generated');
assert(/[अ-ह]/.test(hiRes.voiceText), 'TEST 2 (Hindi): Devanagari Hindi voiceText generated');

// 3. Marathi
const mrRes = await generateChatResponse('बल दुप्पट केल्यावर त्वरणाचे काय होते?', { experiment: { id: 'newton', title: "Newton's Second Law", formula: 'F = ma', theory: 'Theory establishes direct relationship between force and acceleration.' }, simulation: { parameters: [{ name: 'Mass', value: 2, unit: 'kg' }, { name: 'Force', value: 10, unit: 'N' }], derived: { acceleration: 5, unit: 'm/s²' } } }, [], 'mr');
assert(/[अ-ह]/.test(mrRes.reply), 'TEST 3 (Marathi): Devanagari Marathi text generated');
assert(/[अ-ह]/.test(mrRes.voiceText), 'TEST 3 (Marathi): Devanagari Marathi voiceText generated');

// 4. Hinglish
const hinglishRes = await generateChatResponse('agar force double kare toh acceleration kya hoga?', { experiment: { id: 'newton', title: "Newton's Second Law", formula: 'F = ma', theory: 'Newtonian dynamics establishes linear proportionality.' }, simulation: { parameters: [{ name: 'Mass', value: 2, unit: 'kg' }, { name: 'Force', value: 10, unit: 'N' }], derived: { acceleration: 5, unit: 'm/s²' } } }, [], 'hinglish');
assert(
  hinglishRes.reply.toLowerCase().includes('force') || hinglishRes.reply.toLowerCase().includes('acceleration') || hinglishRes.reply.toLowerCase().includes('hoga'),
  'TEST 4 (Hinglish): Conversational Roman Hinglish response generated'
);
assert(!/[अ-ह]/.test(hinglishRes.reply), 'TEST 4 (Hinglish): Uses Roman script (not Devanagari)');
assert(!hinglishRes.reply.toLowerCase().startsWith('when the force is doubled'), 'TEST 4 (Hinglish): NOT translated into formal English');

// ─────────────────────────────────────────────────────────────────────────────
// PART 2: Cross-Experiment Voice Grounding (All 5 Domain Experiments)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 2: Cross-Experiment Voice Grounding (5 Registered Experiments)');

const experiments = [
  {
    id: 'newton',
    title: "Newton's Second Law",
    formula: 'F = ma',
    params: [{ name: 'Applied Force', value: 10, unit: 'N' }, { name: 'Cart Mass', value: 2, unit: 'kg' }],
    derived: { acceleration: 5, unit: 'm/s²' },
    query: 'What is the acceleration with 10 N and 2 kg?',
    expectedWord: '5',
    forbiddenWord: 'voltage'
  },
  {
    id: 'ohm',
    title: "Ohm's Law Circuit",
    formula: 'V = IR',
    params: [{ name: 'Voltage', value: 20, unit: 'V' }, { name: 'Resistance', value: 5, unit: 'Ω' }],
    derived: { current: 4, unit: 'A' },
    query: 'resistance badhne par current ka kya hoga?',
    expectedWord: 'current',
    forbiddenWord: 'cart mass'
  },
  {
    id: 'mitosis',
    title: 'Cell Mitosis 3D',
    formula: 'Mitosis Stages (P-M-A-T)',
    params: [{ name: 'Mitosis Stage', value: 2, unit: 'Phase' }],
    derived: { activeStage: 'Metaphase', unit: 'Phase' },
    query: 'What happens during metaphase?',
    expectedWord: 'chromosome',
    forbiddenWord: 'newton'
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis Rate',
    formula: '6CO2 + 6H2O + Light -> C6H12O6 + 6O2',
    params: [{ name: 'Light Intensity', value: 80, unit: '%' }, { name: 'CO2 Concentration', value: 600, unit: 'ppm' }],
    derived: { oxygenBubbleRate: 60, unit: 'bubbles/min' },
    query: 'How does light intensity affect oxygen production?',
    expectedWord: 'photosynthesis',
    forbiddenWord: 'voltage'
  },
  {
    id: 'titration',
    title: 'Acid-Base Titration',
    formula: 'M1 * V1 = M2 * V2',
    params: [{ name: 'NaOH Volume Added', value: 25, unit: 'mL' }, { name: 'HCl Molarity', value: 0.1, unit: 'M' }],
    derived: { ph: 7, indicatorColor: 'Pink', unit: 'pH' },
    query: 'equivalence point pe kya hota hai?',
    expectedWord: 'neutral',
    forbiddenWord: 'cart mass'
  }
];

for (const exp of experiments) {
  const ctx = {
    experiment: { id: exp.id, title: exp.title, formula: exp.formula, theory: `Theoretical foundation of ${exp.title}.` },
    simulation: { parameters: exp.params, derived: exp.derived }
  };

  const res = await generateChatResponse(exp.query, ctx, [], 'en');
  const fullText = (res.reply + ' ' + res.voiceText).toLowerCase();

  assert(
    fullText.includes(exp.expectedWord.toLowerCase()),
    `[${exp.id}] Voice response contains domain-specific knowledge ("${exp.expectedWord}")`
  );
  assert(
    !fullText.includes(exp.forbiddenWord.toLowerCase()),
    `[${exp.id}] ZERO contamination from other experiments (no "${exp.forbiddenWord}")`
  );
}

console.log('\n========================================================================');
console.log(`VOICE SYSTEM REBUILD RESULTS: ${passed} PASSED / ${passed + failed} TOTAL (${failed} FAILED)`);
console.log('========================================================================\n');

if (failed > 0) process.exit(1);
else process.exit(0);
