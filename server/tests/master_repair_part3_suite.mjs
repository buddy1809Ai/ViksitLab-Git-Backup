import 'dotenv/config';
import {
  generateChatResponse,
  generateHintResponse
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

console.log('════════════════════════════════════════════════════════════════');
console.log('VIKSITLAB MASTER REPAIR PART 3: MULTILINGUAL & VOICE SUITE');
console.log('════════════════════════════════════════════════════════════════\n');

// ─────────────────────────────────────────────────────────────────────────────
// TEST 1: Language Lock Verification (English, Hindi, Marathi, Hinglish)
// ─────────────────────────────────────────────────────────────────────────────
console.log('TEST 1: Multilingual Language Lock and VoiceText Generation');

const ohmContext = {
  experiment: {
    id: 'ohm',
    title: "Ohm's Law Circuit",
    subject: 'Physics',
    formula: 'V = IR',
    objective: 'To verify the linear relationship between voltage and current across a constant resistance.',
    theory: 'Ohm\'s law states that current is directly proportional to potential difference across a conductor.'
  },
  simulation: {
    isRunning: true,
    parameters: [
      { name: 'Voltage', value: 12.0, unit: 'V' },
      { name: 'Resistance', value: 4.0, unit: 'Ω' }
    ],
    derived: { current: 3.0, unit: 'A' }
  }
};

// 1A. English
const enRes = await generateChatResponse('What happens if voltage increases?', ohmContext, [], 'en');
assert(enRes.reply.length > 10, 'English response generated');
assert(Boolean(enRes.voiceText), 'English voiceText generated');
assert(!/[अ-ह]/.test(enRes.reply), 'English text contains no Devanagari script');

// 1B. Hindi
const hiRes = await generateChatResponse('यदि वोल्टेज बढ़ाया जाए तो क्या होगा?', ohmContext, [], 'hi');
assert(/[अ-ह]/.test(hiRes.reply), 'Hindi response contains authentic Devanagari Hindi text');
assert(/[अ-ह]/.test(hiRes.voiceText), 'Hindi voiceText is formatted in Devanagari');

// 1C. Marathi
const mrRes = await generateChatResponse('व्होल्टेज वाढवल्यास काय होईल?', ohmContext, [], 'mr');
assert(/[अ-ह]/.test(mrRes.reply), 'Marathi response contains authentic Marathi text');
assert(/[अ-ह]/.test(mrRes.voiceText), 'Marathi voiceText is formatted in Marathi');

// 1D. Hinglish
const hinglishRes = await generateChatResponse('Agar voltage double kar de toh current ka kya hoga?', ohmContext, [], 'hinglish');
assert(
  hinglishRes.reply.toLowerCase().includes('voltage') || hinglishRes.reply.toLowerCase().includes('current') || hinglishRes.reply.toLowerCase().includes('badh') || hinglishRes.reply.toLowerCase().includes('hoga'),
  'Hinglish response is in conversational Roman Hindi'
);
assert(!/[अ-ह]/.test(hinglishRes.reply), 'Hinglish response uses Roman script (not Devanagari)');
assert(
  !hinglishRes.reply.toLowerCase().startsWith('when the voltage is doubled'),
  'Hinglish is NOT transformed into formal English'
);

// ─────────────────────────────────────────────────────────────────────────────
// TEST 2: Voice Context Grounding across Experiment Domains
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 2: Voice Context Grounding Across Laboratory Domains');

const voiceCases = [
  {
    expId: 'newton',
    title: "Newton's Second Law",
    formula: 'F = ma',
    params: [{ name: 'Applied Force', value: 10, unit: 'N' }, { name: 'Cart Mass', value: 2, unit: 'kg' }],
    derived: { acceleration: 5, unit: 'm/s²' },
    query: 'What is the acceleration with 10 N and 2 kg?',
    expectedWord: '5',
    forbiddenWord: 'voltage'
  },
  {
    expId: 'titration',
    title: 'Acid-Base Titration',
    formula: 'M1 * V1 = M2 * V2',
    params: [{ name: 'NaOH Volume Added', value: 25, unit: 'mL' }, { name: 'HCl Molarity', value: 0.1, unit: 'M' }],
    derived: { ph: 7, indicatorColor: 'Pink', unit: 'pH' },
    query: 'How do I know the titration is neutralised?',
    expectedWord: 'neutral',
    forbiddenWord: 'cart mass'
  },
  {
    expId: 'mitosis',
    title: 'Cell Mitosis 3D',
    formula: 'Mitosis Stages (P-M-A-T)',
    params: [{ name: 'Mitosis Stage', value: 2, unit: 'Phase' }],
    derived: { activeStage: 'Metaphase', unit: 'Phase' },
    query: 'What happens during metaphase?',
    expectedWord: 'chromosome',
    forbiddenWord: 'newton'
  }
];

for (const vc of voiceCases) {
  const ctx = {
    experiment: { id: vc.expId, title: vc.title, formula: vc.formula },
    simulation: { parameters: vc.params, derived: vc.derived }
  };

  const res = await generateChatResponse(vc.query, ctx, [], 'en');
  const lower = res.reply.toLowerCase() + ' ' + res.voiceText.toLowerCase();

  assert(
    lower.includes(vc.expectedWord.toLowerCase()),
    `Voice response for [${vc.expId}] contains domain-specific knowledge ("${vc.expectedWord}")`
  );
  assert(
    !lower.includes(vc.forbiddenWord.toLowerCase()),
    `Voice response for [${vc.expId}] has ZERO contamination from other labs (no "${vc.forbiddenWord}")`
  );
}

console.log('\n================================================================');
console.log(`MASTER REPAIR PART 3 RESULTS: ${passed} PASSED / ${passed + failed} TOTAL (${failed} FAILED)`);
console.log('================================================================\n');

if (failed > 0) process.exit(1);
else process.exit(0);
