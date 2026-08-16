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
console.log('VIKSITLAB DYNAMIC EXPERIMENT & LLM ENGINE ACCEPTANCE SUITE');
console.log('════════════════════════════════════════════════════════════════\n');

// ─────────────────────────────────────────────────────────────────────────────
// 1. Programmatic Discovery of Registered Experiments
// ─────────────────────────────────────────────────────────────────────────────
console.log('PHASE 1: Programmatic Experiment Discovery');

const registryPath = path.resolve(__dirname, '../../client/src/config/experimentRegistry.js');
assert(fs.existsSync(registryPath), `Found experiment registry at ${registryPath}`);

const registryCode = fs.readFileSync(registryPath, 'utf-8');

// Extract experiment IDs dynamically from registryCode
const idMatches = [...registryCode.matchAll(/id:\s*['"]([a-zA-Z0-9_-]+)['"]/g)].map(m => m[1]);
const discoveredIds = [...new Set(idMatches)];
console.log(`  Discovered ${discoveredIds.length} experiments from registry: [${discoveredIds.join(', ')}]`);
assert(discoveredIds.length >= 5, `Successfully discovered ${discoveredIds.length} experiments`);

// ─────────────────────────────────────────────────────────────────────────────
// 2. Dynamic Execution Across All Discovered Experiments
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nPHASE 2: Dynamic Execution for Discovered Experiments');

// Mock data builder for any experiment based on dynamic metadata
const buildDynamicContext = (id) => {
  return {
    experiment: {
      id: id,
      title: `${id.charAt(0).toUpperCase() + id.slice(1)} Scientific Investigation Lab`,
      subject: id.includes('bio') || id.includes('photo') || id.includes('mitosis') ? 'Biology'
             : id.includes('titration') || id.includes('chem') ? 'Chemistry' : 'Physics',
      objective: `To experimentally observe and quantitatively measure dynamic phenomena in ${id}.`,
      theory: `Theoretical principles of ${id} describe the state progression under controlled parameters.`,
      formula: `Relationship(${id.toUpperCase()}) = Var1 / Var2`
    },
    simulation: {
      isRunning: true,
      parameters: [
        { name: `${id}_Primary`, value: 10, unit: 'units' },
        { name: `${id}_Secondary`, value: 2, unit: 'units' }
      ],
      derived: {
        [`${id}_CalculatedOutput`]: 5,
        unit: 'units/s'
      },
      observations: [`Observed steady state in ${id} with Primary=10, Secondary=2.`]
    },
    student: {
      name: 'Priya Sharma',
      level: 'intermediate'
    }
  };
};

const experimentResponses = {};

for (const expId of discoveredIds) {
  console.log(`\n  Testing Discovered Experiment: [${expId}]`);
  const ctx = buildDynamicContext(expId);

  // Chat
  const chatRes = await generateChatResponse(`How does changing ${expId}_Primary affect the output?`, ctx, [], 'en');
  assert(
    chatRes.reply.includes(ctx.experiment.title) || chatRes.reply.includes(expId),
    `Chat response dynamically identifies active experiment: "${chatRes.reply.slice(0, 70)}..."`
  );
  experimentResponses[expId] = chatRes.reply;

  // Progressive Hint (Level 3)
  const hintRes = await generateHintResponse('', ctx, [], 3, 'en');
  assert(
    hintRes.hint.includes(`${expId}_Primary`) || hintRes.hint.includes(ctx.experiment.title),
    `Hint level 3 uses live parameters of ${expId}: "${hintRes.hint.slice(0, 70)}..."`
  );

  // Dynamic Quiz Generation
  const quizRes = await generateQuizResponse(ctx.experiment, ctx.simulation, { difficulty: 'medium', questionCount: 3 }, 'en');
  assert(
    quizRes.questions.length >= 3,
    `Dynamic quiz generated ${quizRes.questions.length} questions for ${expId}`
  );
  const q1 = quizRes.questions[0];
  assert(
    q1.question.includes(ctx.experiment.title) || q1.concept.includes(ctx.experiment.title),
    `Quiz Q1 is strictly grounded in ${expId}`
  );

  // Dynamic Quiz Evaluation
  const evalRes = await evaluateQuizAnswerResponse(q1, q1.correctAnswer, ctx.experiment, 'en');
  assert(evalRes.correct === true && evalRes.score === 1, `Quiz answer evaluated dynamically`);

  // Dynamic Lab Report
  const reportRes = await generateLabReportResponse(ctx.experiment, ctx.simulation, ctx.student, 'en');
  assert(
    reportRes.title === ctx.experiment.title,
    `Lab report title matches active experiment: "${reportRes.title}"`
  );
  assert(
    reportRes.calculations.some(c => c.includes(`${expId}_Primary`) || c.includes(`${expId}_CalculatedOutput`)),
    `Lab report calculations derive from ${expId} parameters`
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. ZERO-HARDCODING PROOF: Arbitrary Future Experiment Test
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nPHASE 3: Zero-Hardcoding Proof (Synthetic Brand-New Future Experiment)');
{
  const brandNewExp = {
    id: 'quantum_hall_effect_2027',
    title: 'Quantum Hall Resistance Quantisation Lab',
    subject: 'Quantum Condensed Matter',
    difficulty: 'Advanced',
    objective: 'To observe discrete plateau steps in Hall resistance at integer filling factors nu.',
    theory: 'The Quantum Hall Effect demonstrates that Hall conductance sigma_xy is quantised as nu * e^2 / h.',
    formula: 'R_H = h / (nu * e^2)'
  };

  const brandNewSim = {
    isRunning: true,
    parameters: [
      { name: 'Magnetic Field B', value: 8.5, unit: 'Tesla' },
      { name: 'Carrier Density n_s', value: 4.1e15, unit: 'm^-2' }
    ],
    derived: {
      fillingFactorNu: 2,
      hallResistance: 12906.4,
      unit: 'Ω'
    },
    observations: ['Observed plateau at nu=2 with zero longitudinal dissipation.']
  };

  const brandNewStudent = { name: 'Aarav Patel', level: 'advanced' };
  const brandNewContext = { experiment: brandNewExp, simulation: brandNewSim, student: brandNewStudent };

  // Chat on unknown experiment
  const newChat = await generateChatResponse('What is the value of the Hall resistance plateau?', brandNewContext, [], 'en');
  console.log(`  Unknown Experiment Chat Output: "${newChat.reply}"`);
  assert(
    newChat.reply.includes('Quantum Hall Resistance') && newChat.reply.includes('Magnetic Field B'),
    'AI dynamically reasoned about brand-new uncatalogued experiment without code modification'
  );

  // Quiz on unknown experiment
  const newQuiz = await generateQuizResponse(brandNewExp, brandNewSim, { difficulty: 'hard', questionCount: 4 }, 'en');
  assert(newQuiz.questions.length >= 4, `Generated ${newQuiz.questions.length} questions for uncatalogued experiment`);
  assert(
    newQuiz.questions.some(q => q.question.includes('R_H = h / (nu * e^2)') || q.concept.includes('Quantum Hall')),
    'Quiz questions dynamically synthesize formulas from uncatalogued experiment'
  );

  // Report on unknown experiment
  const newReport = await generateLabReportResponse(brandNewExp, brandNewSim, brandNewStudent, 'en');
  assert(newReport.title === 'Quantum Hall Resistance Quantisation Lab', 'Report title accurately synthesized');
  assert(newReport.formula === 'R_H = h / (nu * e^2)', 'Report formula accurately matched');
  assert(
    newReport.calculations.some(c => c.includes('hallResistance = 12906.4 Ω') || c.includes('Magnetic Field B')),
    'Report calculations dynamically synthesized live values'
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Cross-Experiment Context Isolation & Contamination Check
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nPHASE 4: Cross-Experiment Contamination & Isolation Check');
{
  const expA = buildDynamicContext('mitosis');
  const expB = buildDynamicContext('ohm');

  const resA = await generateChatResponse('Explain the current stage', expA, [], 'en');
  const resB = await generateChatResponse('What is the current value?', expB, [], 'en');

  // Verify zero leakage of expA concepts in expB
  assert(!resB.reply.toLowerCase().includes('mitosis') && !resB.reply.toLowerCase().includes('chromosome'), 'Response B contains 0 leakage of Experiment A');
  assert(!resA.reply.toLowerCase().includes('ohm') && !resA.reply.toLowerCase().includes('voltage'), 'Response A contains 0 leakage of Experiment B');
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Multilingual Consistency Across en, hi, mr, hinglish
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nPHASE 5: Multilingual Output Integrity');
{
  const multiCtx = buildDynamicContext('photosynthesis');
  const hi = await generateChatResponse('प्रकाश संश्लेषण समझाइए', multiCtx, [], 'hi');
  const mr = await generateChatResponse('प्रकाशसंश्लेषण स्पष्ट करा', multiCtx, [], 'mr');
  const hg = await generateChatResponse('Photosynthesis rate kaise badhega?', multiCtx, [], 'hinglish');

  assert(hi.language === 'hi' && hi.reply.length > 20, `Hindi response verified: "${hi.reply.slice(0, 60)}..."`);
  assert(mr.language === 'mr' && mr.reply.length > 20, `Marathi response verified: "${mr.reply.slice(0, 60)}..."`);
  assert(hg.language === 'hinglish' && hg.reply.length > 20, `Hinglish response verified: "${hg.reply.slice(0, 60)}..."`);
}

console.log('\n================================================================');
console.log(`FINAL RESULTS: ${passed} PASSED / ${passed + failed} TOTAL (${failed} FAILED)`);
console.log('================================================================\n');

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
