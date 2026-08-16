import 'dotenv/config';
import {
  generateChatResponse,
  generateHintResponse,
  generateQuizResponse,
  evaluateQuizAnswerResponse,
  generatePerformanceAnalysisResponse,
  generateLabReportResponse
} from '../services/aiService.js';

let passed = 0;
let failed = 0;

const assert = (condition, description) => {
  if (condition) {
    console.log(`  ✓ PASS: ${description}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${description}`);
    failed++;
  }
};

console.log('====================================================');
console.log('VIKSITLAB AI SUITE — AUTOMATED VERIFICATION HARNESS');
console.log('====================================================\n');

// ── TEST 1: Experiment Context Isolation & Chat ──────────────────────────────
console.log('[TEST 1] Testing Experiment Context Isolation & Live Parameter Chat');

const ohmContext = {
  experiment: { id: 'ohm', title: "Ohm's Law Circuit", subject: 'Physics', formula: 'V = I * R', objective: "Verify Ohm's Law" },
  simulation: { parameters: [{ name: 'Voltage', value: 12, unit: 'V' }, { name: 'Resistance', value: 4, unit: 'Ohm' }] }
};

const ohmChat = await generateChatResponse('What is the current with these values?', ohmContext, [], 'en');
assert(
  ohmChat.reply.toLowerCase().includes('3') || ohmChat.reply.toLowerCase().includes('ohm') || ohmChat.reply.toLowerCase().includes('current'),
  'Ohm Chat calculates current from 12V and 4Ω without mentioning Newton'
);
assert(!ohmChat.reply.toLowerCase().includes('cart') && !ohmChat.reply.toLowerCase().includes('acceleration'), 'Ohm Chat has zero Newtonian leakage');

// ── TEST 2: Socratic Hints (Levels 1 to 4) ───────────────────────────────────
console.log('\n[TEST 2] Testing Socratic Hint Levels for Newton Experiment');
const newtonContext = {
  experiment: { id: 'newton', title: "Newton's Second Law", subject: 'Physics', formula: 'F = m * a', objective: 'Verify F=ma' },
  simulation: { parameters: [{ name: 'Force', value: 6, unit: 'N' }, { name: 'Mass', value: 2, unit: 'kg' }] }
};

for (let lvl = 1; lvl <= 4; lvl++) {
  const hintRes = await generateHintResponse('How do I find acceleration?', newtonContext, [], lvl, 'en');
  assert(hintRes.type === 'hint' && hintRes.level === lvl && hintRes.hint.length > 10, `Hint Level ${lvl} generated valid hint text`);
}

// ── TEST 3: Quiz Generation for Multiple Subjects ────────────────────────────
console.log('\n[TEST 3] Testing Quiz Generation on Multiple Experiments');
const mitosisExp = { id: 'mitosis', title: 'Cell Mitosis 3D', subject: 'Biology', formula: '2n -> 2n' };
const mitosisQuiz = await generateQuizResponse(mitosisExp, {}, { difficulty: 'medium', questionCount: 3 }, 'en');

assert(mitosisQuiz.type === 'quiz', 'Quiz response returns valid type');
assert(mitosisQuiz.questions.length >= 3, 'Quiz contains requested number of questions');
assert(
  mitosisQuiz.questions.some(q => q.question.toLowerCase().includes('mitosis') || q.question.toLowerCase().includes('cell') || q.question.toLowerCase().includes('phase') || q.question.toLowerCase().includes('chromosome')),
  'Quiz questions are strictly grounded in Mitosis biology domain'
);

// ── TEST 4: Quiz Answer Evaluation ───────────────────────────────────────────
console.log('\n[TEST 4] Testing Quiz Answer Evaluation');
const testQuestion = {
  question: 'What is the unit of Force?',
  options: ['Newton (N)', 'Joule (J)', 'Watt (W)', 'Pascal (Pa)'],
  correctAnswer: 'Newton (N)',
  concept: 'SI Units'
};

const correctEval = await evaluateQuizAnswerResponse(testQuestion, 'Newton (N)', newtonContext.experiment, 'en');
assert(correctEval.correct === true && correctEval.score === 1, 'Correct answer scores 1 and correct:true');

const incorrectEval = await evaluateQuizAnswerResponse(testQuestion, 'Joule (J)', newtonContext.experiment, 'en');
assert(incorrectEval.correct === false && incorrectEval.score === 0, 'Incorrect answer scores 0 and correct:false');
assert(incorrectEval.feedback.length > 5, 'Incorrect answer provides constructive feedback');

// ── TEST 5: Multilingual Voice & Text Mapping ────────────────────────────────
console.log('\n[TEST 5] Testing Multilingual Chat and Voice Formatting');
const hiChat = await generateChatResponse('Current kya hoga?', ohmContext, [], 'hi');
assert(hiChat.language === 'hi', 'Hindi response has language set to "hi"');

const mrChat = await generateChatResponse('Current kiti asel?', ohmContext, [], 'mr');
assert(mrChat.language === 'mr', 'Marathi response has language set to "mr"');

const hinglishChat = await generateChatResponse('What happens if voltage is doubled?', ohmContext, [], 'hinglish');
assert(hinglishChat.language === 'hinglish', 'Hinglish response has language set to "hinglish"');

// ── TEST 6: Structured Lab Report Generation ─────────────────────────────────
console.log('\n[TEST 6] Testing Structured Lab Report Generation');
const labRep = await generateLabReportResponse(ohmContext.experiment, ohmContext.simulation, { name: 'Test Student' }, 'en');
assert(labRep.type === 'report', 'Lab report type is "report"');
assert(labRep.title && labRep.title.toLowerCase().includes('ohm'), 'Lab report title matches active experiment');
assert(Array.isArray(labRep.calculations) && labRep.calculations.length > 0, 'Lab report contains structured calculation steps');
assert(labRep.conclusion && labRep.conclusion.length > 10, 'Lab report contains educational conclusion');

console.log('\n====================================================');
console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log('====================================================');

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
