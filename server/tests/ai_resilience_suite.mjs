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
console.log('VIKSITLAB AI RESILIENCE & PRODUCTION ARCHITECTURE TEST SUITE');
console.log('════════════════════════════════════════════════════════════════\n');

// TEST 1: Missing Context Protection
console.log('TEST 1: Missing / Corrupt Experiment Context Protection');
{
  const missingContextRes = await generateChatResponse('What is the formula?', {}, [], 'en');
  assert(
    missingContextRes.reply.includes('Experiment context unavailable'),
    `Empty context returns protective message: "${missingContextRes.reply}"`
  );
  assert(
    !missingContextRes.reply.toLowerCase().includes('newton') && !missingContextRes.reply.includes('F = ma'),
    'Empty context NEVER defaults or leaks into Newton'
  );

  const missingReportRes = await generateLabReportResponse({}, {}, {}, 'en');
  assert(
    missingReportRes.objective.includes('Experiment context unavailable'),
    'Report with missing context returns protective message'
  );
  assert(
    !missingReportRes.title.toLowerCase().includes('newton'),
    'Report with missing context does not title itself Newton'
  );

  const missingQuizRes = await generateQuizResponse({}, {}, {}, 'en');
  assert(
    missingQuizRes.questions.length === 0,
    'Quiz with missing context returns 0 questions and does not fabricate an experiment'
  );
}

// TEST 2: Responsiveness & Instant Fallback Execution Speed
console.log('\nTEST 2: Responsiveness & Degraded-Mode Fallback Speed');
{
  const testCtx = {
    experiment: { id: 'ohm', title: "Ohm's Law Circuit Interactive Lab", subject: 'Physics', formula: 'V = IR' },
    simulation: { parameters: [{ name: 'Voltage', value: 12, unit: 'V' }, { name: 'Resistance', value: 4, unit: 'Ω' }] }
  };

  const t0 = Date.now();
  const chatRes = await generateChatResponse('Calculate current', testCtx, [], 'en');
  const elapsed = Date.now() - t0;
  console.log(`  Execution Time: ${elapsed}ms`);
  assert(elapsed < 4500, `Chat request completed within hard timeout limit (${elapsed}ms < 4500ms)`);
  assert(chatRes.reply && chatRes.reply.includes('3.00 A'), `Calculation accurate: "${chatRes.reply}"`);
}

// TEST 3: Multilingual Generation Across All 4 Languages
console.log('\nTEST 3: Multilingual Accuracy Across Supported Languages');
{
  const testCtx = {
    experiment: { id: 'newton', title: "Newton's Second Law Interactive Lab", subject: 'Physics', formula: 'F = ma' },
    simulation: { parameters: [{ name: 'Force', value: 10, unit: 'N' }, { name: 'Mass', value: 2, unit: 'kg' }] }
  };

  const enRes = await generateChatResponse('What is the acceleration?', testCtx, [], 'en');
  const hiRes = await generateChatResponse('त्वरण क्या है?', testCtx, [], 'hi');
  const mrRes = await generateChatResponse('त्वरण किती आहे?', testCtx, [], 'mr');
  const hgRes = await generateChatResponse('Acceleration kya hoga?', testCtx, [], 'hinglish');

  assert(enRes.reply.includes('5.00') || enRes.reply.includes('5 m/s²'), `English calculates acceleration: "${enRes.reply.slice(0, 70)}..."`);
  assert(hiRes.reply.includes('त्वरण') || hiRes.reply.includes('5.00') || hiRes.reply.includes('न्यूटन'), `Hindi contains Devanagari terms: "${hiRes.reply.slice(0, 70)}..."`);
  assert(mrRes.reply.includes('त्वरण') || mrRes.reply.includes('5.00') || mrRes.reply.includes('नियमानुसार'), `Marathi contains Marathi terms: "${mrRes.reply.slice(0, 70)}..."`);
  assert(hgRes.reply.includes('Acceleration') || hgRes.reply.includes('Force') || hgRes.reply.includes('5.00'), `Hinglish contains conversational Roman script: "${hgRes.reply.slice(0, 70)}..."`);
}

// TEST 4: Socratic Progressive Hint Levels 1 to 4
console.log('\nTEST 4: Socratic Progressive Hint Levels 1-4');
{
  const testCtx = {
    experiment: { id: 'titration', title: 'Acid-Base Titration Lab', subject: 'Chemistry', formula: 'M1V1 = M2V2' },
    simulation: { parameters: [{ name: 'NaOH Volume Added', value: 25, unit: 'mL' }] }
  };

  const h1 = await generateHintResponse('', testCtx, [], 1, 'en');
  const h2 = await generateHintResponse('', testCtx, [], 2, 'en');
  const h3 = await generateHintResponse('', testCtx, [], 3, 'en');
  const h4 = await generateHintResponse('', testCtx, [], 4, 'en');

  assert(h1.level === 1 && Boolean(h1.hint), `Level 1 Nudge: "${h1.hint.slice(0, 60)}..."`);
  assert(h2.level === 2 && Boolean(h2.hint), `Level 2 Formula Hint: "${h2.hint.slice(0, 60)}..."`);
  assert(h3.level === 3 && Boolean(h3.hint), `Level 3 Calculation Hint: "${h3.hint.slice(0, 60)}..."`);
  assert(h4.level === 4 && Boolean(h4.hint), `Level 4 Step-by-Step: "${h4.hint.slice(0, 60)}..."`);
}

// TEST 5: Real Assessment Quiz & Evaluation Pipeline
console.log('\nTEST 5: Interactive Quiz & Answer Evaluation Pipeline');
{
  const testExp = { id: 'photosynthesis', title: 'Photosynthesis Rate Lab', subject: 'Biology', formula: '6CO2 + 6H2O -> C6H12O6 + 6O2' };
  const quiz = await generateQuizResponse(testExp, {}, { difficulty: 'medium', questionCount: 3 }, 'en');

  assert(quiz.questions.length >= 3, `Generated ${quiz.questions.length} questions`);
  const q1 = quiz.questions[0];
  assert(Boolean(q1.question && q1.options && q1.correctAnswer), `Question 1 valid structure: "${q1.question.slice(0, 50)}..."`);

  // Evaluate correct answer
  const evalCorrect = await evaluateQuizAnswerResponse(q1, q1.correctAnswer, testExp, 'en');
  assert(evalCorrect.correct === true && evalCorrect.score === 1, `Correct answer scored 1: "${evalCorrect.feedback}"`);

  // Evaluate incorrect answer
  const wrongOption = q1.options.find(o => o !== q1.correctAnswer) || 'Completely Wrong Answer';
  const evalWrong = await evaluateQuizAnswerResponse(q1, wrongOption, testExp, 'en');
  assert(evalWrong.correct === false && evalWrong.score === 0, `Incorrect answer scored 0 and returned gap analysis: "${evalWrong.conceptGap || evalWrong.explanation}"`);
}

// TEST 6: Structured Performance Analytics
console.log('\nTEST 6: Structured Performance Analytics Generation');
{
  const perfData = {
    performance: { completedExperiments: 3, totalQuizzes: 4, averageScore: 82, totalQuestions: 15, correctAnswers: 12 },
    topicPerformance: [
      { topic: "Newton's Second Law", score: 85 },
      { topic: "Ohm's Law", score: 60 }
    ],
    recentAttempts: [{ score: 75 }, { score: 85 }]
  };

  const perfRes = await generatePerformanceAnalysisResponse(perfData, { name: 'Test Student' }, [{ id: 'ohm', title: "Ohm's Law" }], 'en');
  assert(perfRes.type === 'performance', 'Performance type confirmed');
  assert(perfRes.strengths.length > 0, `Strengths identified: ${perfRes.strengths.join(', ')}`);
  assert(perfRes.weakTopics.length > 0, `Weak topics identified: ${perfRes.weakTopics.join(', ')}`);
  assert(Boolean(perfRes.trend && perfRes.trend.status), `Trend computed: ${perfRes.trend.status} (${perfRes.trend.evidence})`);
}

console.log('\n================================================================');
console.log(`FINAL RESULTS: ${passed} PASSED / ${passed + failed} TOTAL (${failed} FAILED)`);
console.log('================================================================\n');

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
