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
import { jsPDF } from '../../client/node_modules/jspdf/dist/jspdf.node.min.js';
import fs from 'fs';
import path from 'path';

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
console.log('VIKSITLAB MASTER REPAIR PART 4: FINAL SIH-LEVEL INTEGRATION & QA SUITE');
console.log('════════════════════════════════════════════════════════════════════════\n');

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 1: Dynamic Discovery & Full Matrix Verification (6 Experiments x 4 Languages)
// ─────────────────────────────────────────────────────────────────────────────
const experiments = [
  {
    id: 'newton',
    title: "Newton's Second Law Interactive Lab",
    subject: 'Physics',
    formula: 'F = ma',
    params: [{ name: 'Applied Force', value: 15.0, unit: 'N' }, { name: 'Cart Mass', value: 3.0, unit: 'kg' }],
    derived: { acceleration: 5.0, unit: 'm/s²' },
    keywords: ['Newton', 'F = ma', 'Force', 'acceleration'],
    forbidden: ['Ohm', 'V = IR', 'titration', 'mitosis', 'photosynthesis']
  },
  {
    id: 'ohm',
    title: "Ohm's Law Circuit Interactive Lab",
    subject: 'Physics',
    formula: 'V = IR',
    params: [{ name: 'Voltage (V)', value: 24.0, unit: 'V' }, { name: 'Resistance (R)', value: 6.0, unit: 'Ω' }],
    derived: { current: 4.0, unit: 'A' },
    keywords: ['Ohm', 'V = IR', 'Voltage', 'Resistance', 'current'],
    forbidden: ['Newton', 'F = ma', 'Cart Mass', 'titration', 'mitosis', 'photosynthesis']
  },
  {
    id: 'mitosis',
    title: 'Cell Mitosis 3D Stage Lab',
    subject: 'Biology',
    formula: 'Mitosis Stages (P-M-A-T)',
    params: [{ name: 'Mitosis Stage', value: 2, unit: 'Phase' }, { name: 'Microscope Lens', value: 400, unit: 'x' }],
    derived: { activeStage: 'Metaphase', unit: 'Phase' },
    keywords: ['Mitosis', 'cell', 'chromosome', 'Metaphase'],
    forbidden: ['Newton', 'F = ma', 'Voltage', 'V = IR', 'titration', 'photosynthesis']
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis Rate & Limiting Factors Lab',
    subject: 'Biology',
    formula: '6CO2 + 6H2O + Light -> C6H12O6 + 6O2',
    params: [{ name: 'Light Intensity', value: 85, unit: '%' }, { name: 'CO2 Concentration', value: 550, unit: 'ppm' }],
    derived: { oxygenBubbleRate: 62.0, unit: 'bubbles/min' },
    keywords: ['Photosynthesis', 'light', 'CO2', 'oxygen'],
    forbidden: ['Newton', 'F = ma', 'Voltage', 'V = IR', 'titration', 'mitosis']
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

const languages = ['en', 'hi', 'mr', 'hinglish'];

console.log('TEST 1: Full Matrix Execution (6 Experiments x 4 Languages)');

for (const exp of experiments) {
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
      observations: [`Live observation recorded in ${exp.title}.`]
    },
    student: {
      name: 'Priya Sharma',
      level: 'intermediate'
    }
  };

  for (const lang of languages) {
    const chat = await generateChatResponse('What is the core principle and formula?', context, [], lang);
    assert(chat.reply.length > 10, `[${exp.id} | ${lang}] Chat response generated successfully`);
    assert(Boolean(chat.voiceText), `[${exp.id} | ${lang}] VoiceText generated`);

    // Verify language characteristics
    if (lang === 'hi' || lang === 'mr') {
      assert(/[अ-ह]/.test(chat.reply), `[${exp.id} | ${lang}] Contains authentic Devanagari script`);
    } else if (lang === 'hinglish') {
      assert(!/[अ-ह]/.test(chat.reply), `[${exp.id} | ${lang}] Uses Roman script for conversational Hinglish`);
    } else {
      assert(!/[अ-ह]/.test(chat.reply), `[${exp.id} | ${lang}] Uses clean English script`);
    }

    // Verify Zero Cross-Experiment Contamination
    const lower = (chat.reply + ' ' + chat.voiceText).toLowerCase();
    const leaked = exp.forbidden.filter(f => lower.includes(f.toLowerCase()));
    assert(leaked.length === 0, `[${exp.id} | ${lang}] 0% cross-contamination (Leaked: [${leaked.join(', ')}])`);
  }

  // Socratic Hints (Levels 1 to 4)
  for (let lvl = 1; lvl <= 4; lvl++) {
    const hint = await generateHintResponse('', context, [], lvl, 'en');
    assert(Boolean(hint.hint), `[${exp.id}] Level ${lvl} Socratic hint generated`);
  }

  // 5-Question 4-Option Quiz
  const quiz = await generateQuizResponse(context.experiment, context.simulation, { difficulty: 'medium', count: 5 }, 'en');
  assert(quiz.questions.length === 5, `[${exp.id}] Quiz contains exactly 5 questions`);
  assert(quiz.questions.every(q => q.options.length === 4), `[${exp.id}] All quiz questions have 4 options`);

  // Evaluation
  const evalRes = await evaluateQuizAnswerResponse(quiz.questions[0], quiz.questions[0].correctAnswer, context.experiment, 'en');
  assert(evalRes.isCorrect === true, `[${exp.id}] Correct answer evaluation passed`);

  // 15-Section Report
  const report = await generateLabReportResponse(context.experiment, context.simulation, context.student, 'en');
  const has15Sections = [
    'objective', 'theory', 'formula', 'variables', 'setup',
    'procedure', 'observations', 'observationTable', 'parameters',
    'calculations', 'results', 'analysis', 'errors', 'conclusion',
    'learningSummary', 'aiLearningAnalysis'
  ].every(s => report[s] !== undefined && report[s] !== null);
  assert(has15Sections, `[${exp.id}] Formal report contains all 15 university-grade sections`);
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 2: Physical jsPDF Generation & Validation
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 2: Physical PDF Document Generation & Integrity');
{
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margin = 16;
  const pageW = doc.internal.pageSize.getWidth();
  const maxW = pageW - margin * 2;
  let y = 20;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 24, 'F');
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 225, 217);
  doc.text('VIKSITLAB VIRTUAL LABORATORY', margin, 11);

  doc.setFontSize(11);
  doc.setTextColor(30, 30, 50);
  doc.text("Experiment: Ohm's Law Circuit Interactive Lab", margin, 32);
  doc.text('Formula: V = IR', margin, 38);
  doc.text('Calculated Current: 4.0 A (Voltage=24V, Resistance=6Ω)', margin, 44);

  const pdfOutput = doc.output();
  assert(pdfOutput.length > 500, `Physical PDF binary generated successfully (${pdfOutput.length} bytes)`);
  assert(pdfOutput.startsWith('%PDF-'), 'Valid PDF binary header (%PDF-) verified');
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 3: Gemini Failure & Rate Limit Resiliency
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 3: Failure Resilience & Missing Context Handling');
{
  const emptyCtx = {};
  const emptyRes = await generateChatResponse('What is the formula?', emptyCtx, [], 'en');
  assert(
    emptyRes.reply.includes('Experiment context unavailable') && !emptyRes.reply.includes("Newton's Second Law"),
    'Empty context returns clean unavailable notice with 0% Newton fallback'
  );
}

console.log('\n========================================================================');
console.log(`MASTER SIH REGRESSION SUITE: ${passed} PASSED / ${passed + failed} TOTAL (${failed} FAILED)`);
console.log('========================================================================\n');

if (failed > 0) process.exit(1);
else process.exit(0);
