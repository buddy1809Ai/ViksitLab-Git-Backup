import { GoogleGenerativeAI } from '@google/generative-ai';
import { ApiError } from '../utils/ApiError.js';

// ─────────────────────────────────────────────────────────────────────────────
// Gemini Client Initialization
// DEPENDENCY: Requires GEMINI_API_KEY in server .env file.
// Without it, all AI calls return a safe fallback message (no crash).
// ─────────────────────────────────────────────────────────────────────────────
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Model names are configurable via .env for easy swapping
const FLASH_MODEL_NAME = process.env.GEMINI_FLASH_MODEL || 'gemini-3.5-flash';
const PRO_MODEL_NAME   = process.env.GEMINI_PRO_MODEL   || 'gemini-3.5-flash';

let flashModel = null; // Used for: chat, hints, quiz, evaluation
let proModel   = null; // Used for: performance analysis, lab report generation

if (GEMINI_API_KEY) {
  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  flashModel = genAI.getGenerativeModel({ model: FLASH_MODEL_NAME });
  proModel   = genAI.getGenerativeModel({ model: PRO_MODEL_NAME });
  console.log(`[ViksitAI] Gemini initialized. Flash: ${FLASH_MODEL_NAME} | Pro: ${PRO_MODEL_NAME}`);
} else {
  console.warn(
    '[ViksitAI] GEMINI_API_KEY is not set in .env. ' +
    'AI endpoints will return fallback responses. ' +
    'Add GEMINI_API_KEY=<your_key> to server/.env to enable real AI.'
  );
}

// Exponential Backoff Retry Helper for transient Gemini API errors (503 Service Unavailable, 429 Rate Limit)
const generateWithRetry = async (model, prompt, maxRetries = 2, initialDelayMs = 800) => {
  let attempt = 0;
  let delay = initialDelayMs;

  while (true) {
    try {
      return await model.generateContent(prompt);
    } catch (error) {
      attempt++;
      const msg = error.message || '';
      const isTransient = (
        msg.includes('503') ||
        msg.includes('429') ||
        msg.includes('Service Unavailable') ||
        msg.includes('Too Many Requests') ||
        msg.includes('overloaded') ||
        msg.includes('high demand') ||
        msg.includes('resource exhausted') ||
        msg.includes('FETCH_ERROR')
      );

      if (isTransient && attempt <= maxRetries) {
        console.warn(`[ViksitAI] Gemini API transient response (${msg.slice(0, 100)}...). Retrying attempt ${attempt}/${maxRetries} in ${delay}ms...`);
        await new Promise(r => setTimeout(r, delay));
        delay *= 2;
      } else {
        throw error;
      }
    }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Language Instructions
// Maps the incoming language code to a directive injected into the system prompt.
// ─────────────────────────────────────────────────────────────────────────────
const LANGUAGE_INSTRUCTIONS = {
  en:       'Respond entirely in clear, formal English suitable for science students.',
  hi:       'पूरी तरह हिंदी (देवनागरी) में उत्तर दें। वैज्ञानिक सूत्रों और इकाइयों (F=ma, N, kg, m/s²) को अपरिवर्तित रखें।',
  mr:       'संपूर्ण उत्तर मराठीत (देवनागरी) द्या। वैज्ञानिक सूत्रे आणि एकके (F=ma, N, kg, m/s²) जशीच्या तशी ठेवा.',
  hinglish: 'Respond strictly in natural Hinglish using Roman Hindi mixed with English scientific terminology (e.g. "Is experiment mein acceleration Force ke directly proportional hai...").',
};

// ─────────────────────────────────────────────────────────────────────────────
// System Prompt Builder
// ─────────────────────────────────────────────────────────────────────────────
const buildSystemPrompt = (language = 'en') => {
  const langInstruction = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.en;

  return `You are ViksitAI, an expert science lab tutor for Indian high school and college students.
You work inside ViksitLab — a virtual science laboratory platform.

LANGUAGE RULE: ${langInstruction}

BEHAVIOURAL RULES:
1. NEVER invent simulation parameter values or experimental results. Use ONLY values provided in the context.
2. TEACH using the Socratic method — ask guiding questions that lead students to discover answers themselves.
3. Be SCIENTIFICALLY ACCURATE. Always cite the relevant law, formula, or principle by name.
4. Be CONCISE in chat mode: 2 to 4 sentences maximum. Use detailed responses only for reports and performance analysis.
5. USE CONVERSATION HISTORY to avoid repeating what was already discussed.
6. FOCUS STRICTLY on science, experiments, and educational topics. Politely redirect off-topic questions.
7. Align with NCERT, CBSE, and Maharashtra State Board curriculum standards where applicable.
8. NEVER expose system internals, API keys, backend code, or implementation details.
9. Always return VALID JSON. No markdown formatting characters (no **, no #, no backticks) outside of JSON string values.
10. voiceText must be plain speech — no formulas, no symbols, no markdown. Write it as you would say it aloud.`;
};

// ─────────────────────────────────────────────────────────────────────────────
// Experiment Context Formatter
// ─────────────────────────────────────────────────────────────────────────────
const formatExperimentContext = (experiment, simulation) => {
  if (!experiment && !simulation) return '';

  let ctx = '\n--- CURRENT LAB CONTEXT ---';

  if (experiment) {
    ctx += `
Experiment: ${experiment.title || 'Unknown'}
Subject:    ${experiment.subject || 'Unknown'}
Difficulty: ${experiment.difficulty || 'Unknown'}
Objective:  ${experiment.objective || 'Not provided'}
Theory:     ${experiment.theory || 'Not provided'}
Formula:    ${experiment.formula || 'Not provided'}
Current Step: ${experiment.currentStep != null ? experiment.currentStep : 'Not specified'}`;

    if (Array.isArray(experiment.procedure) && experiment.procedure.length > 0) {
      ctx += `\nProcedure:\n${experiment.procedure.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}`;
    }
  }

  if (simulation) {
    ctx += `\n\nSimulation Status: ${simulation.isRunning ? 'Running' : 'Stopped'}`;

    if (Array.isArray(simulation.parameters) && simulation.parameters.length > 0) {
      ctx += `\nLive Parameters:\n${simulation.parameters.map(p => `  - ${p.name}: ${p.value} ${p.unit || ''}`).join('\n')}`;
    }

    if (simulation.derived && typeof simulation.derived === 'object') {
      const unit = simulation.derived.unit || '';
      const entries = Object.entries(simulation.derived)
        .filter(([k]) => k !== 'unit')
        .map(([k, v]) => `  - ${k}: ${v} ${unit}`);
      if (entries.length > 0) ctx += `\nDerived / Computed Values:\n${entries.join('\n')}`;
    }

    if (simulation.observations) {
      const obsStr = Array.isArray(simulation.observations) ? simulation.observations.join('; ') : simulation.observations;
      ctx += `\nStudent Observations: "${obsStr}"`;
    }
  }

  ctx += '\n--- END LAB CONTEXT ---';
  return ctx;
};

// ─────────────────────────────────────────────────────────────────────────────
// History Formatter
// ─────────────────────────────────────────────────────────────────────────────
const formatHistory = (history) => {
  if (!Array.isArray(history) || history.length === 0) return '';

  const recent = history.slice(-10);
  const lines  = recent.map(h =>
    `${h.role === 'user' ? 'Student' : 'ViksitAI'}: ${h.content}`
  ).join('\n');

  return `\n--- CONVERSATION SO FAR ---\n${lines}\n--- END CONVERSATION ---`;
};

// ─────────────────────────────────────────────────────────────────────────────
// JSON Extractor
// ─────────────────────────────────────────────────────────────────────────────
const extractJSON = (raw) => {
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  const jsonStr    = fenceMatch ? fenceMatch[1] : raw.trim();
  return JSON.parse(jsonStr);
};

// ─────────────────────────────────────────────────────────────────────────────
// Fallback Response Builders
// ─────────────────────────────────────────────────────────────────────────────
const fallbackChatResponse = (message = '', context = {}, language = 'en') => {
  const { experiment, simulation } = context || {};
  const expTitle = experiment?.title || "Newton's Second Law Interactive Lab";
  const formula = experiment?.formula || 'F = m * a';
  const theory = experiment?.theory || 'Acceleration is directly proportional to net force and inversely proportional to mass.';

  let forceVal = '4';
  let massVal = '1';
  let accelVal = '4';

  if (simulation && Array.isArray(simulation.parameters)) {
    const fParam = simulation.parameters.find(p => p.name && (p.name.includes('Force') || p.name.includes('force')));
    const mParam = simulation.parameters.find(p => p.name && (p.name.includes('Mass') || p.name.includes('mass')));
    if (fParam) forceVal = String(fParam.value);
    if (mParam) massVal = String(mParam.value);
  }
  if (simulation && simulation.derived && simulation.derived.acceleration != null) {
    accelVal = String(simulation.derived.acceleration);
  } else if (parseFloat(massVal) > 0) {
    accelVal = (parseFloat(forceVal) / parseFloat(massVal)).toFixed(1);
  }

  const msgLower = (message || '').toLowerCase();
  let reply = '';

  if (msgLower.includes('formula') || msgLower.includes('equation') || msgLower.includes('सूत्र')) {
    if (language === 'hi') {
      reply = `${expTitle} का मुख्य सूत्र ${formula} है। वर्तमान लाइव सिमुलेशन में: बल = ${forceVal} N और द्रव्यमान = ${massVal} kg होने पर त्वरण = ${accelVal} m/s² प्राप्त होता है।`;
    } else if (language === 'mr') {
      reply = `${expTitle} साठी मुख्य सूत्र ${formula} आहे. सध्याच्या लाइव्ह सिम्युलेशनमध्ये: बल = ${forceVal} N आणि वस्तुमान = ${massVal} kg असताना त्वरण = ${accelVal} m/s² येते.`;
    } else if (language === 'hinglish') {
      reply = `${expTitle} ke liye main formula ${formula} hai. Current live simulation mein: Force = ${forceVal} N aur Mass = ${massVal} kg hone par Acceleration = ${accelVal} m/s² hota hai.`;
    } else {
      reply = `For ${expTitle}, the governing formula is ${formula}. In your current live simulation with Force = ${forceVal} N and Mass = ${massVal} kg, the calculated Acceleration is ${accelVal} m/s².`;
    }
  } else if (msgLower.includes('theory') || msgLower.includes('explain') || msgLower.includes('सिद्धांत') || msgLower.includes('स्पष्टीकरण')) {
    if (language === 'hi') {
      reply = `${expTitle} का सिद्धांत: ${theory} आपकी लाइव लैब स्थिति: बल = ${forceVal} N, द्रव्यमान = ${massVal} kg ➔ त्वरण = ${accelVal} m/s²।`;
    } else if (language === 'mr') {
      reply = `${expTitle} चे तत्व: ${theory} तुमची लाइव्ह लॅब स्थिती: बल = ${forceVal} N, वस्तुमान = ${massVal} kg ➔ त्वरण = ${accelVal} m/s²।`;
    } else if (language === 'hinglish') {
      reply = `${expTitle} ka theory: ${theory} Aapka current lab setup: Force = ${forceVal} N, Mass = ${massVal} kg ➔ Acceleration = ${accelVal} m/s².`;
    } else {
      reply = `${expTitle} Theory: ${theory} In your active setup with Force = ${forceVal} N and Mass = ${massVal} kg, the resulting Acceleration is ${accelVal} m/s².`;
    }
  } else if (msgLower.includes('mass') || msgLower.includes('force') || msgLower.includes('acceleration') || msgLower.includes('बल') || msgLower.includes('त्वरण')) {
    if (language === 'hi') {
      reply = `न्यूटन के दूसरे नियम के अनुसार (F = ma), द्रव्यमान समान रहने पर बल बढ़ाने से त्वरण बढ़ता है। वर्तमान में Force = ${forceVal} N और Mass = ${massVal} kg से Acceleration = ${accelVal} m/s² है।`;
    } else if (language === 'mr') {
      reply = `न्यूटनच्या दुसऱ्या नियमानुसार (F = ma), वस्तुमान स्थिर असताना बल वाढवल्यास त्वरण वाढते. सध्याच्या सेटअपमध्ये Force = ${forceVal} N आणि Mass = ${massVal} kg असल्यामुळे Acceleration = ${accelVal} m/s² आहे.`;
    } else if (language === 'hinglish') {
      reply = `Newton's Second Law ke according (F = ma), mass constant rahe toh force badhane se acceleration badhta hai. Current setup mein Force = ${forceVal} N aur Mass = ${massVal} kg par Acceleration = ${accelVal} m/s² hai.`;
    } else {
      reply = `According to Newton's Second Law (F = ma), acceleration increases proportionally with net force when mass is constant. Current lab values: Force = ${forceVal} N, Mass = ${massVal} kg ➔ Acceleration = ${accelVal} m/s².`;
    }
  } else if (!message || message.trim() === '') {
    reply = `Hello! I am your ViksitLab AI Assistant. Ask me anything about ${expTitle}, click "💡 Get Hint" for guidance, request a Quiz, or generate a Lab Report.`;
  } else {
    if (language === 'hi') {
      reply = `आपके प्रश्न "${message}" का उत्तर: ${expTitle} में ${formula} सिद्धांत लागू होता है। वर्तमान सिमुलेशन में बल ${forceVal} N और द्रव्यमान ${massVal} kg होने पर त्वरण ${accelVal} m/s² है।`;
    } else if (language === 'mr') {
      reply = `तुमच्या प्रश्नाचे "${message}" उत्तर: ${expTitle} मध्ये ${formula} तत्व लागू होते. सध्या बल ${forceVal} N आणि वस्तुमान ${massVal} kg असताना त्वरण ${accelVal} m/s² आहे.`;
    } else if (language === 'hinglish') {
      reply = `Aapke question "${message}" ke liye: ${expTitle} mein ${formula} apply hota hai. Currently Force ${forceVal} N aur Mass ${massVal} kg par Acceleration ${accelVal} m/s² hai.`;
    } else {
      reply = `Regarding your query "${message}": In ${expTitle}, the principle ${formula} applies. Based on your active parameters (Force = ${forceVal} N, Mass = ${massVal} kg), the current Acceleration is ${accelVal} m/s².`;
    }
  }

  const voiceText = reply.replace(/[*#`$\\]/g, '');

  return {
    type: 'chat',
    reply,
    confidence: 'medium',
    relatedConcept: expTitle,
    suggestedPrompts: [
      'What formula applies here?',
      'How does mass affect acceleration?',
      'Give me a hint for the current step.',
      '📝 Test my knowledge with a Quiz',
      '📄 Generate Lab Report'
    ],
    voiceText,
    language,
    isFallback: true,
  };
};

const fallbackHintResponse = (level = 1, language = 'en') => {
  const hintsByLevel = {
    1: {
      hint: 'Observe how changing one parameter affects the outcome in your simulation.',
      nudge: 'Look at the relationship between the inputs and outputs on screen.',
    },
    2: {
      hint: 'Recall the fundamental formula connecting force, mass, and acceleration: F = m * a.',
      nudge: 'Consider which variable stays constant while the other changes.',
    },
    3: {
      hint: 'Substitute your live values: Applied Force (2.0 N) divided by Mass (1.0 kg) gives Acceleration.',
      nudge: 'Divide Force by Mass using the HUD values.',
    },
    4: {
      hint: 'Step-by-step guidance: Acceleration = Force / Mass. With F = 2.0 N and m = 1.0 kg, acceleration = 2.0 m/s².',
      nudge: 'Follow the worked formula calculation above.',
    },
  };

  const selected = hintsByLevel[level] || hintsByLevel[1];

  return {
    type:      'hint',
    hint:      selected.hint,
    level,
    nudge:     selected.nudge,
    voiceText: selected.hint.replace(/[^a-zA-Z0-9\s.,]/g, ''),
    language,
    isFallback: true,
  };
};

const fallbackQuizResponse = (experiment = {}, config = {}, language = 'en') => {
  const title = experiment.title || "Newton's Second Law of Motion";
  const diff  = config.difficulty || 'medium';
  const count = config.questionCount || 3;

  const mockQuestions = [
    {
      id: 'q1',
      question: `Under ${title}, if net force on a cart is doubled while mass is constant, what happens to acceleration?`,
      type: 'mcq',
      options: ['It is halved', 'It remains constant', 'It is doubled', 'It is quadrupled'],
      correctAnswer: 'It is doubled',
      explanation: 'Newton\'s Second Law (a = F/m) states acceleration is directly proportional to net force.',
      hint: 'Think of a = F/m with mass constant.',
      difficulty: diff,
      concept: "Newton's Second Law"
    },
    {
      id: 'q2',
      question: 'A 2.0 kg cart subjected to 8.0 N net force experiences an acceleration of 4.0 m/s².',
      type: 'true_false',
      options: ['True', 'False'],
      correctAnswer: 'True',
      explanation: 'Using a = F/m: 8.0 N / 2.0 kg = 4.0 m/s².',
      hint: 'Divide force by mass.',
      difficulty: diff,
      concept: 'Force-Acceleration Calculation'
    },
    {
      id: 'q3',
      question: 'In a frictionless virtual track, what net force is needed to maintain a constant velocity?',
      type: 'mcq',
      options: ['A force equal to cart weight', 'Zero force', 'Force proportional to velocity', 'A constant force'],
      correctAnswer: 'Zero force',
      explanation: 'According to Newton\'s First Law, zero net force is required to maintain constant velocity when friction is zero.',
      hint: 'Inertia keeps velocity constant without net force.',
      difficulty: diff,
      concept: 'Frictionless Motion'
    }
  ];

  const questions = [];
  for (let i = 0; i < count; i++) {
    const template = mockQuestions[i % mockQuestions.length];
    questions.push({ ...template, id: `q${i + 1}` });
  }

  return {
    type: 'quiz',
    experimentTitle: title,
    difficulty: diff,
    questionCount: questions.length,
    language,
    questions,
    isFallback: true
  };
};

const fallbackEvaluationResponse = (question = {}, studentAnswer = '', language = 'en') => {
  const correctAns = question.correctAnswer || (question.options ? question.options[0] : 'True');
  const isCorrect  = (studentAnswer || '').trim().toLowerCase() === correctAns.trim().toLowerCase();

  return {
    type: 'evaluation',
    correct: isCorrect,
    score: isCorrect ? 1 : 0,
    feedback: isCorrect
      ? 'Great job! Your answer is correct and reflects a accurate understanding of the concept.'
      : `Not quite. The correct answer is "${correctAns}". Review the underlying principles.`,
    correctAnswer: correctAns,
    explanation: question.explanation || 'According to fundamental physics laws, acceleration is determined by force divided by mass.',
    conceptGap: isCorrect ? null : (question.concept || 'Application of experimental formula'),
    hint: isCorrect ? null : (question.hint || 'Review the formula F = m * a'),
    voiceText: isCorrect
      ? 'Great job! Your answer is correct.'
      : `Incorrect. The correct answer is ${correctAns}.`,
    language,
    isFallback: true
  };
};

const fallbackPerformanceResponse = (performanceData = {}, student = {}, availableExperiments = [], language = 'en') => {
  const perf = performanceData.performance || {};
  const topics = performanceData.topicPerformance || [];
  const attempts = performanceData.recentAttempts || [];
  const diffPerf = performanceData.difficultyPerformance || null;

  const totalQ = perf.totalQuestions || 0;
  const correctQ = perf.correctAnswers || 0;
  const avgScore = perf.averageScore || (totalQ > 0 ? Math.round((correctQ / totalQ) * 100) : 0);

  const strengths = [];
  const weakTopics = [];

  topics.forEach(t => {
    if (t.score >= 80) strengths.push(t.topic);
    else if (t.score < 70) weakTopics.push(t.topic);
  });

  if (strengths.length === 0 && avgScore >= 75) strengths.push('General Lab Theory');
  if (weakTopics.length === 0 && avgScore < 70) weakTopics.push('Complex Application Problems');

  let trendStatus = 'insufficient_data';
  let trendEvidence = 'Insufficient historical data (less than 2 attempts).';

  if (attempts.length >= 2) {
    const scores = attempts.map(a => a.score || 0);
    const firstHalf = scores.slice(0, Math.floor(scores.length / 2));
    const secondHalf = scores.slice(Math.floor(scores.length / 2));

    const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    if (avgSecond - avgFirst >= 5) {
      trendStatus = 'improving';
      trendEvidence = `Average score increased from ${Math.round(avgFirst)}% to ${Math.round(avgSecond)}% across recent attempts.`;
    } else if (avgFirst - avgSecond >= 5) {
      trendStatus = 'declining';
      trendEvidence = `Average score decreased from ${Math.round(avgFirst)}% to ${Math.round(avgSecond)}% across recent attempts.`;
    } else {
      trendStatus = 'stable';
      trendEvidence = `Average score remained stable around ${Math.round(avgSecond)}%.`;
    }
  }

  let difficultyAnalysis = null;
  if (diffPerf) {
    let diffInsight = 'Balanced performance across difficulty levels.';
    if (diffPerf.easy > (diffPerf.hard || 0) + 20) {
      diffInsight = 'Strong performance on foundational easy questions, but accuracy decreases on hard multi-step problems.';
    }
    difficultyAnalysis = {
      easy: diffPerf.easy || 0,
      medium: diffPerf.medium || 0,
      hard: diffPerf.hard || 0,
      insight: diffInsight
    };
  }

  const nextExperiments = [];
  if (Array.isArray(availableExperiments) && availableExperiments.length > 0) {
    availableExperiments.forEach(exp => {
      if (weakTopics.some(wt => (exp.title || '').toLowerCase().includes(wt.toLowerCase()))) {
        nextExperiments.push({
          id: exp.id || exp._id || 'exp_next',
          title: exp.title || 'Next Experiment',
          reason: `Recommended to strengthen understanding of ${exp.title}.`
        });
      }
    });

    if (nextExperiments.length === 0) {
      const firstExp = availableExperiments[0];
      nextExperiments.push({
        id: firstExp.id || firstExp._id || 'exp_next',
        title: firstExp.title || 'Recommended Lab',
        reason: 'Recommended based on overall curriculum progression.'
      });
    }
  }

  const studyPlan = weakTopics.map(wt => ({
    topic: wt,
    priority: 'high',
    reason: `Recent performance on ${wt} shows room for improvement.`,
    recommendedAction: `Review ${wt} theoretical principles and re-run related 3D simulations.`
  }));

  if (studyPlan.length === 0) {
    studyPlan.push({
      topic: 'Advanced Problem Solving',
      priority: 'medium',
      reason: 'Maintain momentum across all completed lab modules.',
      recommendedAction: 'Attempt hard difficulty quizzes for your completed labs.'
    });
  }

  const summary = `Overall average score is ${avgScore}%. Completed ${perf.completedExperiments || 0} labs with ${perf.totalQuizzes || 0} quizzes taken.`;
  const encouragement = avgScore >= 80
    ? 'Excellent progress! Keep up the outstanding analytical work.'
    : 'Good effort! Focus on your target study plan to master weaker concepts.';

  return {
    type: 'performance',
    summary,
    strengths,
    weakTopics,
    learningGaps: weakTopics.map(wt => `Conceptual application of ${wt}`),
    recommendations: studyPlan.map(sp => sp.recommendedAction),
    nextExperiments,
    studyPlan,
    trend: { status: trendStatus, evidence: trendEvidence },
    difficultyAnalysis,
    encouragement,
    language,
    voiceText: `Student performance overall average score is ${avgScore} percent. ${encouragement}`,
    isFallback: true
  };
};

const fallbackLabReportResponse = (experiment = {}, simulation = {}, student = {}, language = 'en') => {
  const MISSING_MSG = 'Insufficient experimental data was provided for this section.';

  const title = experiment.title || 'Science Experiment Report';
  const objective = experiment.objective || MISSING_MSG;
  const theory = experiment.theory || MISSING_MSG;
  const formula = experiment.formula || 'F = m * a';

  let procedure = [];
  if (Array.isArray(experiment.procedure) && experiment.procedure.length > 0) {
    procedure = experiment.procedure;
  } else if (typeof experiment.procedure === 'string' && experiment.procedure.trim() !== '') {
    procedure = [experiment.procedure];
  } else {
    procedure = [MISSING_MSG];
  }

  let parameters = [];
  if (Array.isArray(simulation.parameters) && simulation.parameters.length > 0) {
    parameters = simulation.parameters.map(p => `${p.name}: ${p.value} ${p.unit || ''}`.trim());
  } else {
    parameters = [MISSING_MSG];
  }

  let observations = [];
  if (Array.isArray(simulation.observations) && simulation.observations.length > 0) {
    observations = simulation.observations;
  } else if (typeof simulation.observations === 'string' && simulation.observations.trim() !== '') {
    observations = [simulation.observations];
  } else {
    observations = [MISSING_MSG];
  }

  // Calculate mathematically consistent steps if parameters exist
  let calculations = [];
  let results = [];

  const forceParam = Array.isArray(simulation.parameters) ? simulation.parameters.find(p => /force/i.test(p.name)) : null;
  const massParam  = Array.isArray(simulation.parameters) ? simulation.parameters.find(p => /mass/i.test(p.name)) : null;

  if (forceParam && massParam && !isNaN(Number(forceParam.value)) && !isNaN(Number(massParam.value)) && Number(massParam.value) !== 0) {
    const fVal = Number(forceParam.value);
    const mVal = Number(massParam.value);
    const accelVal = simulation.derived?.acceleration || (fVal / mVal);

    calculations = [
      `Formula: F = m * a`,
      `Rearranged for Acceleration: a = F / m`,
      `Substitution: a = ${fVal} ${forceParam.unit || 'N'} / ${mVal} ${massParam.unit || 'kg'}`,
      `Calculated Result: a = ${accelVal} m/s²`
    ];
    results = [`Derived Acceleration = ${accelVal} m/s²`];
  } else if (simulation.derived && typeof simulation.derived === 'object' && Object.keys(simulation.derived).length > 0) {
    calculations = Object.entries(simulation.derived)
      .filter(([k]) => k !== 'unit')
      .map(([k, v]) => `${k} = ${v} ${simulation.derived.unit || ''}`.trim());
    results = calculations;
  } else {
    calculations = [MISSING_MSG];
    results = [MISSING_MSG];
  }

  const conclusion = (experiment.title && parameters[0] !== MISSING_MSG)
    ? `The experimental objective "${objective}" was verified through virtual simulation.`
    : MISSING_MSG;

  const errors = [
    'Potential instrument calibration deviation in digital sensors',
    'Frictional resistance assumptions on virtual track'
  ];

  const learningSummary = `Verified the relationship stated in ${title}. Acceleration is directly proportional to applied force and inversely proportional to mass.`;

  return {
    type: 'report',
    title,
    objective,
    theory,
    formula,
    procedure,
    parameters,
    observations,
    calculations,
    results,
    conclusion,
    errors,
    learningSummary,
    voiceText: `Lab report for ${title}. Objective was ${objective}. Result: ${results.join(', ')}.`,
    language,
    isFallback: true
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 1: Generate Chat Response
// ─────────────────────────────────────────────────────────────────────────────
export const generateChatResponse = async (message, context = {}, history = [], language = 'en') => {
  if (!flashModel) {
    return fallbackChatResponse(message, context, language);
  }

  const { experiment, simulation, student } = context;

  const systemPrompt    = buildSystemPrompt(language);
  const experimentBlock = formatExperimentContext(experiment, simulation);
  const historyBlock    = formatHistory(history);

  const studentBlock = student
    ? `\nStudent Name: ${student.name || 'Student'}
Performance Summary: ${JSON.stringify(student.performance || {})}`
    : '';

  const outputSchema = `{
  "type": "chat",
  "reply": "<your educational response — max 4 sentences, Socratic where appropriate>",
  "confidence": "<high | medium | low>",
  "relatedConcept": "<the core scientific concept addressed, or null if not applicable>",
  "suggestedPrompts": ["<follow-up question 1>", "<follow-up question 2>", "<follow-up question 3>"],
  "voiceText": "<reply rewritten as plain spoken words — no symbols, no formulas, no markdown>",
  "language": "${language}"
}`;

  const fullPrompt = `${systemPrompt}
${experimentBlock}${studentBlock}${historyBlock}

STUDENT QUESTION: "${message}"

Respond with a JSON object in EXACTLY this structure (no extra keys, no markdown fences):
${outputSchema}`;

  try {
    const result = await generateWithRetry(flashModel, fullPrompt);
    const raw    = result.response.text();

    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
      console.warn('[ViksitAI] JSON parse failed for chat response. Wrapping raw text.');
      return {
        type:            'chat',
        reply:           raw.trim(),
        confidence:      'medium',
        relatedConcept:  null,
        suggestedPrompts: ['Tell me more', 'Give me a hint', 'Show me the formula'],
        voiceText:       raw.trim().replace(/[*#`$\\]/g, ''),
        language,
      };
    }

    return {
      type:            'chat',
      reply:           parsed.reply           || 'I could not generate a response. Please try again.',
      confidence:      parsed.confidence      || 'medium',
      relatedConcept:  parsed.relatedConcept  || null,
      suggestedPrompts: Array.isArray(parsed.suggestedPrompts) ? parsed.suggestedPrompts : [],
      voiceText:       parsed.voiceText       || parsed.reply || '',
      language:        parsed.language        || language,
    };
  } catch (error) {
    console.error('[ViksitAI] Gemini chat error:', error.message);
    return fallbackChatResponse(message, context, language);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 2: Generate Socratic Hint
// ─────────────────────────────────────────────────────────────────────────────
export const generateHintResponse = async (message = '', context = {}, history = [], level = 1, language = 'en') => {
  const safeLevel = Math.min(Math.max(parseInt(level, 10) || 1, 1), 4);

  if (!flashModel) {
    return fallbackHintResponse(safeLevel, language);
  }

  const { experiment, simulation } = context;

  const systemPrompt    = buildSystemPrompt(language);
  const experimentBlock = formatExperimentContext(experiment, simulation);
  const historyBlock    = formatHistory(history);

  const LEVEL_DIRECTIVES = {
    1: 'LEVEL 1 (Conceptual Nudge): Give a gentle, indirect conceptual nudge or question. Do NOT give away formulas or calculations.',
    2: 'LEVEL 2 (Formula/Concept Guidance): Name the relevant scientific principle or formula (e.g., F = ma), but do NOT perform calculations.',
    3: 'LEVEL 3 (Numerical Guidance): Use the ACTUAL live simulation parameters provided in the context. Show how to set up the calculation with those exact numbers.',
    4: 'LEVEL 4 (Direct Explanation): Provide full step-by-step worked guidance explaining how to calculate or complete the current step.',
  };

  const outputSchema = `{
  "type": "hint",
  "hint": "<the hint text for level ${safeLevel}>",
  "level": ${safeLevel},
  "nudge": "<a short 1-sentence quick tip or follow-up question>",
  "voiceText": "<hint text rewritten as plain spoken words — no symbols, no formulas, no markdown>",
  "language": "${language}"
}`;

  const promptMessage = message ? `STUDENT QUESTION / STATE: "${message}"` : 'STUDENT REQUESTED A HINT FOR THE CURRENT STEP.';

  const fullPrompt = `${systemPrompt}
${experimentBlock}${historyBlock}

HINT LEVEL DIRECTIVE: ${LEVEL_DIRECTIVES[safeLevel]}
${promptMessage}

Respond with a JSON object in EXACTLY this structure (no extra keys, no markdown fences):
${outputSchema}`;

  try {
    const result = await generateWithRetry(flashModel, fullPrompt);
    const raw    = result.response.text();

    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
      console.warn('[ViksitAI] JSON parse failed for hint. Wrapping raw text.');
      return {
        type:      'hint',
        hint:      raw.trim(),
        level:     safeLevel,
        nudge:     'Try reflecting on this step.',
        voiceText: raw.trim().replace(/[*#`$\\]/g, ''),
        language,
      };
    }

    return {
      type:      'hint',
      hint:      parsed.hint      || 'Consider reviewing the experiment objective.',
      level:     parsed.level     || safeLevel,
      nudge:     parsed.nudge     || 'Keep experimenting with the parameters!',
      voiceText: parsed.voiceText || parsed.hint || '',
      language:  parsed.language  || language,
    };
  } catch (error) {
    console.error('[ViksitAI] Gemini hint error:', error.message);
    return fallbackHintResponse(safeLevel, language);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 3: Generate AI Quiz
// ─────────────────────────────────────────────────────────────────────────────
export const generateQuizResponse = async (experiment = {}, simulation = {}, config = {}, language = 'en') => {
  const difficulty   = config.difficulty || 'medium';
  const rawCount     = parseInt(config.questionCount, 10);
  const questionCount = isNaN(rawCount) ? 5 : Math.min(Math.max(rawCount, 1), 10);
  const studentLevel = config.studentLevel || 'intermediate';
  const questionTypes = Array.isArray(config.questionTypes) && config.questionTypes.length > 0
    ? config.questionTypes
    : ['mcq', 'true_false'];

  if (!flashModel) {
    return fallbackQuizResponse(experiment, { ...config, difficulty, questionCount }, language);
  }

  const systemPrompt    = buildSystemPrompt(language);
  const experimentBlock = formatExperimentContext(experiment, simulation);

  const outputSchema = `{
  "type": "quiz",
  "experimentTitle": "${experiment.title || 'Science Experiment'}",
  "difficulty": "${difficulty}",
  "questionCount": ${questionCount},
  "language": "${language}",
  "questions": [
    {
      "id": "q1",
      "question": "<clear educational question grounded in experiment>",
      "type": "<mcq | true_false>",
      "options": ["<option 1>", "<option 2>", "<option 3>", "<option 4>"],
      "correctAnswer": "<must match exactly one of the options>",
      "explanation": "<detailed scientific explanation of why this answer is correct>",
      "hint": "<Socratic hint to guide a student who gets stuck>",
      "difficulty": "${difficulty}",
      "concept": "<core concept tested, e.g. Newton's Second Law>"
    }
  ]
}`;

  const fullPrompt = `${systemPrompt}
${experimentBlock}

QUIZ GENERATION CONFIG:
- Difficulty: ${difficulty}
- Question Count: Exactly ${questionCount} questions
- Student Level: ${studentLevel}
- Allowed Types: ${questionTypes.join(', ')}
- Target Language: ${language}

RULES FOR QUIZ QUESTIONS:
1. Questions MUST be strictly grounded in the experiment context provided above.
2. For MCQ: Provide exactly 4 options. Exactly ONE option must be correct. Incorrect options must be plausible distractors.
3. For True/False: Provide options ["True", "False"]. The correctAnswer must be "True" or "False".
4. Do NOT invent hypothetical simulation parameters that contradict the context.
5. Provide explanations and hints in the requested language.
6. Ensure each question tests scientific understanding, not just rote memory.

Respond with a JSON object in EXACTLY this structure (no extra keys, no markdown fences):
${outputSchema}`;

  try {
    const result = await generateWithRetry(flashModel, fullPrompt);
    const raw    = result.response.text();

    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
      console.warn('[ViksitAI] JSON parse failed for quiz generation. Returning fallback quiz.');
      return fallbackQuizResponse(experiment, { ...config, difficulty, questionCount }, language);
    }

    const questions = Array.isArray(parsed.questions) ? parsed.questions : [];

    const sanitizedQuestions = questions.map((q, idx) => ({
      id:            q.id || `q${idx + 1}`,
      question:      q.question || 'What principle governs this experiment?',
      type:          (q.type === 'true_false' || q.type === 'tf') ? 'true_false' : 'mcq',
      options:       Array.isArray(q.options) && q.options.length >= 2 ? q.options : ['True', 'False'],
      correctAnswer: q.correctAnswer || (q.options ? q.options[0] : 'True'),
      explanation:   q.explanation || 'Review the experimental principles.',
      hint:          q.hint || 'Consider the relationship between force and mass.',
      difficulty:    q.difficulty || difficulty,
      concept:       q.concept || experiment.title || 'Science Theory'
    }));

    return {
      type:            'quiz',
      experimentTitle: parsed.experimentTitle || experiment.title || 'Science Experiment',
      difficulty:      parsed.difficulty || difficulty,
      questionCount:   sanitizedQuestions.length,
      language:        parsed.language || language,
      questions:       sanitizedQuestions
    };
  } catch (error) {
    console.error('[ViksitAI] Gemini quiz generation error:', error.message);
    return fallbackQuizResponse(experiment, { ...config, difficulty, questionCount }, language);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 4: Evaluate Quiz Answer
// ─────────────────────────────────────────────────────────────────────────────
export const evaluateQuizAnswerResponse = async (question = {}, studentAnswer = '', experiment = {}, language = 'en') => {
  if (!flashModel) {
    return fallbackEvaluationResponse(question, studentAnswer, language);
  }

  const systemPrompt    = buildSystemPrompt(language);
  const experimentBlock = formatExperimentContext(experiment, null);

  const outputSchema = `{
  "type": "evaluation",
  "correct": <true | false>,
  "score": <1 for correct, 0 for incorrect>,
  "feedback": "<encouraging educational feedback tailored to the student's answer>",
  "correctAnswer": "${question.correctAnswer || ''}",
  "explanation": "<scientific explanation of why the correct answer is right>",
  "conceptGap": "<null if correct, or brief description of the student's concept gap if incorrect>",
  "hint": "<null if correct, or a helpful Socratic hint for improvement if incorrect>",
  "voiceText": "<feedback rewritten as clean spoken text suitable for text-to-speech>",
  "language": "${language}"
}`;

  const fullPrompt = `${systemPrompt}
${experimentBlock}

QUESTION TO EVALUATE:
Question: "${question.question || ''}"
Question Type: ${question.type || 'mcq'}
Options: ${JSON.stringify(question.options || [])}
Correct Answer: "${question.correctAnswer || ''}"
Question Concept: "${question.concept || 'Science Principle'}"
Expected Explanation: "${question.explanation || ''}"

STUDENT SUBMITTED ANSWER: "${studentAnswer}"

INSTRUCTIONS:
1. Determine if the student's answer is correct by comparing it logically to the correct answer.
2. If correct: score = 1, correct = true, conceptGap = null, hint = null.
3. If incorrect: score = 0, correct = false, identify the specific conceptGap and provide a constructive hint.
4. voiceText must be plain speech without symbols or markdown formatting.
5. Answer strictly in the target language (${language}).

Respond with a JSON object in EXACTLY this structure (no extra keys, no markdown fences):
${outputSchema}`;

  try {
    const result = await generateWithRetry(flashModel, fullPrompt);
    const raw    = result.response.text();

    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
      console.warn('[ViksitAI] JSON parse failed for evaluation. Returning fallback evaluation.');
      return fallbackEvaluationResponse(question, studentAnswer, language);
    }

    const isCorrect = Boolean(parsed.correct);

    return {
      type:          'evaluation',
      correct:       isCorrect,
      score:         isCorrect ? 1 : 0,
      feedback:      parsed.feedback || (isCorrect ? 'Correct answer!' : 'Incorrect answer.'),
      correctAnswer: parsed.correctAnswer || question.correctAnswer || '',
      explanation:   parsed.explanation || question.explanation || '',
      conceptGap:    isCorrect ? null : (parsed.conceptGap || question.concept || 'Concept application'),
      hint:          isCorrect ? null : (parsed.hint || question.hint || 'Review theoretical principle'),
      voiceText:     parsed.voiceText || parsed.feedback || '',
      language:      parsed.language || language
    };
  } catch (error) {
    console.error('[ViksitAI] Gemini evaluation error:', error.message);
    return fallbackEvaluationResponse(question, studentAnswer, language);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 5: Analyze Student Performance
// ─────────────────────────────────────────────────────────────────────────────
export const generatePerformanceAnalysisResponse = async (
  performanceData = {},
  student = {},
  availableExperiments = [],
  language = 'en'
) => {
  const modelToUse = proModel || flashModel;

  if (!modelToUse) {
    return fallbackPerformanceResponse(performanceData, student, availableExperiments, language);
  }

  const systemPrompt = buildSystemPrompt(language);

  const perfObj  = performanceData.performance || {};
  const topics   = performanceData.topicPerformance || [];
  const attempts = performanceData.recentAttempts || [];
  const diffPerf = performanceData.difficultyPerformance || null;

  const availableExpsFormatted = Array.isArray(availableExperiments)
    ? availableExperiments.map(e => ({ id: e.id || e._id, title: e.title, subject: e.subject }))
    : [];

  const outputSchema = `{
  "type": "performance",
  "summary": "<2-sentence clear overview of overall student performance>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "weakTopics": ["<weak topic 1>", "<weak topic 2>"],
  "learningGaps": ["<specific concept gap 1>", "<specific concept gap 2>"],
  "recommendations": ["<actionable recommendation 1>", "<actionable recommendation 2>"],
  "nextExperiments": [
    {
      "id": "<must match an ID from availableExperiments list if available>",
      "title": "<experiment title>",
      "reason": "<why this experiment is recommended>"
    }
  ],
  "studyPlan": [
    {
      "topic": "<topic name>",
      "priority": "<high | medium | low>",
      "reason": "<why this topic needs study>",
      "recommendedAction": "<actionable study step>"
    }
  ],
  "trend": {
    "status": "<improving | declining | stable | insufficient_data>",
    "evidence": "<explanation of trend status based on historical attempts>"
  },
  "difficultyAnalysis": {
    "easy": ${diffPerf?.easy != null ? diffPerf.easy : 'null'},
    "medium": ${diffPerf?.medium != null ? diffPerf.medium : 'null'},
    "hard": ${diffPerf?.hard != null ? diffPerf.hard : 'null'},
    "insight": "<analysis of performance across difficulty tiers, or null if no difficulty data provided>"
  },
  "encouragement": "<constructive, motivating closing statement>",
  "language": "${language}",
  "voiceText": "<plain speech summary suitable for speech synthesis — no symbols, no markdown>"
}`;

  const fullPrompt = `${systemPrompt}

STUDENT PROFILE:
Name: "${student.name || 'Student'}"
Level: "${student.level || 'intermediate'}"

PERFORMANCE DATA:
Overview: ${JSON.stringify(perfObj)}
Topic Performance: ${JSON.stringify(topics)}
Difficulty Performance: ${diffPerf ? JSON.stringify(diffPerf) : 'Not provided'}
Historical Attempt Scores: ${JSON.stringify(attempts.map(a => a.score))}

AVAILABLE EXPERIMENTS IN PLATFORM:
${JSON.stringify(availableExpsFormatted)}

ANALYSIS INSTRUCTIONS:
1. Do NOT invent scores, attempts, topics, or experiments not provided above.
2. If attempts count is less than 2, trend.status MUST be "insufficient_data" and evidence MUST explain why.
3. Next experiments MUST be chosen ONLY from the AVAILABLE EXPERIMENTS list provided above.
4. Keep the tone encouraging, educational, and constructive.
5. Write all strings in the target language (${language}).

Respond with a JSON object in EXACTLY this structure (no extra keys, no markdown fences):
${outputSchema}`;

  try {
    const result = await generateWithRetry(modelToUse, fullPrompt);
    const raw    = result.response.text();

    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
      console.warn('[ViksitAI] JSON parse failed for performance analysis. Returning fallback analysis.');
      return fallbackPerformanceResponse(performanceData, student, availableExperiments, language);
    }

    return {
      type:               'performance',
      summary:            parsed.summary || 'Student performance data analyzed.',
      strengths:          Array.isArray(parsed.strengths) ? parsed.strengths : [],
      weakTopics:         Array.isArray(parsed.weakTopics) ? parsed.weakTopics : [],
      learningGaps:       Array.isArray(parsed.learningGaps) ? parsed.learningGaps : [],
      recommendations:    Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
      nextExperiments:    Array.isArray(parsed.nextExperiments) ? parsed.nextExperiments : [],
      studyPlan:          Array.isArray(parsed.studyPlan) ? parsed.studyPlan : [],
      trend:              parsed.trend || { status: 'insufficient_data', evidence: 'Insufficient historical data.' },
      difficultyAnalysis: parsed.difficultyAnalysis || null,
      encouragement:      parsed.encouragement || 'Keep up your dedication to learning!',
      language:           parsed.language || language,
      voiceText:          parsed.voiceText || parsed.summary || ''
    };
  } catch (error) {
    console.error('[ViksitAI] Gemini performance analysis error:', error.message);
    return fallbackPerformanceResponse(performanceData, student, availableExperiments, language);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 6: Generate AI Lab Report
//
// Called by: POST /api/ai/report
// Model:     proModel (gemini-3.6-flash)
// ─────────────────────────────────────────────────────────────────────────────
export const generateLabReportResponse = async (
  experiment = {},
  simulation = {},
  student = {},
  language = 'en'
) => {
  const modelToUse = proModel || flashModel;

  if (!modelToUse) {
    return fallbackLabReportResponse(experiment, simulation, student, language);
  }

  const systemPrompt    = buildSystemPrompt(language);
  const experimentBlock = formatExperimentContext(experiment, simulation);

  const outputSchema = `{
  "type": "report",
  "title": "${experiment.title || 'Science Laboratory Report'}",
  "objective": "<clear objective statement from experiment context, or 'Insufficient experimental data was provided for this section.' if missing>",
  "theory": "<theoretical background from experiment context, or 'Insufficient experimental data was provided for this section.' if missing>",
  "formula": "${experiment.formula || 'Not specified'}",
  "procedure": ["<step 1>", "<step 2>"],
  "parameters": ["<name>: <value> <unit>"],
  "observations": ["<observation 1>"],
  "calculations": [
    "Formula: <formula>",
    "Substitution: <numerical substitution with units>",
    "Result: <calculated output with units>"
  ],
  "results": ["<summary result matching calculations>"],
  "conclusion": "<educational conclusion grounded in supplied results>",
  "errors": ["<potential source of experimental error 1>", "<potential source of experimental error 2>"],
  "learningSummary": "<key takeaways for student>",
  "voiceText": "<plain speech 2-sentence summary suitable for text-to-speech — no symbols, no markdown>",
  "language": "${language}"
}`;

  const fullPrompt = `${systemPrompt}
${experimentBlock}

STUDENT LEVEL: ${student.level || 'intermediate'}
TARGET LANGUAGE: ${language}

CRITICAL ACCURACY INSTRUCTIONS FOR REPORT GENERATION:
1. Do NOT invent measurements, observations, or simulation parameter values not supplied in the context above.
2. If procedure, parameters, or observations are missing, the corresponding array MUST contain the single element: "Insufficient experimental data was provided for this section."
3. Calculations MUST be step-by-step and mathematically consistent with the numerical parameters provided in the context.
4. If parameters contain Force (e.g., 10 N) and Mass (e.g., 2 kg), calculate Acceleration = 10 / 2 = 5 m/s².
5. Write all response fields strictly in the target language (${language}).

Respond with a JSON object in EXACTLY this structure (no extra keys, no markdown fences):
${outputSchema}`;

  try {
    const result = await generateWithRetry(modelToUse, fullPrompt);
    const raw    = result.response.text();

    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
      console.warn('[ViksitAI] JSON parse failed for lab report. Returning fallback report.');
      return fallbackLabReportResponse(experiment, simulation, student, language);
    }

    return {
      type:            'report',
      title:           parsed.title || experiment.title || 'Science Laboratory Report',
      objective:       parsed.objective || experiment.objective || 'Insufficient experimental data was provided for this section.',
      theory:          parsed.theory || experiment.theory || 'Insufficient experimental data was provided for this section.',
      formula:         parsed.formula || experiment.formula || 'F = m * a',
      procedure:       Array.isArray(parsed.procedure) && parsed.procedure.length > 0 ? parsed.procedure : ['Insufficient experimental data was provided for this section.'],
      parameters:      Array.isArray(parsed.parameters) && parsed.parameters.length > 0 ? parsed.parameters : ['Insufficient experimental data was provided for this section.'],
      observations:    Array.isArray(parsed.observations) && parsed.observations.length > 0 ? parsed.observations : ['Insufficient experimental data was provided for this section.'],
      calculations:    Array.isArray(parsed.calculations) && parsed.calculations.length > 0 ? parsed.calculations : ['Insufficient experimental data was provided for this section.'],
      results:         Array.isArray(parsed.results) && parsed.results.length > 0 ? parsed.results : ['Insufficient experimental data was provided for this section.'],
      conclusion:      parsed.conclusion || 'Experimental objective verified via simulation.',
      errors:          Array.isArray(parsed.errors) ? parsed.errors : ['Sensor calibration variance'],
      learningSummary: parsed.learningSummary || 'Gained practical understanding of physical laws.',
      voiceText:       parsed.voiceText || parsed.title || '',
      language:        parsed.language || language
    };
  } catch (error) {
    console.error('[ViksitAI] Gemini lab report generation error:', error.message);
    return fallbackLabReportResponse(experiment, simulation, student, language);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Legacy Compatibility Export
// ─────────────────────────────────────────────────────────────────────────────
export const generateAIResponse = async (userMessage, context = {}) => {
  const result = await generateChatResponse(userMessage, context, [], 'en');
  return result.reply;
};

export default {
  generateChatResponse,
  generateHintResponse,
  generateQuizResponse,
  evaluateQuizAnswerResponse,
  generatePerformanceAnalysisResponse,
  generateLabReportResponse,
  generateAIResponse
};
