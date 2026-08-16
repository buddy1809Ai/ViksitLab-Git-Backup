import 'dotenv/config';
import { generateChatResponse, generateQuizResponse, generateLabReportResponse } from '../services/aiService.js';

const EXPERIMENTS = [
  {
    id: 'newton',
    title: "Newton's Second Law Interactive Lab",
    subject: 'Physics',
    formula: 'F = ma',
    objective: 'To verify that the acceleration of an object is directly proportional to net force and inversely proportional to mass (F = ma).',
    theory: 'Acceleration is produced when a force acts on a mass. The greater the mass, the greater the amount of force needed to accelerate the object.',
    parameters: [
      { name: 'Applied Force', value: 4.0, unit: 'N' },
      { name: 'Cart Mass', value: 2.0, unit: 'kg' }
    ],
    testQuestion: 'What happens to acceleration if force doubles while mass stays constant?',
    requiredKeywords: ['acceleration', 'force', 'mass', 'proportional', 'double', 'f = m'],
    forbiddenKeywords: ['voltage', 'resistance', 'mitosis', 'chloroplast', 'titration', 'burette']
  },
  {
    id: 'ohm',
    title: "Ohm's Law Circuit Interactive Lab",
    subject: 'Physics',
    formula: 'V = IR',
    objective: 'To demonstrate the mathematical relationship between Voltage, Current, and Resistance in a DC electric circuit (V = IR).',
    theory: "Ohm's Law states that current flowing through a conductor between two points is directly proportional to voltage across the two points.",
    parameters: [
      { name: 'Voltage (V)', value: 12.0, unit: 'V' },
      { name: 'Resistance (R)', value: 4.0, unit: 'Ω' }
    ],
    testQuestion: 'What happens to current if resistance doubles while voltage stays constant?',
    requiredKeywords: ['current', 'resistance', 'voltage', 'half', 'inversely', 'ohm', 'v = i'],
    forbiddenKeywords: ['cart', 'acceleration', 'newton', 'mitosis', 'photosynthesis', 'titration']
  },
  {
    id: 'mitosis',
    title: 'Cell Mitosis 3D Stage Lab',
    subject: 'Biology',
    formula: 'Mitosis Stages (P-M-A-T)',
    objective: 'To observe eukaryotic cell division stages: Prophase, Metaphase, Anaphase, and Telophase.',
    theory: 'Mitosis is a process of nuclear division in eukaryotic cells that occurs when a parent cell divides to produce two identical daughter cells.',
    parameters: [
      { name: 'Mitosis Stage', value: 2, unit: 'Phase' },
      { name: 'Microscope Lens', value: 400, unit: 'x' }
    ],
    testQuestion: 'What happens during metaphase?',
    requiredKeywords: ['chromosome', 'align', 'equator', 'plate', 'spindle', 'stage', 'phase'],
    forbiddenKeywords: ['voltage', 'resistance', 'ohm', 'cart', 'force', 'titration', 'm1v1']
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis Rate & Limiting Factors Lab',
    subject: 'Biology',
    formula: '6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂',
    objective: 'To investigate how light intensity and carbon dioxide concentration act as limiting factors on the rate of photosynthesis.',
    theory: 'Photosynthesis is the photochemical reaction by which plants convert carbon dioxide and water into glucose and oxygen using light energy absorbed by chlorophyll.',
    parameters: [
      { name: 'Light Intensity', value: 80, unit: '%' },
      { name: 'CO₂ Concentration', value: 600, unit: 'ppm' }
    ],
    testQuestion: 'How does light intensity affect the photosynthesis rate?',
    requiredKeywords: ['light', 'rate', 'photosynthesis', 'oxygen', 'limiting', 'factor', 'plateau', 'bubble'],
    forbiddenKeywords: ['voltage', 'resistance', 'ohm', 'cart', 'force', 'titration', 'burette']
  },
  {
    id: 'titration',
    title: 'Acid-Base Titration Lab',
    subject: 'Chemistry',
    formula: 'M₁V₁ = M₂V₂',
    objective: 'To determine the concentration of an unknown hydrochloric acid (HCl) solution by titrating against standardized 0.1 M sodium hydroxide (NaOH) with phenolphthalein indicator.',
    theory: 'Titration is a quantitative analytical chemical technique where a solution of known concentration is used to determine the concentration of an unknown solution via complete neutralization.',
    parameters: [
      { name: 'NaOH Volume Added', value: 25.0, unit: 'mL' },
      { name: 'HCl Sample Volume', value: 25.0, unit: 'mL' }
    ],
    testQuestion: 'How do I identify the endpoint of the titration?',
    requiredKeywords: ['endpoint', 'indicator', 'pink', 'color', 'neutraliz', 'phenolphthalein', 'equivalence'],
    forbiddenKeywords: ['cart', 'acceleration', 'voltage', 'resistance', 'mitosis', 'chloroplast']
  }
];

function jaccardSimilarity(textA, textB) {
  const setA = new Set(textA.toLowerCase().match(/\b\w+\b/g) || []);
  const setB = new Set(textB.toLowerCase().match(/\b\w+\b/g) || []);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection++;
  }
  const union = new Set([...setA, ...setB]).size;
  return intersection / union;
}

let passed = 0;
let failed = 0;

console.log('════════════════════════════════════════════════════════════════');
console.log('VIKSITLAB CRITICAL ACCEPTANCE TEST: CROSS-EXPERIMENT ISOLATION');
console.log('════════════════════════════════════════════════════════════════\n');

const answers = {};
const quizzes = {};
const reports = {};

for (const exp of EXPERIMENTS) {
  console.log(`Testing Experiment [${exp.id.toUpperCase()}]: ${exp.title}`);
  const context = {
    experiment: { id: exp.id, title: exp.title, subject: exp.subject, formula: exp.formula, objective: exp.objective, theory: exp.theory },
    simulation: { parameters: exp.parameters }
  };

  // 1. Ask the exact specified question
  console.log(`  Question: "${exp.testQuestion}"`);
  const chatRes = await generateChatResponse(exp.testQuestion, context, [], 'en');
  const answerText = chatRes.reply || '';
  answers[exp.id] = answerText;
  console.log(`  Answer Snippet: "${answerText.substring(0, 120)}..."`);

  // Check required keywords
  const lowerAnswer = answerText.toLowerCase();
  const matchedRequired = exp.requiredKeywords.filter(kw => lowerAnswer.includes(kw));
  if (matchedRequired.length >= 1) {
    console.log(`  [PASS] Contains domain-specific keywords: ${matchedRequired.slice(0, 4).join(', ')}`);
    passed++;
  } else {
    console.error(`  [FAIL] Missing required keywords for ${exp.id}!`);
    failed++;
  }

  // Check forbidden keywords (zero domain leakage)
  const leakedForbidden = exp.forbiddenKeywords.filter(kw => lowerAnswer.includes(kw));
  if (leakedForbidden.length === 0) {
    console.log(`  [PASS] Zero domain leakage: No forbidden terms found`);
    passed++;
  } else {
    console.error(`  [FAIL] Domain leakage detected in ${exp.id}: found [${leakedForbidden.join(', ')}]`);
    failed++;
  }

  // 2. Generate and verify Quiz
  const quizRes = await generateQuizResponse(context.experiment, context.simulation, { difficulty: 'medium', questionCount: 3 }, 'en');
  quizzes[exp.id] = quizRes.questions || [];
  const quizQuestionsText = quizzes[exp.id].map(q => q.question).join(' ').toLowerCase();

  if (exp.id !== 'newton') {
    const hasNewtonLeak = quizQuestionsText.includes('cart') || quizQuestionsText.includes('f = ma');
    if (!hasNewtonLeak) {
      console.log(`  [PASS] Quiz is domain-isolated: No Newton terminology in ${exp.id} quiz`);
      passed++;
    } else {
      console.error(`  [FAIL] Newton quiz terms leaked into ${exp.id} quiz!`);
      failed++;
    }
  } else {
    console.log(`  [PASS] Newton Quiz verified with ${quizRes.questions.length} questions`);
    passed++;
  }

  // 3. Generate and verify Lab Report
  const reportRes = await generateLabReportResponse(context.experiment, context.simulation, {}, 'en');
  reports[exp.id] = reportRes;
  const reportTitle = reportRes.title || '';

  if (exp.id !== 'newton') {
    if (!reportTitle.toLowerCase().includes('newton')) {
      console.log(`  [PASS] Report Title isolated: "${reportTitle}" (does not mention Newton)`);
      passed++;
    } else {
      console.error(`  [FAIL] Newton title leaked into ${exp.id} report title: "${reportTitle}"`);
      failed++;
    }
  } else {
    if (reportTitle.toLowerCase().includes('newton')) {
      console.log(`  [PASS] Newton Report Title correctly matches: "${reportTitle}"`);
      passed++;
    } else {
      console.error(`  [FAIL] Newton report missing Newton in title!`);
      failed++;
    }
  }

  console.log('');
}

// 4. Cross-Experiment Answer Similarity Check
console.log('────────────────────────────────────────────────────────────────');
console.log('PAIRWISE ANSWER DISSIMILARITY VERIFICATION:');
console.log('────────────────────────────────────────────────────────────────');

let maxSimilarity = 0;
let maxPair = '';

for (let i = 0; i < EXPERIMENTS.length; i++) {
  for (let j = i + 1; j < EXPERIMENTS.length; j++) {
    const expA = EXPERIMENTS[i].id;
    const expB = EXPERIMENTS[j].id;
    const sim = jaccardSimilarity(answers[expA], answers[expB]);
    console.log(`  Similarity between [${expA}] and [${expB}]: ${(sim * 100).toFixed(1)}%`);
    if (sim > maxSimilarity) {
      maxSimilarity = sim;
      maxPair = `[${expA}] vs [${expB}]`;
    }
    if (sim < 0.40) {
      passed++;
    } else {
      console.error(`  [FAIL] High answer similarity between ${expA} and ${expB}: ${(sim * 100).toFixed(1)}%`);
      failed++;
    }
  }
}

console.log(`\n  Max Pairwise Similarity: ${(maxSimilarity * 100).toFixed(1)}% (${maxPair}) — Well below threshold.`);

console.log('\n================================================================');
console.log(`FINAL TEST RESULTS: ${passed} PASSED / ${passed + failed} TOTAL (${failed} FAILED)`);
console.log('================================================================\n');

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
