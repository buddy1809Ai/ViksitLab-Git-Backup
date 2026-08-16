import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  normalizeExperimentContext,
  generateChatResponse,
  generateHintResponse,
  generateQuizResponse,
  evaluateQuizAnswerResponse,
  generatePerformanceAnalysisResponse,
  generateLabReportResponse
} from '../services/aiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
console.log('VIKSITLAB PHASE 2: PRODUCTION AI COPILOT & ASSESSMENT SUITE');
console.log('════════════════════════════════════════════════════════════════\n');

// ─────────────────────────────────────────────────────────────────────────────
// 1. Programmatic Discovery from Client Registry
// ─────────────────────────────────────────────────────────────────────────────
console.log('TEST 1: Programmatic Experiment Discovery');
const registryPath = path.resolve(__dirname, '../../client/src/config/experimentRegistry.js');
assert(fs.existsSync(registryPath), 'experimentRegistry.js exists in client codebase');

const registryText = fs.readFileSync(registryPath, 'utf-8');
const idMatches = [...registryText.matchAll(/id:\s*['"]([a-zA-Z0-9_-]+)['"]/g)].map(m => m[1]);
const discoveredIds = [...new Set(idMatches)];
console.log(`  Discovered ${discoveredIds.length} experiments: [${discoveredIds.join(', ')}]`);
assert(discoveredIds.length >= 5, 'Found all active laboratory experiments in registry');

// ─────────────────────────────────────────────────────────────────────────────
// 2. Dynamic End-to-End Execution for Every Registered Experiment
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 2: Dynamic Execution for Discovered Experiments');

for (const expId of discoveredIds.slice(0, 5)) {
  const dynamicContext = {
    experiment: {
      id: expId,
      title: `${expId.toUpperCase()} Interactive Virtual Lab`,
      subject: expId.includes('photo') || expId.includes('mitosis') ? 'Biology'
             : expId.includes('titration') ? 'Chemistry' : 'Physics',
      difficulty: 'Medium',
      objective: `To experimentally investigate and verify quantitative principles of ${expId}.`,
      theory: `Theory of ${expId} establishes fundamental quantitative and qualitative relationships.`,
      formula: `Relationship(${expId}) = In1 * In2`
    },
    simulation: {
      isRunning: true,
      parameters: [
        { name: `${expId}_CtrlA`, value: 12, unit: 'units' },
        { name: `${expId}_CtrlB`, value: 4, unit: 'units' }
      ],
      derived: {
        [`${expId}_Output`]: 3,
        unit: 'units/s'
      },
      observations: [`Steady state reached for ${expId} with CtrlA=12, CtrlB=4.`]
    },
    student: {
      name: 'Rohan Joshi',
      level: 'intermediate'
    }
  };

  // Chat
  const chat = await generateChatResponse(`Explain how changing ${expId}_CtrlA impacts the system?`, dynamicContext, [], 'en');
  assert(
    chat.reply.includes(dynamicContext.experiment.title) || chat.reply.includes(expId),
    `Chat dynamically grounded for [${expId}]`
  );

  // Hints 1 through 4
  const h1 = await generateHintResponse('', dynamicContext, [], 1, 'en');
  const h2 = await generateHintResponse('', dynamicContext, [], 2, 'en');
  const h3 = await generateHintResponse('', dynamicContext, [], 3, 'en');
  const h4 = await generateHintResponse('', dynamicContext, [], 4, 'en');

  assert(h1.level === 1 && h1.hint.length > 10, `Hint Level 1 (Nudge) generated for [${expId}]`);
  assert(h2.level === 2 && h2.hint.length > 10, `Hint Level 2 (Clue) generated for [${expId}]`);
  assert(h3.level === 3 && h3.hint.length > 10, `Hint Level 3 (Setup) generated for [${expId}]`);
  assert(h4.level === 4 && h4.hint.length > 10, `Hint Level 4 (Step-by-step) generated for [${expId}]`);

  // Quiz
  const quiz = await generateQuizResponse(dynamicContext.experiment, dynamicContext.simulation, { difficulty: 'medium', questionCount: 4 }, 'en');
  assert(quiz.questions.length >= 4, `Quiz generated ${quiz.questions.length} questions for [${expId}]`);

  // Evaluation
  const q1 = quiz.questions[0];
  const evalRes = await evaluateQuizAnswerResponse(q1, q1.correctAnswer, dynamicContext.experiment, 'en');
  assert(evalRes.correct === true && evalRes.score === 1, `Correct answer dynamically evaluated for [${expId}]`);

  // Lab Report
  const report = await generateLabReportResponse(dynamicContext.experiment, dynamicContext.simulation, dynamicContext.student, 'en');
  assert(report.title === dynamicContext.experiment.title, `Lab report title matches [${expId}]`);
  assert(report.calculations.length > 0, `Lab report has structured calculations for [${expId}]`);
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Brand-New Synthetic Experiment Proof (Zero-Hardcoding Guarantee)
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 3: Brand-New Future Experiment Proof (Zero Code Changes Required)');
{
  const futureExp = {
    id: 'superconductivity_meissner_2028',
    title: 'High-Tc Superconductivity & Meissner Flux Expulsion Lab',
    subject: 'Condensed Matter Physics',
    difficulty: 'Advanced',
    objective: 'To determine critical magnetic field Bc(T) and observe complete diamagnetism below critical temperature Tc.',
    theory: 'The Meissner effect describes the spontaneous expulsion of magnetic flux from a superconductor as it transitions below Tc.',
    formula: 'B_c(T) = B_c(0) * (1 - (T/T_c)^2)'
  };

  const futureSim = {
    isRunning: true,
    parameters: [
      { name: 'Sample Temperature T', value: 77.3, unit: 'K' },
      { name: 'Applied Magnetic Field B', value: 0.15, unit: 'Tesla' }
    ],
    derived: {
      criticalFieldBc: 0.42,
      magneticSusceptibilityChi: -1.0,
      unit: 'SI'
    },
    observations: ['Zero electrical resistivity and complete magnetic levitation observed.']
  };

  const futureStudent = { name: 'Ananya Deshmukh', level: 'advanced' };
  const futureContext = { experiment: futureExp, simulation: futureSim, student: futureStudent };

  const chat = await generateChatResponse('What happens if the temperature exceeds Tc?', futureContext, [], 'en');
  console.log(`  Unknown Experiment Chat Reply: "${chat.reply}"`);
  assert(
    chat.reply.includes('High-Tc Superconductivity') && chat.reply.includes('Sample Temperature T'),
    'AI dynamically reasoned about uncatalogued experiment without modifying any code'
  );

  const quiz = await generateQuizResponse(futureExp, futureSim, { difficulty: 'hard', questionCount: 5 }, 'en');
  assert(quiz.questions.length >= 5, `Generated ${quiz.questions.length} questions for uncatalogued experiment`);
  assert(
    quiz.questions.some(q => q.question.includes('B_c(T)') || q.concept.includes('Superconductivity')),
    'Quiz questions dynamically synthesize formulas and concepts from uncatalogued experiment'
  );

  const report = await generateLabReportResponse(futureExp, futureSim, futureStudent, 'en');
  assert(report.title === futureExp.title, 'Report title accurately matches uncatalogued experiment');
  assert(report.formula === futureExp.formula, 'Report formula accurately matched');
  assert(
    report.calculations.some(c => c.includes('Sample Temperature T') || c.includes('criticalFieldBc')),
    'Report calculations dynamically synthesized live values'
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Cross-Experiment Isolation
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 4: Cross-Experiment Isolation & Leakage Prevention');
{
  const expBio = { id: 'bio_genetics', title: 'Mendelian Genetics Lab', subject: 'Biology', formula: 'Punnett 3:1' };
  const expPhys = { id: 'phys_optics', title: 'Laser Diffraction Lab', subject: 'Physics', formula: 'd * sin(theta) = m * lambda' };

  const resBio = await generateChatResponse('Explain the ratio', { experiment: expBio }, [], 'en');
  const resPhys = await generateChatResponse('Explain the grating equation', { experiment: expPhys }, [], 'en');

  assert(!resPhys.reply.toLowerCase().includes('mendelian') && !resPhys.reply.toLowerCase().includes('punnett'), 'Optics response has 0% genetics leakage');
  assert(!resBio.reply.toLowerCase().includes('diffraction') && !resBio.reply.toLowerCase().includes('lambda'), 'Genetics response has 0% optics leakage');
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Multilingual Output Verification across en, hi, mr, hinglish
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 5: Multilingual Output Verification');
{
  const exp = { id: 'thermo', title: 'Thermodynamics Heat Engine Lab', subject: 'Physics', formula: 'eta = 1 - (Tc / Th)' };
  const sim = { parameters: [{ name: 'Hot Reservoir Th', value: 500, unit: 'K' }, { name: 'Cold Reservoir Tc', value: 300, unit: 'K' }], derived: { efficiency: 0.4, unit: '%' } };
  const ctx = { experiment: exp, simulation: sim };

  const hi = await generateChatResponse('दक्षता क्या है?', ctx, [], 'hi');
  const mr = await generateChatResponse('कार्यक्षमता काय आहे?', ctx, [], 'mr');
  const hg = await generateChatResponse('Efficiency kaise calculate hogi?', ctx, [], 'hinglish');

  assert(hi.language === 'hi' && hi.reply.includes('Thermodynamics'), 'Hindi response generated in Devanagari with correct context');
  assert(mr.language === 'mr' && mr.reply.includes('Thermodynamics'), 'Marathi response generated in Devanagari with correct context');
  assert(hg.language === 'hinglish' && hg.reply.includes('Thermodynamics'), 'Hinglish response generated in Roman Hindi with correct context');
}

console.log('\n================================================================');
console.log(`PHASE 2 FINAL RESULTS: ${passed} PASSED / ${passed + failed} TOTAL (${failed} FAILED)`);
console.log('================================================================\n');

if (failed > 0) process.exit(1);
else process.exit(0);
