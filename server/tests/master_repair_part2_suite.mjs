import 'dotenv/config';
import {
  generateQuizResponse,
  generateLabReportResponse,
  evaluateQuizAnswerResponse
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
console.log('VIKSITLAB MASTER REPAIR PART 2: ASSESSMENT & LAB REPORT SUITE');
console.log('════════════════════════════════════════════════════════════════\n');

const testExperiments = [
  {
    id: 'newton',
    title: "Newton's Second Law Interactive Lab",
    subject: 'Physics',
    formula: 'F = ma',
    params: [{ name: 'Applied Force', value: 12.0, unit: 'N' }, { name: 'Cart Mass', value: 3.0, unit: 'kg' }],
    derived: { acceleration: 4.0, unit: 'm/s²' },
    keywords: ['Newton', 'F = ma', 'Force', 'acceleration'],
    forbidden: ['Ohm', 'V = IR', 'titration', 'mitosis', 'photosynthesis']
  },
  {
    id: 'ohm',
    title: "Ohm's Law Circuit Interactive Lab",
    subject: 'Physics',
    formula: 'V = IR',
    params: [{ name: 'Voltage (V)', value: 18.0, unit: 'V' }, { name: 'Resistance (R)', value: 3.0, unit: 'Ω' }],
    derived: { current: 6.0, unit: 'A' },
    keywords: ['Ohm', 'V = IR', 'Voltage', 'Resistance', 'current'],
    forbidden: ['Newton', 'F = ma', 'Cart Mass', 'titration', 'mitosis', 'photosynthesis']
  },
  {
    id: 'mitosis',
    title: 'Cell Mitosis 3D Stage Lab',
    subject: 'Biology',
    formula: 'Mitosis Stages (P-M-A-T)',
    params: [{ name: 'Mitosis Stage', value: 2, unit: 'Phase' }, { name: 'Microscope Lens', value: 100, unit: 'x' }],
    derived: { activeStage: 'Metaphase', unit: 'Phase' },
    keywords: ['Mitosis', 'cell', 'Metaphase', 'chromosome'],
    forbidden: ['Newton', 'F = ma', 'Voltage', 'V = IR', 'titration', 'photosynthesis']
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis Rate & Limiting Factors Lab',
    subject: 'Biology',
    formula: '6CO2 + 6H2O + Light -> C6H12O6 + 6O2',
    params: [{ name: 'Light Intensity', value: 75, unit: '%' }, { name: 'CO2 Concentration', value: 500, unit: 'ppm' }],
    derived: { oxygenBubbleRate: 55.0, unit: 'bubbles/min' },
    keywords: ['Photosynthesis', 'light', 'CO2', 'oxygen'],
    forbidden: ['Newton', 'F = ma', 'Voltage', 'V = IR', 'titration', 'mitosis']
  },
  {
    id: 'titration',
    title: 'Acid-Base Titration Lab',
    subject: 'Chemistry',
    formula: 'M1 * V1 = M2 * V2',
    params: [{ name: 'NaOH Volume Added', value: 20.0, unit: 'mL' }, { name: 'HCl Molarity', value: 0.1, unit: 'M' }],
    derived: { ph: 7.0, indicatorColor: 'Pink', unit: 'pH' },
    keywords: ['Titration', 'NaOH', 'HCl', 'M1 * V1', 'neutralisation'],
    forbidden: ['Newton', 'F = ma', 'Voltage', 'V = IR', 'mitosis', 'photosynthesis']
  },
  {
    id: 'planetary_orbit_kepler',
    title: 'Planetary Orbit Dynamics Lab',
    subject: 'Astrophysics',
    formula: 'T² = (4π²/GM)r³',
    params: [{ name: 'Orbital Radius r', value: 1.496e11, unit: 'm' }, { name: 'Central Mass M', value: 1.989e30, unit: 'kg' }],
    derived: { orbitalPeriodYears: 1.0, unit: 'years' },
    keywords: ['Planetary Orbit Dynamics', 'T²', 'orbital', 'Kepler'],
    forbidden: ['Newton\'s Second Law', 'Cart Mass', 'Applied Force', 'titration', 'mitosis', 'photosynthesis', 'Ohm']
  }
];

for (const exp of testExperiments) {
  console.log(`\nTESTING EXPERIMENT ASSESSMENT & REPORT: [${exp.id}]`);

  const context = {
    experiment: {
      id: exp.id,
      title: exp.title,
      subject: exp.subject,
      formula: exp.formula,
      objective: `To experimentally determine quantitative principles in ${exp.title}.`,
      theory: `Theory of ${exp.title} establishes governing laws.`
    },
    simulation: {
      isRunning: true,
      parameters: exp.params,
      derived: exp.derived,
      observations: [`Steady state verified in ${exp.title}.`]
    },
    student: {
      name: 'Priya Sharma',
      level: 'intermediate'
    }
  };

  // 1. Assessment Generation & Structure Validation
  const quiz = await generateQuizResponse(context.experiment, context.simulation, { difficulty: 'medium', count: 5, questionCount: 5 }, 'en');
  assert(quiz.questions.length === 5, `[${exp.id}] Generated exactly 5 assessment questions`);

  const allHave4Options = quiz.questions.every(q => Array.isArray(q.options) && q.options.length === 4);
  assert(allHave4Options, `[${exp.id}] Every question has exactly 4 options (A, B, C, D)`);

  const hasExplanations = quiz.questions.every(q => Boolean(q.explanation) && Boolean(q.concept));
  assert(hasExplanations, `[${exp.id}] Every question contains a pedagogical explanation and concept tag`);

  // 2. Formal Academic Lab Report Generation
  const report = await generateLabReportResponse(context.experiment, context.simulation, context.student, 'en');

  // Verify all 15 Sections
  const requiredSections = [
    'objective', 'theory', 'formula', 'variables', 'setup',
    'procedure', 'observations', 'observationTable', 'parameters',
    'calculations', 'results', 'analysis', 'errors', 'conclusion',
    'learningSummary', 'aiLearningAnalysis'
  ];

  const missingSections = requiredSections.filter(s => report[s] === undefined || report[s] === null);
  assert(missingSections.length === 0, `[${exp.id}] Report contains all 15 formal sections (Missing: [${missingSections.join(', ')}])`);

  // Verify Observation Table
  assert(Array.isArray(report.observationTable) && report.observationTable.length > 0, `[${exp.id}] Report contains structured observation table`);

  // Verify Calculations
  const hasFormulaCalc = report.calculations.some(c => c.includes(exp.formula) || c.includes('Governing Model Equation'));
  assert(hasFormulaCalc, `[${exp.id}] Report calculations reference governing equation: ${exp.formula}`);

  // Verify Cross-Domain Isolation
  const reportContent = JSON.stringify(report).toLowerCase();
  const leaked = exp.forbidden.filter(f => reportContent.includes(f.toLowerCase()));
  assert(leaked.length === 0, `[${exp.id}] Zero cross-experiment contamination in report (Leaked: [${leaked.join(', ')}])`);
}

console.log('\n================================================================');
console.log(`MASTER REPAIR PART 2 RESULTS: ${passed} PASSED / ${passed + failed} TOTAL (${failed} FAILED)`);
console.log('================================================================\n');

if (failed > 0) process.exit(1);
else process.exit(0);
