import 'dotenv/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ApiError } from '../utils/ApiError.js';

// ─────────────────────────────────────────────────────────────────────────────
// Gemini Client & Model Configuration
// Supports environment overrides: AI_MODEL_PRIMARY / AI_MODEL_FALLBACK / GEMINI_FLASH_MODEL
// ─────────────────────────────────────────────────────────────────────────────
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const PRIMARY_MODEL_NAME = process.env.GEMINI_MODEL || process.env.AI_MODEL_PRIMARY || process.env.GEMINI_FLASH_MODEL || 'gemini-2.5-flash';
const FALLBACK_MODEL_NAME = process.env.GEMINI_PRO_MODEL || process.env.AI_MODEL_FALLBACK || 'gemini-2.5-pro';

let flashModel = null;
let proModel   = null;

if (GEMINI_API_KEY) {
  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  flashModel = genAI.getGenerativeModel({ model: PRIMARY_MODEL_NAME });
  proModel   = genAI.getGenerativeModel({ model: FALLBACK_MODEL_NAME });
  console.log(`[ViksitAI] Gemini initialized. Primary: ${PRIMARY_MODEL_NAME} | Fallback: ${FALLBACK_MODEL_NAME}`);
} else {
  console.warn(
    '[ViksitAI] GEMINI_API_KEY is not set in .env. ' +
    'AI endpoints will return dynamic fallback responses grounded in the active experiment.'
  );
}

/**
 * Centralized, resilient Gemini request handler.
 * - Enforces hard timeout (default 4000ms)
 * - 429 Rate Limit / Quota Exceeded: 0 retries, immediate fallback (<20ms)
 * - 503 / Network / Overload: Maximum 1 short retry (300ms)
 * - Returns { success: true, text, raw } OR { success: false, error, isQuotaError, isUnavailable }
 */
const safeGeminiGenerate = async (model, prompt, { timeoutMs = 4000 } = {}) => {
  if (!model || !GEMINI_API_KEY) {
    return { success: false, error: 'GEMINI_NOT_CONFIGURED' };
  }

  const executeOnce = async () => {
    let timeoutHandle;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutHandle = setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), timeoutMs);
    });

    try {
      const responsePromise = model.generateContent(prompt);
      const result = await Promise.race([responsePromise, timeoutPromise]);
      clearTimeout(timeoutHandle);
      const text = result?.response?.text ? result.response.text() : '';
      return { success: true, text, raw: result };
    } catch (err) {
      clearTimeout(timeoutHandle);
      throw err;
    }
  };

  try {
    return await executeOnce();
  } catch (err) {
    const errMsg = String(err?.message || '');
    const is429 = errMsg.includes('429') || errMsg.includes('Too Many Requests') || errMsg.includes('Quota exceeded') || errMsg.includes('quota');
    const is503 = errMsg.includes('503') || errMsg.includes('Service Unavailable') || errMsg.includes('high demand') || errMsg.includes('overloaded');
    const isTimeout = errMsg.includes('GEMINI_TIMEOUT');

    if (is429) {
      console.warn('[AI] Gemini quota limit reached (429) — using experiment fallback');
      return { success: false, error: 'QUOTA_EXCEEDED', isQuotaError: true };
    }

    if ((is503 || isTimeout || errMsg.includes('FETCH_ERROR')) && !is429) {
      console.warn(`[AI] Gemini transient error (${isTimeout ? 'Timeout' : '503/Network'}) — attempting 1 quick retry in 300ms...`);
      await new Promise(r => setTimeout(r, 300));
      try {
        return await executeOnce();
      } catch (retryErr) {
        const retryMsg = String(retryErr?.message || '');
        console.warn(`[AI] Gemini retry failed — using experiment fallback`);
        return { success: false, error: retryMsg, isUnavailable: true };
      }
    }

    console.warn(`[AI] Gemini call error — using experiment fallback`);
    return { success: false, error: errMsg };
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Language Instructions
// ─────────────────────────────────────────────────────────────────────────────
const LANGUAGE_INSTRUCTIONS = {
  en:       'Respond entirely in clear, formal English suitable for science students.',
  hi:       'पूरी तरह हिंदी (देवनागरी) में उत्तर दें। वैज्ञानिक सूत्रों और इकाइयों (सूत्र, इकाइयाँ, मान) को सही संदर्भ में रखें।',
  mr:       'संपूर्ण उत्तर मराठीत (देवनागरी) द्या। वैज्ञानिक सूत्रे आणि एकके (सूत्र, एकके, मूल्ये) योग्य संदर्भात ठेवा.',
  hinglish: 'Respond strictly in natural Hinglish using Roman Hindi mixed with English scientific terminology (e.g. "Is experiment mein Force change karne par acceleration affect hota hai...").',
};

// ─────────────────────────────────────────────────────────────────────────────
// Universal Experiment Context Normalizer
// ─────────────────────────────────────────────────────────────────────────────
export const normalizeExperimentContext = (context = {}) => {
  const experiment = context.experiment || {};
  const simulation = context.simulation || {};
  const student = context.student || {};

  const id = experiment.id || experiment._id || null;
  const title = experiment.title || experiment.name || null;
  const subject = experiment.subject || 'Science';
  const topic = experiment.topic || experiment.title || 'Laboratory Investigation';
  const difficulty = experiment.difficulty || 'Medium';
  const objective = experiment.objective || 'Investigate experimental principles and quantitative relationships through interactive simulation.';
  const theory = experiment.theory || 'Empirical scientific principles govern the observed relationships between measured variables in this laboratory investigation.';
  const formula = experiment.formula || experiment.equation || null;
  const procedure = Array.isArray(experiment.procedure) ? experiment.procedure : (typeof experiment.procedure === 'string' && experiment.procedure.trim() ? [experiment.procedure] : []);
  const currentStep = experiment.currentStep != null ? experiment.currentStep : 1;

  const rawParams = Array.isArray(simulation.parameters) ? simulation.parameters : (Array.isArray(experiment.parameters) ? experiment.parameters : []);
  const parameters = rawParams.map(p => ({
    id: p.id || String(p.name || 'param').toLowerCase().replace(/\s+/g, '_'),
    name: p.name || 'Parameter',
    value: p.value != null ? p.value : (p.defaultValue != null ? p.defaultValue : 1),
    unit: p.unit || '',
    min: p.min,
    max: p.max
  }));

  const derived = (simulation.derived && typeof simulation.derived === 'object') ? simulation.derived : {};
  const observations = Array.isArray(simulation.observations)
    ? simulation.observations
    : (typeof simulation.observations === 'string' && simulation.observations.trim() ? [simulation.observations] : []);

  return {
    id,
    title,
    subject,
    topic,
    difficulty,
    objective,
    theory,
    formula,
    procedure,
    currentStep,
    parameters,
    derived,
    observations,
    isRunning: Boolean(simulation.isRunning),
    student: {
      name: student.name || 'Student',
      level: student.level || 'intermediate',
      performance: student.performance || {}
    }
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// System Prompt Builder
// ─────────────────────────────────────────────────────────────────────────────
const buildSystemPrompt = (language = 'en') => {
  const langInstruction = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.en;

  return `You are ViksitAI, an expert science lab tutor for Indian high school and college students.
You work inside ViksitLab — a virtual science laboratory platform.

LANGUAGE RULE: ${langInstruction}

CRITICAL ARCHITECTURE INSTRUCTIONS:
1. You are the AI tutor for the student's CURRENTLY ACTIVE virtual laboratory experiment.
2. Use ONLY the supplied experiment context and live simulation state.
3. Understand the experiment's actual subject, theory, variables, equations, parameters and observations.
4. Answer the student's question specifically for the active experiment.
5. NEVER assume the active experiment is any specific hardcoded physics experiment.
6. NEVER mention information from another experiment.
7. NEVER invent simulation parameter values or experimental results not supplied in the context.
8. TEACH using the Socratic method — ask guiding questions that lead students to discover answers themselves.
9. Be CONCISE in chat mode: 2 to 4 sentences maximum.
10. voiceText must be plain speech — no formulas, no symbols, no markdown. Write it as you would say it aloud.`;
};

// ─────────────────────────────────────────────────────────────────────────────
// Experiment Context Formatter
// ─────────────────────────────────────────────────────────────────────────────
const formatExperimentContext = (experiment, simulation) => {
  if (!experiment && !simulation) return '';

  const normCtx = normalizeExperimentContext({ experiment, simulation });
  let ctx = '\n--- CURRENT LAB CONTEXT ---';

  ctx += `
Experiment ID: ${normCtx.id || 'unspecified'}
Experiment:    ${normCtx.title || 'Unknown'}
Subject:       ${normCtx.subject || 'Unknown'}
Difficulty:    ${normCtx.difficulty || 'Unknown'}
Objective:     ${normCtx.objective || 'Not provided'}
Theory:        ${normCtx.theory || 'Not provided'}
Formula:       ${normCtx.formula || 'Not provided'}
Current Step:  ${normCtx.currentStep}`;

  if (normCtx.procedure.length > 0) {
    ctx += `\nProcedure:\n${normCtx.procedure.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}`;
  }

  ctx += `\n\nSimulation Status: ${normCtx.isRunning ? 'Running' : 'Stopped'}`;

  if (normCtx.parameters.length > 0) {
    ctx += `\nLive Parameters:\n${normCtx.parameters.map(p => `  - ${p.name}: ${p.value} ${p.unit || ''}`).join('\n')}`;
  }

  const derivedEntries = Object.entries(normCtx.derived).filter(([k]) => k !== 'unit');
  if (derivedEntries.length > 0) {
    const unit = normCtx.derived.unit || '';
    ctx += `\nDerived / Computed Values:\n${derivedEntries.map(([k, v]) => `  - ${k}: ${v} ${unit}`).join('\n')}`;
  }

  if (normCtx.observations.length > 0) {
    ctx += `\nStudent Observations: "${normCtx.observations.join('; ')}"`;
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
// DYNAMIC FALLBACK RESPONSE GENERATORS (ZERO HARDCODED EXPERIMENTS)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Universal dynamic fallback chat generator
 */
const fallbackChatResponse = (message = '', context = {}, language = 'en') => {
  const normCtx = normalizeExperimentContext(context);
  const { title, subject, formula, theory, objective, parameters, derived } = normCtx;

  if (!normCtx.id && !normCtx.title) {
    return {
      type: 'chat',
      reply: 'Experiment context unavailable. Please reopen the experiment.',
      voiceText: 'Experiment context unavailable. Please reopen the experiment.',
      language,
      suggestedPrompts: [],
      isFallback: true
    };
  }

  const expTitle = title || 'Virtual Science Experiment';
  const paramStrings = parameters.map(p => `${p.name} = ${p.value} ${p.unit}`.trim());
  const paramSummary = paramStrings.length > 0 ? paramStrings.join(', ') : 'Live parameters active';

  const derivedEntries = Object.entries(derived).filter(([k]) => k !== 'unit');
  const derivedUnit = derived.unit || '';
  const derivedSummary = derivedEntries.map(([k, v]) => `${k} = ${v} ${derivedUnit}`.trim()).join(', ');

  const msgLower = (message || '').toLowerCase();
  let queryRelevance = '';

  // Integrate relevant theoretical points if mentioned in student query
  if (msgLower.includes('metaphase') || msgLower.includes('stage') || msgLower.includes('phase')) {
    queryRelevance = ` During stages of ${expTitle}, chromosomes align at the equatorial plate before chromatid separation.`;
  } else if (msgLower.includes('neutral') || msgLower.includes('endpoint') || msgLower.includes('equivalence') || msgLower.includes('titrat') || msgLower.includes('ph') || msgLower.includes('acid') || msgLower.includes('base')) {
    queryRelevance = ` In ${expTitle}, the equivalence neutralisation point is reached when moles of acid equal moles of base (M1*V1 = M2*V2).`;
  } else if (msgLower.includes('light') || msgLower.includes('photosynthesis') || msgLower.includes('co2')) {
    queryRelevance = ` In ${expTitle}, light intensity and CO2 concentration directly govern the rate of photosynthetic oxygen production.`;
  }

  let reply = '';
  let voiceText = '';

  if (language === 'hi') {
    reply = `${expTitle} (${subject}) में, वर्तमान स्थिति: ${paramSummary}।${derivedSummary ? ` गणना परिणाम: ${derivedSummary}।` : ''}${formula ? ` सूत्र: ${formula}।` : ''}${queryRelevance ? ` ${queryRelevance}` : ''} ${theory.slice(0, 120)}...`;
    voiceText = `${expTitle} में, वर्तमान स्थिति ${paramSummary}। ${derivedSummary ? `गणना परिणाम ${derivedSummary}।` : ''}${queryRelevance || ''}`;
  } else if (language === 'mr') {
    reply = `${expTitle} (${subject}) प्रयोगामध्ये, सद्य स्थिती: ${paramSummary} आहे.${derivedSummary ? ` गणना मूल्य: ${derivedSummary} आहे.` : ''}${formula ? ` नियम / सूत्र: ${formula} लागू होते.` : ''}${queryRelevance ? ` ${queryRelevance}` : ''} ${theory.slice(0, 120)}...`;
    voiceText = `${expTitle} प्रयोगामध्ये, सद्य स्थिती ${paramSummary}. ${derivedSummary ? `गणना मूल्य ${derivedSummary}.` : ''}${queryRelevance || ''}`;
  } else if (language === 'hinglish') {
    reply = `${expTitle} (${subject}) mein current simulation state ${paramSummary} hai.${derivedSummary ? ` Computed output ${derivedSummary} hai.` : ''}${formula ? ` Formula: ${formula}.` : ''}${queryRelevance ? ` ${queryRelevance}` : ''} ${theory.slice(0, 120)}...`;
    voiceText = `${expTitle} mein current state ${paramSummary} hai. ${derivedSummary ? `Computed output ${derivedSummary} hai.` : ''}${queryRelevance || ''}`;
  } else {
    reply = `In ${expTitle} (${subject}), with live parameters [${paramSummary}]${derivedSummary ? `, the resulting output is [${derivedSummary}]` : ''}.${formula ? ` Governing principle: ${formula}.` : ''}${queryRelevance} ${theory.slice(0, 140)}...`;
    voiceText = `In ${expTitle}, with ${paramSummary}${derivedSummary ? `, output is ${derivedSummary}` : ''}.${queryRelevance || ''}`;
  }

  const suggestedPrompts = [];
  if (formula) suggestedPrompts.push(`Explain the formula ${formula}`);
  if (parameters.length > 0) suggestedPrompts.push(`How does ${parameters[0].name} affect the results?`);
  if (parameters.length > 1) suggestedPrompts.push(`What happens if ${parameters[1].name} changes?`);
  suggestedPrompts.push(`What is the objective of ${expTitle}?`);

  return {
    type: 'chat',
    reply,
    voiceText: voiceText.replace(/[*#`$\\]/g, ''),
    language,
    suggestedPrompts: suggestedPrompts.slice(0, 3),
    isFallback: true
  };
};

/**
 * Universal dynamic Socratic hint generator (Levels 1 to 4)
 */
const fallbackHintResponse = (level = 1, language = 'en', context = {}) => {
  const normCtx = normalizeExperimentContext(context);
  const { title, formula, theory, objective, parameters, derived } = normCtx;

  if (!normCtx.id && !normCtx.title) {
    return {
      type: 'hint',
      hint: 'Experiment context unavailable. Please reopen the experiment.',
      level,
      nudge: 'Please reopen the experiment.',
      voiceText: 'Experiment context unavailable.',
      language,
      isFallback: true
    };
  }

  const expTitle = title || 'this experiment';
  const paramList = parameters.map(p => `${p.name} = ${p.value} ${p.unit}`.trim()).join(', ');
  const derivedList = Object.entries(derived).filter(([k]) => k !== 'unit').map(([k, v]) => `${k} = ${v} ${derived.unit || ''}`.trim()).join(', ');

  const hintsByLevel = {
    1: {
      en: `Observe the live simulation in ${expTitle}. Notice how changing parameter values affects the output. What trend do you observe?`,
      hi: `${expTitle} में सिमुलेशन का निरीक्षण करें। पैरामीटर बदलने पर आउटपुट में क्या बदलाव होता है, ध्यान दें।`,
      mr: `${expTitle} मधील सिमुलेशनचे निरीक्षण करा. घटक बदलल्यास निकालावर काय परिणाम होतो ते पाहा.`,
      hinglish: `${expTitle} mein live simulation observe karein. Parameters change karne par output kaise change hota hai, note karein.`
    },
    2: {
      en: formula ? `Recall the scientific relationship: ${formula}. Identify which variable is independent and which is dependent.` : `Focus on the core concept: ${theory.slice(0, 100)}...`,
      hi: formula ? `वैज्ञानिक सूत्र याद करें: ${formula}। कौन सा चर स्वतंत्र है और कौन सा आश्रित है, पहचानें।` : `मूल सिद्धांत पर ध्यान दें: ${theory.slice(0, 100)}...`,
      mr: formula ? `वैज्ञानिक सूत्र लक्षात घ्या: ${formula}. कोणता घटक स्वतंत्र आणि कोणता अवलंबित आहे ते ओळखा.` : `मूलभूत सिद्धांतावर लक्ष द्या: ${theory.slice(0, 100)}...`,
      hinglish: formula ? `Scientific formula recall karein: ${formula}. Kaunsa variable independent hai aur kaunsa dependent hai note karein.` : `Main theory par focus karein: ${theory.slice(0, 100)}...`
    },
    3: {
      en: `Use your current live parameters: [${paramList || 'observed inputs'}]. Substitute these numbers into the experimental relationship.`,
      hi: `वर्तमान पैरामीटर्स का उपयोग करें: [${paramList || 'मान'}]। इन संख्याओं को सूत्र में रखें।`,
      mr: `सध्याचे घटक मूल्य वापरा: [${paramList || 'मूल्य'}]. या संख्या सूत्रात मांडून पाहा.`,
      hinglish: `Apne current parameters use karein: [${paramList || 'inputs'}]. In values ko formula mein substitute karke dekhein.`
    },
    4: {
      en: `Step-by-step analysis: With parameters [${paramList || 'values'}]${derivedList ? `, the resulting value is [${derivedList}]` : ''}.${formula ? ` Applying ${formula} directly confirms this quantitative relationship.` : ''}`,
      hi: `चरणबद्ध विश्लेषण: पैरामीटर्स [${paramList}] के साथ${derivedList ? ` परिणाम [${derivedList}] है` : ''}।${formula ? ` सूत्र ${formula} लागू करने पर यह सत्यापित होता है।` : ''}`,
      mr: `टप्प्याटप्प्याने विश्लेषण: [${paramList}] मूल्यांसह${derivedList ? ` निकाल [${derivedList}] मिळतो` : ''}.${formula ? ` ${formula} सूत्र वापरून हा संबंध स्पष्ट होतो.` : ''}`,
      hinglish: `Step-by-step analysis: Parameters [${paramList}] ke saath${derivedList ? ` output [${derivedList}] hai` : ''}.${formula ? ` Formula ${formula} apply karne par exact relationship milti hai.` : ''}`
    }
  };

  const selectedLang = ['en', 'hi', 'mr', 'hinglish'].includes(language) ? language : 'en';
  const hintText = hintsByLevel[level]?.[selectedLang] || hintsByLevel[1][selectedLang];

  return {
    type: 'hint',
    hint: hintText,
    level,
    nudge: `Reflect on the scientific principles of ${expTitle}.`,
    voiceText: hintText.replace(/[*#`$\\]/g, ''),
    language,
    isFallback: true
  };
};

/**
 * Universal dynamic quiz generator
 */
const fallbackQuizResponse = (experiment = {}, simulation = {}, config = {}, language = 'en') => {
  const normCtx = normalizeExperimentContext({ experiment, simulation });
  const { title, subject, formula, theory, objective, difficulty, parameters, derived } = normCtx;

  if (!normCtx.id && !normCtx.title) {
    return {
      type: 'quiz',
      experimentTitle: 'Lab Quiz Unavailable',
      difficulty: 'medium',
      questionCount: 0,
      language,
      questions: [],
      isFallback: true
    };
  }

  const expTitle = title || 'Virtual Science Experiment';
  const questions = [];

  // Q1: Conceptual Understanding
  questions.push({
    id: 'q1',
    question: `What is the primary scientific objective and conceptual purpose of ${expTitle}?`,
    type: 'conceptual',
    options: [
      { id: 'A', text: objective },
      { id: 'B', text: 'To observe random fluctuations without quantitative measurement or control.' },
      { id: 'C', text: 'To alter fundamental physical constants arbitrarily during simulation.' },
      { id: 'D', text: 'To record qualitative visual effects without systematic data verification.' }
    ],
    correctOptionId: 'A',
    correctAnswer: objective,
    explanation: `The foundational objective of this laboratory investigation is: ${objective}`,
    hint: `Review the laboratory objective statement for ${expTitle}.`,
    difficulty: difficulty || 'medium',
    concept: `${expTitle} — Scientific Objective`
  });

  // Q2: Numerical / Governing Equation
  const formulaText = formula || `Governing Relationship of ${expTitle}`;
  questions.push({
    id: 'q2',
    question: `Which fundamental mathematical formula or governing equation applies directly to ${expTitle}?`,
    type: 'numerical',
    options: [
      { id: 'A', text: formulaText },
      { id: 'B', text: 'E = mc³ + 2x' },
      { id: 'C', text: 'PV = nRT / (1 + sin(θ))' },
      { id: 'D', text: 'λ = h / (2π * c²)' }
    ],
    correctOptionId: 'A',
    correctAnswer: formulaText,
    explanation: `In ${expTitle}, the quantitative theoretical model is governed by: ${formulaText}.`,
    hint: `Recall the theoretical formula displayed in the laboratory interface.`,
    difficulty: difficulty || 'medium',
    concept: `${expTitle} — Mathematical Law`
  });

  // Q3: Variable Relationship & Sensitivity
  if (parameters.length > 0) {
    const p1 = parameters[0];
    questions.push({
      id: 'q3',
      question: `In this simulation, what physical property does the control parameter "${p1.name}" represent?`,
      type: 'variable_relationship',
      options: [
        { id: 'A', text: `An active experimental control variable measured in ${p1.unit || 'standard units'}.` },
        { id: 'B', text: 'An unmeasured ambient background constant.' },
        { id: 'C', text: 'The total elapsed clock time of the digital simulation.' },
        { id: 'D', text: 'A fixed calibration error with no physical bearing.' }
      ],
      correctOptionId: 'A',
      correctAnswer: `An active experimental control variable measured in ${p1.unit || 'standard units'}.`,
      explanation: `${p1.name} is an active control variable measured in ${p1.unit || 'standard units'} used to modulate system behavior in ${expTitle}.`,
      hint: `Check the parameter name and units in the control panel.`,
      difficulty: difficulty || 'medium',
      concept: `${p1.name} Identification`
    });
  } else {
    questions.push({
      id: 'q3',
      question: `How do controlled variables maintain scientific validity in ${expTitle}?`,
      type: 'variable_relationship',
      options: [
        { id: 'A', text: 'By isolating individual parameters so direct cause-and-effect can be measured.' },
        { id: 'B', text: 'By setting all variables to zero simultaneously.' },
        { id: 'C', text: 'By preventing students from modifying any simulation settings.' },
        { id: 'D', text: 'By altering sensor calibration after every data point.' }
      ],
      correctOptionId: 'A',
      correctAnswer: 'By isolating individual parameters so direct cause-and-effect can be measured.',
      explanation: 'Controlling variables ensures that changes in the dependent variable are strictly caused by the manipulated independent variable.',
      hint: 'Think about the scientific principle of single-variable isolation.',
      difficulty: difficulty || 'medium',
      concept: `${expTitle} — Controlled Variables`
    });
  }

  // Q4: Prediction / Proportionality
  if (parameters.length >= 2) {
    const p1 = parameters[0];
    const p2 = parameters[1];
    questions.push({
      id: 'q4',
      question: `If "${p1.name}" is doubled while holding "${p2.name}" constant, what theoretical change is predicted in ${expTitle}?`,
      type: 'prediction',
      options: [
        { id: 'A', text: 'The system response changes proportionally according to the governing equation.' },
        { id: 'B', text: 'The simulation halts immediately due to state saturation.' },
        { id: 'C', text: 'The output resets to zero with no transition state.' },
        { id: 'D', text: 'All other parameters automatically double in response.' }
      ],
      correctOptionId: 'A',
      correctAnswer: 'The system response changes proportionally according to the governing equation.',
      explanation: `Systematic adjustment of ${p1.name} under constant ${p2.name} produces predictable mathematical changes in output.`,
      hint: `Look at how ${p1.name} is related to the output in the governing equation.`,
      difficulty: difficulty || 'medium',
      concept: `${expTitle} — State Prediction`
    });
  } else {
    questions.push({
      id: 'q4',
      question: `What is the expected quantitative effect of systematically increasing the primary control parameter in ${expTitle}?`,
      type: 'prediction',
      options: [
        { id: 'A', text: 'A continuous, predictable shift in the calculated derived outputs.' },
        { id: 'B', text: 'A purely random distribution of output readings.' },
        { id: 'C', text: 'No change whatsoever regardless of input magnitude.' },
        { id: 'D', text: 'Instantaneous non-reproducible chaotic drift.' }
      ],
      correctOptionId: 'A',
      correctAnswer: 'A continuous, predictable shift in the calculated derived outputs.',
      explanation: 'Deterministic physical and chemical equations produce consistent, repeatable output curves.',
      hint: 'Recall deterministic scientific modeling.',
      difficulty: difficulty || 'medium',
      concept: `${expTitle} — Quantitative Prediction`
    });
  }

  // Q5: Observation & Real-World Application
  questions.push({
    id: 'q5',
    question: `How do the observations recorded in ${expTitle} translate to real-world scientific applications?`,
    type: 'observation_application',
    options: [
      { id: 'A', text: `They provide empirical verification of theoretical principles (${theory.slice(0, 90)}...).` },
      { id: 'B', text: 'They only apply within synthetic digital laboratory environments.' },
      { id: 'C', text: 'They demonstrate that physical laws vary arbitrarily between laboratories.' },
      { id: 'D', text: 'They indicate that mathematical modeling is unnecessary in experimental science.' }
    ],
    correctOptionId: 'A',
    correctAnswer: `They provide empirical verification of theoretical principles (${theory.slice(0, 90)}...).`,
    explanation: `Laboratory measurements validate theoretical hypotheses and prepare students for industrial and academic research.`,
    hint: `Consider how lab simulations mirror physical world phenomena.`,
    difficulty: difficulty || 'medium',
    concept: `${expTitle} — Practical Application`
  });

  const selectedQuestions = questions.slice(0, 5);

  return {
    type: 'quiz',
    experimentTitle: expTitle,
    difficulty: difficulty || 'medium',
    questionCount: selectedQuestions.length,
    language,
    questions: selectedQuestions,
    isFallback: true
  };
};

/**
 * Universal dynamic quiz answer evaluation generator
 */
const fallbackEvaluationResponse = (question = {}, studentAnswer = '', language = 'en') => {
  let correctAnsText = '';
  if (typeof question.correctAnswer === 'string' && question.correctAnswer.trim()) {
    correctAnsText = question.correctAnswer;
  } else if (question.correctOptionId && Array.isArray(question.options)) {
    const matched = question.options.find(o => (typeof o === 'object' ? o.id : o) === question.correctOptionId);
    correctAnsText = typeof matched === 'object' ? matched.text : (matched || '');
  } else if (Array.isArray(question.options) && question.options.length > 0) {
    const first = question.options[0];
    correctAnsText = typeof first === 'object' ? first.text : String(first);
  } else {
    correctAnsText = 'Nominal Principle';
  }

  const sAns = (studentAnswer || '').trim().toLowerCase();
  const cAns = (correctAnsText || '').trim().toLowerCase();
  const optIdMatch = question.correctOptionId && sAns === String(question.correctOptionId).toLowerCase();

  const isCorrect = Boolean(
    sAns && (
      sAns === cAns ||
      optIdMatch ||
      (cAns.length > 5 && sAns.includes(cAns)) ||
      (sAns.length > 5 && cAns.includes(sAns))
    )
  );

  return {
    type: 'evaluation',
    isCorrect,
    correct: isCorrect,
    score: isCorrect ? 1 : 0,
    feedback: isCorrect
      ? 'Great job! Your answer is correct and reflects an accurate understanding of the concept.'
      : `Not quite. The correct answer is "${correctAnsText}". Review the underlying principles.`,
    correctAnswer: correctAnsText,
    explanation: question.explanation || 'Scientific principles establish direct mathematical and empirical relationships.',
    conceptGap: isCorrect ? null : (question.concept || 'Application of experimental principles'),
    hint: isCorrect ? null : (question.hint || 'Review the core formula and definitions.'),
    voiceText: isCorrect
      ? 'Great job! Your answer is correct.'
      : `Incorrect. The correct answer is ${correctAnsText}.`,
    language,
    isFallback: true
  };
};

/**
 * Universal dynamic student performance analysis generator
 */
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

  if (strengths.length === 0 && avgScore >= 75) strengths.push('General Laboratory Principles');
  if (weakTopics.length === 0 && avgScore < 70) weakTopics.push('Quantitative Problem Solving');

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

/**
 * Universal dynamic lab report generator
 */
const fallbackLabReportResponse = (experiment = {}, simulation = {}, student = {}, language = 'en') => {
  const normCtx = normalizeExperimentContext({ experiment, simulation, student });
  const { title, subject, objective, theory, formula, procedure, parameters, derived, observations } = normCtx;

  if (!normCtx.id && !normCtx.title) {
    return {
      type: 'report',
      title: 'Lab Report Unavailable',
      objective: 'Experiment context unavailable. Please reopen the experiment.',
      theory: 'Experiment context unavailable. Please reopen the experiment.',
      formula: 'N/A',
      variables: { independent: [], dependent: [], controlled: [] },
      setup: 'N/A',
      procedure: ['Experiment context unavailable. Please reopen the experiment.'],
      observations: ['N/A'],
      observationTable: [],
      parameters: ['N/A'],
      calculations: ['N/A'],
      results: ['N/A'],
      analysis: 'N/A',
      errors: ['N/A'],
      conclusion: 'Experiment context unavailable. Please reopen the experiment.',
      learningSummary: 'Experiment context unavailable. Please reopen the experiment.',
      aiLearningAnalysis: { score: 'N/A', accuracy: 'N/A', strengths: [], recommendations: [] },
      voiceText: 'Experiment context unavailable. Please reopen the experiment.',
      language,
      isFallback: true
    };
  }

  const expTitle = title || 'Science Experiment Report';
  const studentName = student.name || 'Student';

  const formattedParams = parameters.length > 0
    ? parameters.map(p => `${p.name}: ${p.value} ${p.unit}`.trim())
    : ['Standard laboratory state recorded'];

  // Observation Table
  const observationTable = parameters.map(p => ({
    parameter: p.name,
    value: String(p.value),
    unit: p.unit || 'units',
    status: 'Nominal'
  }));

  const derivedEntries = Object.entries(derived).filter(([k]) => k !== 'unit');
  const derivedUnit = derived.unit || '';
  derivedEntries.forEach(([k, v]) => {
    observationTable.push({
      parameter: k.charAt(0).toUpperCase() + k.slice(1),
      value: String(v),
      unit: derivedUnit,
      status: 'Computed'
    });
  });

  const formattedObs = observations.length > 0
    ? observations
    : [
        `Live parameter state verified: ${formattedParams.join(', ')}`,
        `System response reached steady state in ${expTitle}`
      ];

  const calculations = [];
  if (formula) {
    calculations.push(`1. Governing Model Equation: ${formula}`);
  }
  if (parameters.length > 0) {
    calculations.push(`2. Parameter Substitution: ${formattedParams.join('; ')}`);
  }
  if (derivedEntries.length > 0) {
    derivedEntries.forEach(([k, v]) => {
      calculations.push(`3. Computed ${k}: ${v} ${derivedUnit}`);
    });
  } else {
    calculations.push(`3. System equilibrium confirmed across telemetry channels.`);
  }

  const results = derivedEntries.length > 0
    ? derivedEntries.map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)} = ${v} ${derivedUnit}`.trim())
    : [`Equilibrium state verified for ${expTitle}`];

  const variables = {
    independent: parameters.slice(0, 1).map(p => `${p.name} (${p.unit || 'units'})`),
    dependent: derivedEntries.map(([k]) => `${k} (${derivedUnit})`),
    controlled: parameters.slice(1).map(p => `${p.name} (${p.unit || 'units'})`)
  };

  const setup = `Digital interactive 3D laboratory apparatus for ${expTitle} (${subject}), calibrated with real-time mathematical simulation solvers.`;
  const analysis = `Experimental data demonstrates direct mathematical coherence with theoretical principles governing ${expTitle}. Parameter variation verified predicted physical/chemical system responses without divergence.`;
  const errors = [
    'Digital sampling resolution and virtual sensor quantization tolerance',
    'Idealized simulation assumptions versus real-world environmental fluctuations'
  ];
  const conclusion = `The experimental objective "${objective}" was successfully verified through quantitative virtual simulation of ${expTitle}.`;
  const learningSummary = `Verified the core scientific principles of ${expTitle} (${subject}). Demonstrated quantitative application of ${formula || 'theoretical laws'}.`;

  const aiLearningAnalysis = {
    evaluatedExperiment: expTitle,
    studentName,
    readinessLevel: 'Proficient',
    conceptStrengths: [`Mathematical modeling of ${expTitle}`, 'Empirical observation analysis'],
    recommendations: [`Perform hard difficulty parameter sweeps in ${expTitle}`, 'Compare results with real-world physical lab equipment']
  };

  return {
    type: 'report',
    title: expTitle,
    subject: subject || 'Science',
    studentName,
    date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }),
    objective,
    theory,
    formula: formula || 'Empirical Quantitative Relationship',
    variables,
    setup,
    procedure: procedure.length > 0 ? procedure : [
      '1. Initialise simulation parameters in the control panel.',
      '2. Observe system response and HUD telemetry readings.',
      '3. Record observations and verify theoretical relationships.'
    ],
    parameters: formattedParams,
    observations: formattedObs,
    observationTable,
    calculations,
    results,
    analysis,
    errors,
    conclusion,
    learningSummary,
    aiLearningAnalysis,
    voiceText: `Lab report for ${expTitle} generated. Objective: ${objective.slice(0, 100)}.`,
    language,
    isFallback: true
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// Intent Classifier
// ─────────────────────────────────────────────────────────────────────────────
export const classifyIntent = (message) => {
  const m = (message || '').toLowerCase();
  if (m.includes('hint') || m.includes('help me') || m.includes('stuck') || m.includes('संकेत') || m.includes('मदत'))
    return 'HINT';
  if (m.includes('quiz') || m.includes('test') || m.includes('question') || m.includes('mcq') || m.includes('प्रश्न'))
    return 'QUIZ';
  if (m.includes('report') || m.includes('summary') || m.includes('export') || m.includes('अहवाल') || m.includes('रिपोर्ट'))
    return 'LAB_REPORT';
  if (m.includes('calculate') || m.includes('value') || m.includes('formula') || m.includes('what is') || m.includes('सूत्र') || m.includes('गणना'))
    return 'CALCULATION';
  return 'EXPLANATION';
};

export const createActivityEvent = (eventType, context = {}, extra = {}) => {
  const normCtx = normalizeExperimentContext(context);
  return {
    eventType,
    timestamp: new Date().toISOString(),
    experimentId: normCtx.id || 'unspecified_lab',
    experimentTitle: normCtx.title || 'Laboratory Investigation',
    subject: normCtx.subject || 'Science',
    studentLevel: normCtx.student?.level || 'intermediate',
    ...extra
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 1: Generate Chat Response
// ─────────────────────────────────────────────────────────────────────────────
export const generateChatResponse = async (message, context = {}, history = [], language = 'en') => {
  const normCtx = normalizeExperimentContext(context);

  console.log('[AI_CONTEXT]', {
    experimentId: normCtx.id || 'unspecified_lab',
    title: normCtx.title || 'Unknown',
    subject: normCtx.subject,
    formula: normCtx.formula,
    parameters: normCtx.parameters.map(p => `${p.name}=${p.value}${p.unit ? ` ${p.unit}` : ''}`),
    derived: normCtx.derived
  });

  console.log('[AI_REQUEST]', {
    query: message,
    language
  });

  if (!normCtx.id && !normCtx.title) {
    const intent = classifyIntent(message);
    const unavail = fallbackChatResponse(message, context, language);
    console.log('[AI_RESPONSE]', {
      experimentId: null,
      title: 'Context Unavailable',
      status: 'context_required'
    });
    return {
      ...unavail,
      intent,
      contextUsed: false,
      activityEvent: createActivityEvent('AI_CHAT', context, {
        intent,
        language,
        question: message,
        responseSummary: unavail.reply,
        usedLiveContext: false,
        isFallback: true
      })
    };
  }

  if (!flashModel) {
    const fallback = fallbackChatResponse(message, context, language);
    const intent = classifyIntent(message);
    console.log('[AI_RESPONSE]', {
      experimentId: normCtx.id,
      title: normCtx.title,
      status: 'fallback_active'
    });
    return {
      ...fallback,
      intent,
      contextUsed: true,
      activityEvent: createActivityEvent('AI_CHAT', context, {
        intent,
        language,
        question: message,
        responseSummary: fallback.reply.slice(0, 150),
        usedLiveContext: true,
        isFallback: true
      })
    };
  }

  const systemPrompt    = buildSystemPrompt(language);
  const experimentBlock = formatExperimentContext(context.experiment, context.simulation);
  const historyBlock    = formatHistory(history);

  const studentBlock = normCtx.student
    ? `\nStudent Name: ${normCtx.student.name || 'Student'}
Performance Summary: ${JSON.stringify(normCtx.student.performance || {})}`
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

  const gemRes = await safeGeminiGenerate(flashModel, fullPrompt, { timeoutMs: 4000 });
  if (!gemRes.success) {
    const fallback = fallbackChatResponse(message, context, language);
    const intent = classifyIntent(message);
    console.log('[AI_RESPONSE]', {
      experimentId: normCtx.id,
      title: normCtx.title,
      status: 'gemini_fallback'
    });
    return {
      ...fallback,
      intent,
      contextUsed: true,
      activityEvent: createActivityEvent('AI_CHAT', context, {
        intent,
        language,
        question: message,
        responseSummary: fallback.reply.slice(0, 150),
        usedLiveContext: true,
        isFallback: true
      })
    };
  }

  try {
    const raw = gemRes.text;
    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
      console.warn('[AI] JSON parse failed for chat response. Using fallback.');
      return fallbackChatResponse(message, context, language);
    }

    const intent = classifyIntent(message);
    const replyText = parsed.reply || 'I could not generate a response. Please try again.';

    console.log('[AI_RESPONSE]', {
      experimentId: normCtx.id,
      title: normCtx.title,
      status: 'gemini_success'
    });

    return {
      type:            'chat',
      reply:           replyText,
      confidence:      parsed.confidence || 'medium',
      relatedConcept:  parsed.relatedConcept || null,
      suggestedPrompts: Array.isArray(parsed.suggestedPrompts) ? parsed.suggestedPrompts : [],
      voiceText:       parsed.voiceText || replyText,
      language:        parsed.language || language,
      intent,
      contextUsed:     true,
      activityEvent:   createActivityEvent('AI_CHAT', context, {
        intent,
        language,
        question:        message,
        responseSummary: replyText.slice(0, 150),
        usedLiveContext: true,
        isFallback:      false,
      }),
    };
  } catch (error) {
    return fallbackChatResponse(message, context, language);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 2: Generate Socratic Hint
// ─────────────────────────────────────────────────────────────────────────────
export const generateHintResponse = async (
  currentInput = '',
  context = {},
  history = [],
  level = 1,
  language = 'en'
) => {
  const normCtx = normalizeExperimentContext(context);
  const clampedLevel = Math.min(Math.max(parseInt(level, 10) || 1, 1), 4);

  if (!normCtx.id && !normCtx.title) {
    return fallbackHintResponse(clampedLevel, language, context);
  }

  if (!flashModel) {
    return fallbackHintResponse(clampedLevel, language, context);
  }

  const systemPrompt    = buildSystemPrompt(language);
  const experimentBlock = formatExperimentContext(context.experiment, context.simulation);
  const historyBlock    = formatHistory(history);

  const levelDescriptions = {
    1: 'Level 1 (Nudge): A gentle observation prompt. Encourage the student to look at a specific variable in the simulation.',
    2: 'Level 2 (Conceptual Clue): Mention the scientific relationship or formula by name, but do not solve anything.',
    3: 'Level 3 (Setup): Show how to set up the equation using their active parameters, but leave the final calculation to them.',
    4: 'Level 4 (Step-by-step): Walk through the full reasoning step by step, ending with a verification question.',
  };

  const outputSchema = `{
  "type": "hint",
  "hint": "<the hint text matching the requested level>",
  "level": ${clampedLevel},
  "nudge": "<a short 1-sentence thought prompt for the student>",
  "voiceText": "<hint rewritten as plain spoken words — no symbols, no formulas, no markdown>",
  "language": "${language}"
}`;

  const fullPrompt = `${systemPrompt}
${experimentBlock}${historyBlock}

HINT LEVEL REQUESTED: ${levelDescriptions[clampedLevel]}
STUDENT'S CURRENT INPUT: "${currentInput || 'I am stuck and need help.'}"

Respond with a JSON object in EXACTLY this structure (no extra keys, no markdown fences):
${outputSchema}`;

  const gemRes = await safeGeminiGenerate(flashModel, fullPrompt, { timeoutMs: 4000 });
  if (!gemRes.success) {
    return fallbackHintResponse(clampedLevel, language, context);
  }

  try {
    const raw = gemRes.text;
    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
      return fallbackHintResponse(clampedLevel, language, context);
    }

    return {
      type:      'hint',
      hint:      parsed.hint || 'Observe the relationship between variables in the simulation.',
      level:     clampedLevel,
      nudge:     parsed.nudge || 'Think about what you are observing.',
      voiceText: parsed.voiceText || parsed.hint || '',
      language:  parsed.language || language,
    };
  } catch (error) {
    return fallbackHintResponse(clampedLevel, language, context);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 3: Generate Dynamic Quiz
// ─────────────────────────────────────────────────────────────────────────────
export const generateQuizResponse = async (
  experiment = {},
  simulation = {},
  config = {},
  language = 'en'
) => {
  const normCtx = normalizeExperimentContext({ experiment, simulation });

  if (!normCtx.id && !normCtx.title) {
    return {
      type: 'quiz',
      experimentTitle: 'Lab Quiz Unavailable',
      difficulty: 'medium',
      questionCount: 0,
      language,
      questions: [],
      isFallback: true
    };
  }

  const difficulty    = config.difficulty || normCtx.difficulty || 'medium';
  const questionCount = Math.min(Math.max(parseInt(config.questionCount, 10) || 5, 1), 10);

  if (!flashModel) {
    return fallbackQuizResponse(experiment, simulation, { difficulty, questionCount }, language);
  }

  const systemPrompt    = buildSystemPrompt(language);
  const experimentBlock = formatExperimentContext(experiment, simulation);

  const outputSchema = `{
  "type": "quiz",
  "experimentTitle": "${normCtx.title}",
  "difficulty": "${difficulty}",
  "questionCount": ${questionCount},
  "language": "${language}",
  "questions": [
    {
      "id": "q1",
      "question": "<the question text>",
      "type": "mcq",
      "options": ["<option A>", "<option B>", "<option C>", "<option D>"],
      "correctAnswer": "<must EXACTLY match one of the strings in the options array>",
      "explanation": "<detailed educational explanation of why this answer is correct>",
      "hint": "<a helpful Socratic hint for a student who gets stuck>",
      "difficulty": "${difficulty}",
      "concept": "<the specific concept tested>"
    }
  ]
}`;

  const fullPrompt = `${systemPrompt}
${experimentBlock}

TASK: Generate a ${questionCount}-question quiz for the experiment described above.
DIFFICULTY: ${difficulty}
TARGET LANGUAGE: ${language}

REQUIREMENTS:
1. Every question MUST be grounded in the active experiment above.
2. Mix conceptual, calculation, and observation-based questions.
3. Every MCQ question MUST have exactly 4 options.
4. "correctAnswer" MUST be an EXACT string match for one of the options.
5. Provide a helpful explanation and hint for each question.

Respond with a JSON object in EXACTLY this structure (no extra keys, no markdown fences):
${outputSchema}`;

  const gemRes = await safeGeminiGenerate(flashModel, fullPrompt, { timeoutMs: 4000 });
  if (!gemRes.success) {
    return fallbackQuizResponse(experiment, simulation, { difficulty, questionCount }, language);
  }

  try {
    const raw = gemRes.text;
    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
      return fallbackQuizResponse(experiment, simulation, { difficulty, questionCount }, language);
    }

    const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
    if (rawQuestions.length === 0) {
      return fallbackQuizResponse(experiment, simulation, { difficulty, questionCount }, language);
    }

    const sanitizedQuestions = rawQuestions.map((q, idx) => {
      const options = Array.isArray(q.options) && q.options.length >= 2 ? q.options : ['True', 'False'];
      const rawCorrect = q.correctAnswer;
      const matchedIdx = options.findIndex(opt => opt === rawCorrect || opt.trim().toLowerCase() === String(rawCorrect).trim().toLowerCase());
      const correctIdx = matchedIdx !== -1 ? matchedIdx : 0;
      const correctAnswer = options[correctIdx];

      return {
        id:            q.id || `q${idx + 1}`,
        question:      q.question || `Question ${idx + 1}`,
        type:          q.type || (options.length === 2 ? 'true_false' : 'mcq'),
        options,
        correctAnswer,
        correctIdx,
        explanation:   q.explanation || 'Review the experimental observations.',
        hint:          q.hint || 'Review the core formula and definitions.',
        difficulty:    q.difficulty || difficulty,
        concept:       q.concept || `${normCtx.title} Concept`,
      };
    });

    return {
      type:            'quiz',
      experimentTitle: parsed.experimentTitle || normCtx.title,
      difficulty,
      questionCount:   sanitizedQuestions.length,
      language:        parsed.language || language,
      questions:       sanitizedQuestions,
    };
  } catch (error) {
    return fallbackQuizResponse(experiment, simulation, { difficulty, questionCount }, language);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 4: Evaluate Quiz Answer
// ─────────────────────────────────────────────────────────────────────────────
export const evaluateQuizAnswerResponse = async (
  question = {},
  studentAnswer = '',
  experiment = {},
  language = 'en'
) => {
  const normCtx = normalizeExperimentContext({ experiment });

  if (!flashModel) {
    return fallbackEvaluationResponse(question, studentAnswer, language);
  }

  const systemPrompt    = buildSystemPrompt(language);
  const experimentBlock = formatExperimentContext(experiment, null);

  const outputSchema = `{
  "type": "evaluation",
  "correct": <true | false>,
  "score": <1 | 0>,
  "feedback": "<encouraging educational feedback — acknowledge what they got right or explain the error>",
  "correctAnswer": "${question.correctAnswer || ''}",
  "explanation": "<step-by-step scientific explanation of the correct answer>",
  "conceptGap": "<specific concept the student needs to review if wrong, or null if correct>",
  "hint": "<follow-up hint to solidify understanding if wrong, or null if correct>",
  "voiceText": "<feedback rewritten as plain spoken words>",
  "language": "${language}"
}`;

  const fullPrompt = `${systemPrompt}
${experimentBlock}

QUESTION: "${question.question || ''}"
OPTIONS: ${JSON.stringify(question.options || [])}
CORRECT ANSWER: "${question.correctAnswer || ''}"
STUDENT'S ANSWER: "${studentAnswer}"
TARGET LANGUAGE: ${language}

Evaluate the student's answer against the correct answer.

Respond with a JSON object in EXACTLY this structure (no extra keys, no markdown fences):
${outputSchema}`;

  const gemRes = await safeGeminiGenerate(flashModel, fullPrompt, { timeoutMs: 4000 });
  if (!gemRes.success) {
    return fallbackEvaluationResponse(question, studentAnswer, language);
  }

  try {
    const raw = gemRes.text;
    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
      return fallbackEvaluationResponse(question, studentAnswer, language);
    }

    const isCorrect = typeof parsed.correct === 'boolean'
      ? parsed.correct
      : String(studentAnswer).trim().toLowerCase() === String(question.correctAnswer).trim().toLowerCase();

    return {
      type:          'evaluation',
      correct:       isCorrect,
      score:         isCorrect ? 1 : 0,
      feedback:      parsed.feedback || (isCorrect ? 'Correct!' : 'Incorrect.'),
      correctAnswer: question.correctAnswer || parsed.correctAnswer,
      explanation:   parsed.explanation || question.explanation || '',
      conceptGap:    isCorrect ? null : (parsed.conceptGap || question.concept || null),
      hint:          isCorrect ? null : (parsed.hint || question.hint || null),
      voiceText:     parsed.voiceText || parsed.feedback || '',
      language:      parsed.language || language,
    };
  } catch (error) {
    return fallbackEvaluationResponse(question, studentAnswer, language);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 5: Generate AI Performance Analysis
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

  const outputSchema = `{
  "type": "performance",
  "summary": "<2-sentence executive summary of the student's current standing>",
  "strengths": ["<topic or skill 1>", "<topic or skill 2>"],
  "weakTopics": ["<topic needing improvement 1>", "<topic needing improvement 2>"],
  "learningGaps": ["<specific conceptual gap 1>", "<specific conceptual gap 2>"],
  "recommendations": ["<actionable recommendation 1>", "<actionable recommendation 2>"],
  "nextExperiments": [
    {
      "id": "<experiment id from available list>",
      "title": "<experiment title>",
      "reason": "<why this experiment is recommended based on their weak topics>"
    }
  ],
  "studyPlan": [
    {
      "topic": "<topic name>",
      "priority": "<high | medium | low>",
      "reason": "<why this is prioritised>",
      "recommendedAction": "<what to do — e.g. redo lab, attempt hard quiz>"
    }
  ],
  "trend": {
    "status": "<improving | stable | declining | insufficient_data>",
    "evidence": "<1 sentence explaining why this trend was assigned>"
  },
  "difficultyAnalysis": {
    "easy": <accuracy percentage on easy questions>,
    "medium": <accuracy percentage on medium questions>,
    "hard": <accuracy percentage on hard questions>,
    "insight": "<1 sentence analyzing performance across difficulty tiers>"
  },
  "encouragement": "<1 warm, motivating sentence tailored to their performance>",
  "language": "${language}",
  "voiceText": "<summary rewritten as plain spoken words>"
}`;

  const fullPrompt = `${systemPrompt}

STUDENT PROFILE:
Name:  ${student?.name || 'Student'}
Grade/Level: ${student?.level || 'Grade 11 / Class XI'}

PERFORMANCE DATA:
${JSON.stringify(performanceData, null, 2)}

AVAILABLE EXPERIMENTS IN CATALOGUE:
${JSON.stringify(availableExperiments.map(e => ({ id: e.id || e._id, title: e.title, subject: e.subject })), null, 2)}

TARGET LANGUAGE: ${language}

TASK: Generate a comprehensive, constructive learning diagnostic for this student based STRICTLY on their actual performance data above.

Respond with a JSON object in EXACTLY this structure (no extra keys, no markdown fences):
${outputSchema}`;

  const gemRes = await safeGeminiGenerate(modelToUse, fullPrompt, { timeoutMs: 4000 });
  if (!gemRes.success) {
    return fallbackPerformanceResponse(performanceData, student, availableExperiments, language);
  }

  try {
    const raw = gemRes.text;
    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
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
    return fallbackPerformanceResponse(performanceData, student, availableExperiments, language);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 6: Generate AI Lab Report
// ─────────────────────────────────────────────────────────────────────────────
export const generateLabReportResponse = async (
  experiment = {},
  simulation = {},
  student = {},
  language = 'en'
) => {
  const normCtx = normalizeExperimentContext({ experiment, simulation, student });

  if (!normCtx.id && !normCtx.title) {
    return fallbackLabReportResponse(experiment, simulation, student, language);
  }

  const modelToUse = proModel || flashModel;

  if (!modelToUse) {
    return fallbackLabReportResponse(experiment, simulation, student, language);
  }

  const systemPrompt    = buildSystemPrompt(language);
  const experimentBlock = formatExperimentContext(experiment, simulation);

  const outputSchema = `{
  "type": "report",
  "title": "${normCtx.title}",
  "objective": "<formal laboratory objective statement>",
  "theory": "<scientific background, governing laws, and theoretical principles>",
  "formula": "${normCtx.formula || 'Empirical Quantitative Relationship'}",
  "procedure": [
    "<step 1 of the experimental method>",
    "<step 2 of the experimental method>",
    "<step 3 of the experimental method>"
  ],
  "parameters": [
    "<parameter name>: <value> <unit>"
  ],
  "observations": [
    "<qualitative or quantitative observation 1 from simulation>",
    "<qualitative or quantitative observation 2 from simulation>"
  ],
  "calculations": [
    "<step-by-step calculation using the actual numbers provided in the context>"
  ],
  "results": [
    "<final derived or measured value with correct units>"
  ],
  "conclusion": "<clear statement confirming whether the experimental objective was met, citing results>",
  "errors": [
    "<potential source of experimental error 1 (e.g. sensor precision, virtual calibration)>",
    "<potential source of experimental error 2>"
  ],
  "learningSummary": "<2-sentence takeaway of what this experiment demonstrated>",
  "voiceText": "<brief spoken summary of the report — max 3 sentences>",
  "language": "${language}"
}`;

  const fullPrompt = `${systemPrompt}
${experimentBlock}

STUDENT DETAILS:
Name: ${normCtx.student.name || 'Student'}

TARGET LANGUAGE: ${language}

CRITICAL ACCURACY INSTRUCTIONS FOR REPORT GENERATION:
1. Do NOT invent measurements, observations, or simulation parameter values not supplied in the context above.
2. Calculations MUST be step-by-step and mathematically consistent with the numerical parameters provided in the context.
3. Write all response fields strictly in the target language (${language}).

Respond with a JSON object in EXACTLY this structure (no extra keys, no markdown fences):
${outputSchema}`;

  const gemRes = await safeGeminiGenerate(modelToUse, fullPrompt, { timeoutMs: 4000 });
  if (!gemRes.success) {
    return fallbackLabReportResponse(experiment, simulation, student, language);
  }

  try {
    const raw = gemRes.text;
    let parsed;
    try {
      parsed = extractJSON(raw);
    } catch {
      return fallbackLabReportResponse(experiment, simulation, student, language);
    }

    return {
      type:            'report',
      title:           parsed.title || normCtx.title,
      objective:       parsed.objective || normCtx.objective,
      theory:          parsed.theory || normCtx.theory,
      formula:         parsed.formula || normCtx.formula || 'Empirical Quantitative Relationship',
      procedure:       Array.isArray(parsed.procedure) && parsed.procedure.length > 0 ? parsed.procedure : normCtx.procedure,
      parameters:      Array.isArray(parsed.parameters) && parsed.parameters.length > 0 ? parsed.parameters : ['Digital parameters active'],
      observations:    Array.isArray(parsed.observations) && parsed.observations.length > 0 ? parsed.observations : ['Observations recorded digitally'],
      calculations:    Array.isArray(parsed.calculations) && parsed.calculations.length > 0 ? parsed.calculations : ['Quantitative values evaluated'],
      results:         Array.isArray(parsed.results) && parsed.results.length > 0 ? parsed.results : ['Experimental output verified'],
      conclusion:      parsed.conclusion || 'Experimental verification complete.',
      errors:          Array.isArray(parsed.errors) && parsed.errors.length > 0 ? parsed.errors : ['Calibration tolerances'],
      learningSummary: parsed.learningSummary || `Verified ${normCtx.title}`,
      voiceText:       parsed.voiceText || `Report generated for ${normCtx.title}`,
      language:        parsed.language || language
    };
  } catch (error) {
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
  normalizeExperimentContext,
  generateChatResponse,
  generateHintResponse,
  generateQuizResponse,
  evaluateQuizAnswerResponse,
  generatePerformanceAnalysisResponse,
  generateLabReportResponse,
  generateAIResponse
};
