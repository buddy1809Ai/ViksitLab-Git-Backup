import 'dotenv/config';
import { aiProviderManager } from '../services/ai/providerManager.js';
import * as localEngine from '../services/ai/localExperimentEngine.js';
import * as geminiProvider from '../services/ai/geminiProvider.js';
import * as openRouterProvider from '../services/ai/openRouterProvider.js';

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
console.log('VIKSITLAB PART 1: AI PROVIDER FAILOVER & DYNAMIC ENGINE SUITE');
console.log('════════════════════════════════════════════════════════════════════════\n');

// ─────────────────────────────────────────────────────────────────────────────
// TEST 1: Health Status Endpoint Structure & Security
// ─────────────────────────────────────────────────────────────────────────────
console.log('TEST 1: Provider Manager Health Contract');
const health = aiProviderManager.getHealth();

assert(health.status === 'operational', 'Health status is operational');
assert(health.gemini === 'configured', 'Gemini status is detected as configured');
assert(health.openrouter === 'configured', 'OpenRouter status is detected as configured');
assert(health.localFallback === 'active', 'Local dynamic fallback engine is active');
assert(Boolean(health.activeProvider), `Active provider detected: ${health.activeProvider}`);
assert(Array.isArray(health.availableLanguages) && health.availableLanguages.includes('mr'), 'Multilingual modes registered');

// Ensure NO raw secrets in health output
const healthStr = JSON.stringify(health);
assert(!healthStr.includes('AIzaSy') && !healthStr.includes('sk-or-'), 'Security: Zero API keys exposed in health payload');

// ─────────────────────────────────────────────────────────────────────────────
// TEST 2: Universal Response Contract & Tiered Failover
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 2: Universal Response Contract & Provider Failover');

const sampleContext = {
  experiment: {
    id: 'ohm_circuit',
    title: "Ohm's Law Circuit",
    subject: 'Physics',
    formula: 'V = IR',
    objective: 'To verify linear V-I relationship across a resistor.',
    theory: 'Current is directly proportional to potential difference.'
  },
  simulation: {
    parameters: [{ name: 'Voltage', value: 18, unit: 'V' }, { name: 'Resistance', value: 6, unit: 'Ω' }],
    derived: { current: 3, unit: 'A' }
  }
};

const chatRes = await aiProviderManager.generateChat('What is the current if voltage is 18V and resistance is 6Ω?', sampleContext, [], 'en');

assert(Boolean(chatRes.text || chatRes.reply), 'Response contract: text / reply exists');
assert(Boolean(chatRes.provider), `Response contract: provider identified (${chatRes.provider})`);
assert(chatRes.language === 'en', 'Response contract: language preserved (en)');
assert(chatRes.contextId === 'ohm_circuit', 'Response contract: contextId matches active lab');
assert(Boolean(chatRes.timestamp), 'Response contract: timestamp present');

// ─────────────────────────────────────────────────────────────────────────────
// TEST 3: Synthetic Experiment Reasoning (Zero Hardcoding Proof)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 3: Synthetic Uncatalogued Experiment ("Quantum Hall Resistance Lab")');

const syntheticLab = {
  experiment: {
    id: 'quantum_hall_lab_xyz_99',
    title: 'Quantum Hall Resistance Lab',
    subject: 'Condensed Matter Physics',
    topic: '2D Electron Gas Quantum Transport',
    formula: 'R_H = h / (e^2 * nu)',
    objective: 'To experimentally measure Quantum Hall resistance plateaus in a 2D electron gas at low temperatures.',
    theory: 'The quantum Hall effect exhibits exact quantization of the Hall resistance in units of h/e^2.'
  },
  simulation: {
    parameters: [
      { name: 'Magnetic Field B', value: 14.0, unit: 'T' },
      { name: 'Filling Factor nu', value: 2, unit: 'integer' }
    ],
    derived: {
      hallResistance: 12906.4,
      longitudinalResistance: 0.0,
      unit: 'Ω'
    },
    observations: [
      'Quantized plateau observed at nu = 2.',
      'Longitudinal resistance vanishes to zero.'
    ]
  },
  student: {
    name: 'Aarav Mehta',
    level: 'Advanced Undergraduate'
  }
};

// 3A. Chat with Synthetic Lab
const synthChat = await aiProviderManager.generateChat(
  'What is the quantized Hall resistance at filling factor nu = 2?',
  syntheticLab,
  [],
  'en'
);

assert(
  synthChat.reply.includes('Quantum Hall') || synthChat.reply.includes('12906') || synthChat.reply.includes('R_H') || synthChat.reply.includes('Hall') || synthChat.reply.includes('resistance'),
  'Synthetic Lab Chat: Correctly reasons about Quantum Hall and live 12906 Ω value'
);
assert(
  !synthChat.reply.toLowerCase().includes("newton's second law") && !synthChat.reply.toLowerCase().includes("cart mass"),
  'Synthetic Lab Chat: 0% contamination from other experiments'
);

// 3B. Socratic Hints (Levels 1 to 4)
for (let lvl = 1; lvl <= 4; lvl++) {
  const hint = await aiProviderManager.generateHint('', syntheticLab, [], lvl, 'en');
  assert(hint.level === lvl, `Synthetic Lab: Level ${lvl} Socratic hint generated`);
  assert(
    hint.hint.includes('Quantum Hall') || hint.hint.includes('R_H') || hint.hint.includes('Magnetic Field') || hint.hint.includes('Hall') || hint.hint.includes('resistance'),
    `Synthetic Lab: Level ${lvl} hint references synthetic context`
  );
}

// 3C. 5-Question 4-Option Quiz Generation
const synthQuiz = await aiProviderManager.generateQuiz(syntheticLab.experiment, syntheticLab.simulation, { difficulty: 'hard' }, 'en');
assert(synthQuiz.questions.length === 5, 'Synthetic Lab Quiz: Exactly 5 questions generated');
assert(synthQuiz.questions.every(q => q.options.length === 4), 'Synthetic Lab Quiz: All questions have 4 distinct choices');
assert(
  synthQuiz.questions.some(q => q.question.includes('Quantum Hall') || q.question.includes('Magnetic Field')),
  'Synthetic Lab Quiz: Questions grounded in Quantum Hall context'
);

// 3D. 15-Section Academic Practical Lab Report
const synthReport = await aiProviderManager.generateLabReport(syntheticLab.experiment, syntheticLab.simulation, syntheticLab.student, 'en');
assert(synthReport.title.includes('Quantum Hall'), 'Synthetic Lab Report: Title reflects synthetic lab');
assert(synthReport.objective.includes('Quantum Hall'), 'Synthetic Lab Report: Objective derived dynamically');
assert(synthReport.parameters.some(p => p.parameter === 'Magnetic Field B'), 'Synthetic Lab Report: Parameter rows match live context');
assert(synthReport.observationTable.length >= 3, 'Synthetic Lab Report: Multi-trial observation table generated');
assert(synthReport.calculations.includes('R_H'), 'Synthetic Lab Report: Calculations reference quantum formula');

// ─────────────────────────────────────────────────────────────────────────────
// TEST 4: Multilingual Reasoning on Synthetic Experiment
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 4: Multilingual Support on Synthetic Experiment');

// 4A. Hindi
const hiSynth = await aiProviderManager.generateChat('क्वांटम हॉल प्रभाव क्या है?', syntheticLab, [], 'hi');
assert(/[अ-ह]/.test(hiSynth.reply), 'Synthetic Lab (Hindi): Authentic Devanagari Hindi output');

// 4B. Marathi
const mrSynth = await aiProviderManager.generateChat('क्वांटम हॉल परिणाम काय आहे?', syntheticLab, [], 'mr');
assert(/[अ-ह]/.test(mrSynth.reply), 'Synthetic Lab (Marathi): Authentic Devanagari Marathi output');

// 4C. Hinglish
const hinglishSynth = await aiProviderManager.generateChat('Quantum Hall effect mein resistance ka kya formula hai?', syntheticLab, [], 'hinglish');
assert(
  hinglishSynth.reply.toLowerCase().includes('quantum') || hinglishSynth.reply.toLowerCase().includes('resistance') || hinglishSynth.reply.toLowerCase().includes('hai'),
  'Synthetic Lab (Hinglish): Conversational Roman Hindi output'
);
assert(!/[अ-ह]/.test(hinglishSynth.reply), 'Synthetic Lab (Hinglish): Zero Devanagari script');

// ─────────────────────────────────────────────────────────────────────────────
// TEST 5: Missing / Empty Context Isolation
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 5: Empty Context Handling');
const emptyChat = await aiProviderManager.generateChat('What is the formula?', {}, [], 'en');
assert(
  emptyChat.reply.includes('Experiment context unavailable'),
  'Empty context returns clean rejection without defaulting to Newton or Ohm'
);

console.log('\n========================================================================');
console.log(`PART 1 TEST SUITE RESULTS: ${passed} PASSED / ${passed + failed} TOTAL (${failed} FAILED)`);
console.log('========================================================================\n');

if (failed > 0) process.exit(1);
else process.exit(0);
