import { GoogleGenerativeAI } from '@google/generative-ai';
import { ApiError } from '../utils/ApiError.js';

// ─────────────────────────────────────────────────────────────────────────────
// Gemini Client Initialization
// DEPENDENCY: Requires GEMINI_API_KEY in server .env file.
// Without it, all AI calls return a safe fallback message (no crash).
// ─────────────────────────────────────────────────────────────────────────────
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Model names are configurable via .env for easy swapping
const FLASH_MODEL_NAME = process.env.GEMINI_FLASH_MODEL || 'gemini-3.6-flash';
const PRO_MODEL_NAME   = process.env.GEMINI_PRO_MODEL   || 'gemini-3.6-flash';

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

// ─────────────────────────────────────────────────────────────────────────────
// Language Instructions
// Maps the incoming language code to a directive injected into the system prompt.
// ─────────────────────────────────────────────────────────────────────────────
const LANGUAGE_INSTRUCTIONS = {
  en:       'Respond in clear, formal English suitable for high school and college students.',
  hi:       'पूरी तरह हिंदी में उत्तर दें। NCERT/CBSE पाठ्यक्रम के अनुसार सरल और वैज्ञानिक भाषा का उपयोग करें।',
  mr:       'संपूर्ण उत्तर मराठीत द्या। महाराष्ट्र राज्य मंडळाच्या अभ्यासक्रमानुसार सोपी, अचूक आणि वैज्ञानिक भाषा वापरा.',
  hinglish: 'Hinglish mein jawab do — Hindi aur English mix karke. Casual tone rakho lekin scientifically accurate raho.',
};

// ─────────────────────────────────────────────────────────────────────────────
// System Prompt Builder
// Constructs the ViksitAI persona and behavioural rules injected into every
// Gemini call. Language directive is included here.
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
// Converts the incoming experiment + simulation objects into a readable
// natural-language block for the Gemini prompt.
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
      ctx += `\nStudent Observations: "${simulation.observations}"`;
    }
  }

  ctx += '\n--- END LAB CONTEXT ---';
  return ctx;
};

// ─────────────────────────────────────────────────────────────────────────────
// History Formatter
// Converts the conversation history array into a compact readable transcript.
// Keeps only the last 10 turns to stay within token limits.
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
// If Gemini wraps its JSON inside markdown code fences (it sometimes does),
// this strips the fences before parsing.
// ─────────────────────────────────────────────────────────────────────────────
const extractJSON = (raw) => {
  // Strip ```json ... ``` or ``` ... ``` code fences if present
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  const jsonStr    = fenceMatch ? fenceMatch[1] : raw.trim();
  return JSON.parse(jsonStr);
};

// ─────────────────────────────────────────────────────────────────────────────
// Fallback Response Builders
// Used when GEMINI_API_KEY is not configured or the API call fails.
// ─────────────────────────────────────────────────────────────────────────────
const fallbackChatResponse = (language = 'en') => ({
  type:            'chat',
  reply:           'I am your ViksitLab AI Assistant. The AI service is being set up — please ask your administrator to configure the GEMINI_API_KEY.',
  confidence:      'low',
  relatedConcept:  null,
  suggestedPrompts: [
    'What is the formula for this experiment?',
    'Can you explain the theory?',
    'Give me a hint for the current step.',
  ],
  voiceText:   'I am your ViksitLab AI Assistant. The AI service is being set up.',
  language,
  isFallback:  true,
});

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

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 1: Generate Chat Response
//
// Called by: POST /api/ai/chat
// Model:     gemini-3.6-flash (fast, suitable for real-time in-simulation chat)
// ─────────────────────────────────────────────────────────────────────────────
export const generateChatResponse = async (message, context = {}, history = [], language = 'en') => {
  if (!flashModel) {
    return fallbackChatResponse(language);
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
    const result = await flashModel.generateContent(fullPrompt);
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
    return fallbackChatResponse(language);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 2: Generate Socratic Hint
//
// Called by: POST /api/ai/hint
// Model:     gemini-3.6-flash
//
// Progressive Hint Levels:
//   Level 1: Conceptual nudge (gentle, indirect question or guidance)
//   Level 2: Formula / concept guidance (points to formula without solving)
//   Level 3: Numerical guidance using actual simulation parameters
//   Level 4: Direct explanation / worked step-by-step resolution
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
    const result = await flashModel.generateContent(fullPrompt);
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
// Legacy Compatibility Export
// ─────────────────────────────────────────────────────────────────────────────
export const generateAIResponse = async (userMessage, context = {}) => {
  const result = await generateChatResponse(userMessage, context, [], 'en');
  return result.reply;
};

export default { generateChatResponse, generateHintResponse, generateAIResponse };
