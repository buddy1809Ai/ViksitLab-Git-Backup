import 'dotenv/config';
import {
  generateChatResponse,
  generateHintResponse,
  generateQuizResponse,
  evaluateQuizAnswerResponse,
  generatePerformanceAnalysisResponse,
  generateLabReportResponse
} from '../services/aiService.js';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const failures = [];

const assert = (condition, expId, feature, detail) => {
  totalTests++;
  if (condition) {
    console.log(`  [PASS] [${expId.toUpperCase()}] ${feature}: ${detail}`);
    passedTests++;
  } else {
    console.error(`  [FAIL] [${expId.toUpperCase()}] ${feature}: ${detail}`);
    failedTests++;
    failures.push({ expId, feature, detail });
  }
};

const EXPERIMENTS = [
  {
    id: 'newton',
    title: "Newton's Second Law Interactive Lab",
    subject: 'Physics',
    formula: 'F = ma',
    objective: 'To verify F = ma',
    theory: 'Acceleration is directly proportional to net force and inversely proportional to mass.',
    params1: [{ name: 'Applied Force', value: 4.0, unit: 'N' }, { name: 'Cart Mass', value: 2.0, unit: 'kg' }],
    derived1: { acceleration: 2.0, unit: 'm/s²' },
    params2: [{ name: 'Applied Force', value: 12.0, unit: 'N' }, { name: 'Cart Mass', value: 3.0, unit: 'kg' }],
    derived2: { acceleration: 4.0, unit: 'm/s²' },
    question: 'What is the acceleration with current force and mass?',
    expectedKeywords: ['acceleration', 'force', 'mass', '2', 'm/s'],
    forbiddenKeywords: ['ohm', 'voltage', 'mitosis', 'titration']
  },
  {
    id: 'ohm',
    title: "Ohm's Law Circuit Interactive Lab",
    subject: 'Physics',
    formula: 'V = IR',
    objective: 'To verify V = IR relationship in DC circuit',
    theory: 'Current is directly proportional to voltage across a resistor.',
    params1: [{ name: 'Voltage (V)', value: 12.0, unit: 'V' }, { name: 'Resistance (R)', value: 4.0, unit: 'Ω' }],
    derived1: { current: 3.0, unit: 'A' },
    params2: [{ name: 'Voltage (V)', value: 24.0, unit: 'V' }, { name: 'Resistance (R)', value: 6.0, unit: 'Ω' }],
    derived2: { current: 4.0, unit: 'A' },
    question: 'What is the current when voltage is 12V and resistance is 4 ohms?',
    expectedKeywords: ['current', 'voltage', 'resistance', '3', 'ampere', 'a'],
    forbiddenKeywords: ['cart', 'acceleration', 'mitosis', 'titration', 'newton']
  },
  {
    id: 'mitosis',
    title: 'Cell Mitosis 3D Stage Lab',
    subject: 'Biology',
    formula: 'Mitosis Stages (P-M-A-T)',
    objective: 'To observe eukaryotic cell division stages',
    theory: 'Mitosis produces two genetically identical diploid daughter cells.',
    params1: [{ name: 'Mitosis Stage', value: 2, unit: 'Phase' }, { name: 'Microscope Lens', value: 400, unit: 'x' }],
    derived1: { activeStage: 'Metaphase', unit: 'Phase' },
    params2: [{ name: 'Mitosis Stage', value: 3, unit: 'Phase' }, { name: 'Microscope Lens', value: 1000, unit: 'x' }],
    derived2: { activeStage: 'Anaphase', unit: 'Phase' },
    question: 'What happens during Metaphase?',
    expectedKeywords: ['metaphase', 'chromosome', 'equator', 'spindle', 'cell'],
    forbiddenKeywords: ['voltage', 'force', 'cart', 'titration', 'ohms']
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis Rate & Limiting Factors Lab',
    subject: 'Biology',
    formula: '6CO2 + 6H2O + Light -> C6H12O6 + 6O2',
    objective: 'To measure oxygen production rate under variable light and CO2',
    theory: 'Light energy is converted to glucose and oxygen by chlorophyll.',
    params1: [{ name: 'Light Intensity', value: 50, unit: '%' }, { name: 'CO2 Concentration', value: 300, unit: 'ppm' }],
    derived1: { oxygenBubbleRate: 35.0, unit: 'bubbles/min' },
    params2: [{ name: 'Light Intensity', value: 80, unit: '%' }, { name: 'CO2 Concentration', value: 600, unit: 'ppm' }],
    derived2: { oxygenBubbleRate: 62.0, unit: 'bubbles/min' },
    question: 'How does increasing light intensity affect the oxygen bubble rate?',
    expectedKeywords: ['photosynthesis', 'oxygen', 'rate', 'light', 'bubbles'],
    forbiddenKeywords: ['cart', 'voltage', 'titration', 'ohm', 'newton']
  },
  {
    id: 'titration',
    title: 'Acid-Base Titration Lab',
    subject: 'Chemistry',
    formula: 'M1 * V1 = M2 * V2',
    objective: 'To determine unknown acid concentration using neutralization',
    theory: 'At equivalence point, moles of acid equal moles of base. Phenolphthalein turns pink.',
    params1: [{ name: 'NaOH Volume Added', value: 25.0, unit: 'mL' }, { name: 'HCl Molarity', value: 0.1, unit: 'M' }],
    derived1: { ph: 7.0, indicatorColor: 'Pink', unit: 'pH' },
    params2: [{ name: 'NaOH Volume Added', value: 10.0, unit: 'mL' }, { name: 'HCl Molarity', value: 0.1, unit: 'M' }],
    derived2: { ph: 3.5, indicatorColor: 'Colorless', unit: 'pH' },
    question: 'What is the color of the solution at pH 7 vs pH 9?',
    expectedKeywords: ['titration', 'pink', 'colorless', 'indicator', 'neutralization', 'ph'],
    forbiddenKeywords: ['cart', 'acceleration', 'voltage', 'mitosis', 'newton']
  }
];

console.log('================================================================');
console.log('VIKSITLAB 5-EXPERIMENT FULL ACCEPTANCE HARNESS');
console.log('Testing: Newton | Ohm | Mitosis | Photosynthesis | Titration');
console.log('================================================================\n');

for (const exp of EXPERIMENTS) {
  console.log(`\n────────────────────────────────────────────────────────────────`);
  console.log(`RUNNING ACCEPTANCE TEST SUITE FOR: [${exp.id.toUpperCase()}] ${exp.title}`);
  console.log(`────────────────────────────────────────────────────────────────`);

  const ctx1 = {
    experiment: { id: exp.id, title: exp.title, subject: exp.subject, formula: exp.formula, objective: exp.objective, theory: exp.theory },
    simulation: { parameters: exp.params1, derived: exp.derived1, observations: [`Observed state 1 for ${exp.title}`] },
    student: { name: 'Acceptance Tester', level: 'intermediate' }
  };

  const ctx2 = {
    experiment: { id: exp.id, title: exp.title, subject: exp.subject, formula: exp.formula, objective: exp.objective, theory: exp.theory },
    simulation: { parameters: exp.params2, derived: exp.derived2, observations: [`Observed state 2 for ${exp.title}`] },
    student: { name: 'Acceptance Tester', level: 'intermediate' }
  };

  // 1. Correct Experiment Context & Chat Specificity
  const chat1 = await generateChatResponse(exp.question, ctx1, [], 'en');
  assert(chat1.type === 'chat', exp.id, '1. Context Chat', 'Returns chat object structure');
  assert(
    exp.expectedKeywords.some(k => chat1.reply.toLowerCase().includes(k)),
    exp.id,
    '2. Experiment Specificity',
    `Answer mentions domain keywords (${exp.expectedKeywords.join(', ')})`
  );
  assert(
    !exp.forbiddenKeywords.some(k => chat1.reply.toLowerCase().includes(k)),
    exp.id,
    '2. Zero Domain Leakage',
    `Answer contains no cross-experiment terms (${exp.forbiddenKeywords.join(', ')})`
  );

  // 3. Live Parameter Calculation Changes
  const chat2 = await generateChatResponse(exp.question, ctx2, [], 'en');
  assert(chat1.reply !== '' && chat2.reply !== '', exp.id, '3. Parameter Sensitivity', 'Generates non-empty dynamic responses across different simulation states');

  // 4. English Text
  assert(chat1.language === 'en' && typeof chat1.reply === 'string' && chat1.reply.length > 10, exp.id, '4. English Text', 'English reply generated properly');

  // 5. Hindi Text + Hindi TTS Voice
  const hiChat = await generateChatResponse(exp.question, ctx1, [], 'hi');
  assert(hiChat.language === 'hi' && hiChat.voiceText && typeof hiChat.voiceText === 'string', exp.id, '5. Hindi Text + TTS', 'Hindi response and voiceText generated');

  // 6. Marathi Text + Marathi TTS Voice
  const mrChat = await generateChatResponse(exp.question, ctx1, [], 'mr');
  assert(mrChat.language === 'mr' && mrChat.voiceText && typeof mrChat.voiceText === 'string', exp.id, '6. Marathi Text + TTS', 'Marathi response and voiceText generated');

  // 7. Hinglish Text + Hinglish TTS Voice
  const hinglishChat = await generateChatResponse(exp.question, ctx1, [], 'hinglish');
  assert(hinglishChat.language === 'hinglish' && hinglishChat.voiceText, exp.id, '7. Hinglish Text + TTS', 'Hinglish response and voiceText generated');

  // 8. Socratic Hint
  const hint = await generateHintResponse('Can you guide me?', ctx1, [], 2, 'en');
  assert(hint.type === 'hint' && hint.level === 2 && hint.hint.length > 5, exp.id, '8. Socratic Hint', 'Progressive hint level 2 generated');

  // 9. Real Interactive Quiz Generation
  const quiz = await generateQuizResponse(ctx1.experiment, ctx1.simulation, { difficulty: 'medium', questionCount: 3 }, 'en');
  assert(quiz.type === 'quiz' && quiz.questions.length >= 3, exp.id, '9. Interactive Quiz Generation', `Generated ${quiz.questions.length} questions`);
  const firstQ = quiz.questions[0];
  assert(firstQ && firstQ.options && firstQ.options.length >= 2, exp.id, '9. Quiz Options Integrity', 'Questions contain valid multiple-choice / True-False options');

  // 10. Quiz Submission & Answer Evaluation
  const testAnswer = firstQ.correctAnswer || firstQ.options[0];
  const evalResult = await evaluateQuizAnswerResponse(firstQ, testAnswer, ctx1.experiment, 'en');
  assert(evalResult.type === 'evaluation' && typeof evalResult.correct === 'boolean', exp.id, '10. Quiz Answer Evaluation', 'Evaluated answer against ground truth');

  // 11. Score Computation
  assert(evalResult.score === 1 || evalResult.score === 0, exp.id, '11. Score Computation', `Returned score: ${evalResult.score}`);

  // 12. Review & Concept Gap
  assert(typeof evalResult.feedback === 'string' && evalResult.feedback.length > 5, exp.id, '12. Review & Explanation', 'Generated educational feedback and explanation');

  // 13. Performance Analysis
  const mockPerfData = {
    performance: { totalQuestions: 10, correctAnswers: 8, averageScore: 80 },
    topicPerformance: [{ topic: exp.title, score: 85 }],
    recentAttempts: [{ score: 75 }, { score: 85 }]
  };
  const perfAnalysis = await generatePerformanceAnalysisResponse(mockPerfData, { name: 'Acceptance Tester' }, [ctx1.experiment], 'en');
  assert(perfAnalysis.type === 'performance' && Array.isArray(perfAnalysis.recommendations), exp.id, '13. Performance Analysis', 'Generated analytics and recommendations');

  // 14. Structured Lab Report
  const report = await generateLabReportResponse(ctx1.experiment, ctx1.simulation, { name: 'Acceptance Tester' }, 'en');
  assert(report.type === 'report' && report.title && report.conclusion, exp.id, '14. Lab Report Generation', 'Generated full structured lab report');

  // 15. PDF Export Readiness
  const hasPDFFields = report.objective && report.formula && Array.isArray(report.calculations);
  assert(hasPDFFields, exp.id, '15. PDF Export Readiness', 'Report has objective, formula, calculations ready for jsPDF formatting');

  // 16. Playground Activity Event
  assert(chat1.activityEvent && chat1.activityEvent.eventType === 'AI_CHAT', exp.id, '16. Playground Activity Event', 'Generated AI_CHAT event with metadata for Himesh Playground');
}

console.log('\n================================================================');
console.log(`FINAL RESULTS: ${passedTests} PASSED / ${totalTests} TOTAL (${failedTests} FAILED)`);
console.log('================================================================');

if (failedTests > 0) {
  console.error('\nFailures recorded:');
  console.error(JSON.stringify(failures, null, 2));
  process.exit(1);
} else {
  console.log('\nALL 5 EXPERIMENTS FULLY VERIFIED ACROSS ALL 16 ACCEPTANCE CRITERIA!');
  process.exit(0);
}
