import 'dotenv/config';
import {
  normalizeExperimentContext,
  generateChatResponse,
  generateHintResponse,
  generateQuizResponse,
  evaluateQuizAnswerResponse,
  generatePerformanceAnalysisResponse,
  generateLabReportResponse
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
console.log('VIKSITLAB MASTER REPAIR PART 1: CORE ARCHITECTURE & ROUTING');
console.log('════════════════════════════════════════════════════════════════\n');

// ─────────────────────────────────────────────────────────────────────────────
// 1. Full Isolation Sequence: Newton -> Ohm -> Mitosis -> Photosynthesis -> Titration -> Newton
// ─────────────────────────────────────────────────────────────────────────────
console.log('TEST 1: Sequential Cross-Experiment Transition Isolation');

const sequence = [
  {
    id: 'newton',
    title: "Newton's Second Law Interactive Lab",
    subject: 'Physics',
    formula: 'F = ma',
    params: [{ name: 'Applied Force', value: 6.0, unit: 'N' }, { name: 'Cart Mass', value: 2.0, unit: 'kg' }],
    derived: { acceleration: 3.0, unit: 'm/s²' },
    keywords: ['Newton', 'F = ma', 'Force', 'acceleration'],
    forbidden: ['Ohm', 'V = IR', 'mitosis', 'photosynthesis', 'titration']
  },
  {
    id: 'ohm',
    title: "Ohm's Law Circuit Interactive Lab",
    subject: 'Physics',
    formula: 'V = IR',
    params: [{ name: 'Voltage (V)', value: 24.0, unit: 'V' }, { name: 'Resistance (R)', value: 6.0, unit: 'Ω' }],
    derived: { current: 4.0, unit: 'A' },
    keywords: ['Ohm', 'V = IR', 'Voltage', 'Resistance', 'current'],
    forbidden: ['Newton', 'F = ma', 'Cart Mass', 'mitosis', 'photosynthesis', 'titration']
  },
  {
    id: 'mitosis',
    title: 'Cell Mitosis 3D Stage Lab',
    subject: 'Biology',
    formula: 'Mitosis Stages (P-M-A-T)',
    params: [{ name: 'Mitosis Stage', value: 3, unit: 'Phase' }, { name: 'Microscope Lens', value: 400, unit: 'x' }],
    derived: { activeStage: 'Anaphase', unit: 'Phase' },
    keywords: ['Mitosis', 'cell', 'Anaphase', 'chromosome'],
    forbidden: ['Newton', 'F = ma', 'Voltage', 'V = IR', 'photosynthesis', 'titration']
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis Rate & Limiting Factors Lab',
    subject: 'Biology',
    formula: '6CO2 + 6H2O + Light -> C6H12O6 + 6O2',
    params: [{ name: 'Light Intensity', value: 90, unit: '%' }, { name: 'CO2 Concentration', value: 600, unit: 'ppm' }],
    derived: { oxygenBubbleRate: 66.0, unit: 'bubbles/min' },
    keywords: ['Photosynthesis', 'light', 'CO2', 'oxygen'],
    forbidden: ['Newton', 'F = ma', 'Voltage', 'V = IR', 'mitosis', 'titration']
  },
  {
    id: 'titration',
    title: 'Acid-Base Titration Lab',
    subject: 'Chemistry',
    formula: 'M1 * V1 = M2 * V2',
    params: [{ name: 'NaOH Volume Added', value: 25.0, unit: 'mL' }, { name: 'HCl Molarity', value: 0.1, unit: 'M' }],
    derived: { ph: 7.0, indicatorColor: 'Pink', unit: 'pH' },
    keywords: ['Titration', 'NaOH', 'HCl', 'M1 * V1', 'neutralisation'],
    forbidden: ['Newton', 'F = ma', 'Voltage', 'V = IR', 'mitosis', 'photosynthesis']
  },
  {
    id: 'newton',
    title: "Newton's Second Law Interactive Lab",
    subject: 'Physics',
    formula: 'F = ma',
    params: [{ name: 'Applied Force', value: 8.0, unit: 'N' }, { name: 'Cart Mass', value: 4.0, unit: 'kg' }],
    derived: { acceleration: 2.0, unit: 'm/s²' },
    keywords: ['Newton', 'F = ma', 'Force', 'acceleration'],
    forbidden: ['Ohm', 'V = IR', 'mitosis', 'photosynthesis', 'titration']
  }
];

let previousHistory = [];

for (const exp of sequence) {
  const context = {
    experiment: {
      id: exp.id,
      title: exp.title,
      subject: exp.subject,
      formula: exp.formula,
      objective: `To experimentally measure dynamic principles of ${exp.title}.`,
      theory: `Theory of ${exp.title} establishes governing mathematical and physical laws.`
    },
    simulation: {
      isRunning: true,
      parameters: exp.params,
      derived: exp.derived,
      observations: [`Live observation recorded in ${exp.title}`]
    }
  };

  const chat = await generateChatResponse('What is the formula and purpose of this lab?', context, previousHistory, 'en');

  // Verify presence of correct domain concepts
  const hasExpected = exp.keywords.some(k => chat.reply.toLowerCase().includes(k.toLowerCase()));
  assert(hasExpected, `Chat response for [${exp.id}] contains domain concepts (${exp.keywords.join(', ')})`);

  // Verify ABSENCE of forbidden cross-domain concepts
  const leaked = exp.forbidden.filter(f => chat.reply.toLowerCase().includes(f.toLowerCase()));
  assert(leaked.length === 0, `Zero cross-experiment contamination in [${exp.id}] (Leaked: [${leaked.join(', ')}])`);

  // Quiz verification
  const quiz = await generateQuizResponse(context.experiment, context.simulation, { difficulty: 'medium', questionCount: 5 }, 'en');
  assert(quiz.questions.length === 5, `Generated 5-question assessment for [${exp.id}]`);
  assert(
    quiz.questions.some(q => q.question.includes(exp.formula) || q.question.includes(exp.title)),
    `Quiz questions for [${exp.id}] are grounded in its active formula`
  );

  // Update history for next iteration to test history isolation
  previousHistory = [
    { role: 'user', content: `What is the formula for ${exp.title}?` },
    { role: 'assistant', content: chat.reply }
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Live Parameter Sensitivity
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 2: Dynamic Live Parameter Reactivity');
{
  const ohmStep1 = {
    experiment: { id: 'ohm', title: "Ohm's Law Circuit", formula: 'V = IR' },
    simulation: { parameters: [{ name: 'Voltage', value: 10, unit: 'V' }, { name: 'Resistance', value: 5, unit: 'Ω' }], derived: { current: 2, unit: 'A' } }
  };
  const ohmStep2 = {
    experiment: { id: 'ohm', title: "Ohm's Law Circuit", formula: 'V = IR' },
    simulation: { parameters: [{ name: 'Voltage', value: 30, unit: 'V' }, { name: 'Resistance', value: 5, unit: 'Ω' }], derived: { current: 6, unit: 'A' } }
  };

  const res1 = await generateChatResponse('What is the current with these settings?', ohmStep1, [], 'en');
  const res2 = await generateChatResponse('What is the current with these settings?', ohmStep2, [], 'en');

  assert(res1.reply.includes('10 V') && res1.reply.includes('2 A'), 'Step 1: AI reflected V=10V / I=2A');
  assert(res2.reply.includes('30 V') && res2.reply.includes('6 A'), 'Step 2: AI reflected updated V=30V / I=6A');
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Missing Context Contract (Zero Silent Newton Fallback)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 3: Missing Context Rejection Contract');
{
  const emptyContext = {};
  const res = await generateChatResponse('What is the formula?', emptyContext, [], 'en');

  assert(
    res.reply.includes('Experiment context unavailable') && !res.reply.includes("Newton's Second Law"),
    'Missing context returns clear "unavailable" notice and NEVER defaults to Newton'
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Synthetic Future Experiment Proof
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 4: Synthetic Uncatalogued Experiment Proof (Planetary Orbit Dynamics)');
{
  const syntheticExp = {
    id: 'planetary_orbit_kepler',
    title: 'Planetary Orbit Dynamics Lab',
    subject: 'Astrophysics',
    difficulty: 'Advanced',
    objective: 'To verify Kepler\'s Third Law relating orbital period to orbital semi-major axis radius.',
    theory: 'The square of the orbital period of a planet is directly proportional to the cube of the semi-major axis of its orbit.',
    formula: 'T² = (4π²/GM)r³'
  };

  const syntheticSim = {
    isRunning: true,
    parameters: [
      { name: 'Orbital Radius r', value: 1.496e11, unit: 'm' },
      { name: 'Central Mass M', value: 1.989e30, unit: 'kg' }
    ],
    derived: { orbitalPeriodYears: 1.0, unit: 'years' },
    observations: ['Stable elliptical orbit simulated around central solar mass.']
  };

  const chat = await generateChatResponse('What relationship does this experiment demonstrate?', { experiment: syntheticExp, simulation: syntheticSim }, [], 'en');
  assert(
    chat.reply.includes('Planetary Orbit Dynamics') && (chat.reply.includes('T²') || chat.reply.includes('orbital') || chat.reply.includes('Kepler')),
    'AI accurately reasoned about synthetic Planetary Orbit experiment'
  );
  assert(
    !chat.reply.includes("Newton's Second Law") && !chat.reply.includes('Cart Mass') && !chat.reply.includes('Applied Force'),
    'Synthetic experiment has ZERO Newton Second Law contamination'
  );
}

console.log('\n================================================================');
console.log(`MASTER REPAIR PART 1 RESULTS: ${passed} PASSED / ${passed + failed} TOTAL (${failed} FAILED)`);
console.log('================================================================\n');

if (failed > 0) process.exit(1);
else process.exit(0);
