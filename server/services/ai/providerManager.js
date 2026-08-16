/**
 * ViksitLab AI Provider Manager
 * Multi-tiered Provider Failover Orchestration:
 *   Tier 1: Primary (Google Gemini)
 *   Tier 2: Secondary (OpenRouter)
 *   Tier 3: Local Dynamic Experiment Engine (100% Contextual, Zero Hardcoding)
 */

import * as geminiProvider from './geminiProvider.js';
import * as openRouterProvider from './openRouterProvider.js';
import * as localEngine from './localExperimentEngine.js';

class AIProviderManager {
  constructor() {
    this.primaryProvider = process.env.AI_PRIMARY_PROVIDER || 'gemini';
    this.fallbackProvider = process.env.AI_FALLBACK_PROVIDER || 'openrouter';
    this.enableLocalFallback = process.env.AI_LOCAL_FALLBACK !== 'false';

    this.stats = {
      totalRequests: 0,
      geminiSuccess: 0,
      openRouterSuccess: 0,
      localFallbackSuccess: 0,
      lastProviderError: null,
      lastProviderUsed: null
    };
  }

  getHealth() {
    const isGeminiConfigured = geminiProvider.isConfigured();
    const isOpenRouterConfigured = openRouterProvider.isConfigured();

    let activeProvider = 'local_engine';
    if (isGeminiConfigured && (!this.stats.lastProviderError || this.stats.lastProviderError.provider !== 'gemini')) {
      activeProvider = 'gemini';
    } else if (isOpenRouterConfigured && (!this.stats.lastProviderError || this.stats.lastProviderError.provider !== 'openrouter')) {
      activeProvider = 'openrouter';
    }

    return {
      status: 'operational',
      gemini: isGeminiConfigured ? 'configured' : 'unavailable',
      openrouter: isOpenRouterConfigured ? 'configured' : 'unavailable',
      localFallback: this.enableLocalFallback ? 'active' : 'disabled',
      activeProvider: this.stats.lastProviderUsed || activeProvider,
      timestamp: new Date().toISOString(),
      providers: {
        gemini: {
          status: isGeminiConfigured ? 'configured' : 'unconfigured',
          model: process.env.GEMINI_MODEL || process.env.GEMINI_FLASH_MODEL || process.env.AI_MODEL_PRIMARY || 'gemini-2.5-flash'
        },
        openrouter: {
          status: isOpenRouterConfigured ? 'configured' : 'unconfigured',
          model: process.env.OPENROUTER_MODEL || 'openrouter/free'
        },
        localEngine: {
          status: 'active',
          engine: 'universal-dynamic-context-v2'
        }
      },
      lastProviderError: this.stats.lastProviderError ? {
        provider: this.stats.lastProviderError.provider,
        message: this.stats.lastProviderError.message,
        statusCode: this.stats.lastProviderError.statusCode,
        timestamp: this.stats.lastProviderError.timestamp
      } : null,
      stats: {
        totalRequests: this.stats.totalRequests,
        geminiSuccess: this.stats.geminiSuccess,
        openRouterSuccess: this.stats.openRouterSuccess,
        localFallbackSuccess: this.stats.localFallbackSuccess
      },
      availableLanguages: ['en', 'hi', 'mr', 'hinglish'],
      voiceStatus: {
        stt: 'free_multilingual_browser_web_speech_asr',
        tts: 'free_multilingual_speech_synthesis_and_phonetics',
        cloudBillingRequired: false
      }
    };
  }

  /**
   * Universal provider execution with tiered failover
   */
  async executeWithFailover(prompt, systemInstruction, context, language, localFallbackGenerator, options = {}) {
    this.stats.totalRequests++;
    const normCtx = localEngine.normalizeExperimentContext(context);
    const contextId = normCtx.id || 'unspecified_experiment';

    // ── Tier 1: Try Primary Provider (Gemini) ──
    if (geminiProvider.isConfigured()) {
      try {
        const result = await geminiProvider.generate(prompt, systemInstruction, options);
        this.stats.geminiSuccess++;
        this.stats.lastProviderUsed = 'gemini';

        return {
          text: result.text,
          provider: 'gemini',
          model: result.model,
          fallbackUsed: false,
          contextId,
          language,
          timestamp: result.timestamp
        };
      } catch (err) {
        this.stats.lastProviderError = {
          provider: 'gemini',
          message: err.message,
          statusCode: err.statusCode,
          timestamp: new Date().toISOString()
        };
        console.warn(`[AI ProviderManager] Primary provider (Gemini) failed: ${err.message}. Initiating failover...`);
      }
    }

    // ── Tier 2: Try Secondary Provider (OpenRouter) ──
    if (openRouterProvider.isConfigured()) {
      try {
        if (normCtx) {
          console.log('[AI_OPENROUTER_CONTEXT]', {
            experimentId: normCtx.id,
            title: normCtx.title,
            subject: normCtx.subject,
            objective: normCtx.objective,
            theory: normCtx.theory,
            formula: normCtx.formula,
            parameters: normCtx.parameters,
            derived: normCtx.derived
          });
        }
        const result = await openRouterProvider.generate(prompt, systemInstruction, options);
        this.stats.openRouterSuccess++;
        this.stats.lastProviderUsed = 'openrouter';

        return {
          text: result.text,
          provider: 'openrouter',
          model: result.model,
          fallbackUsed: true,
          contextId,
          language,
          timestamp: result.timestamp
        };
      } catch (err) {
        this.stats.lastProviderError = {
          provider: 'openrouter',
          message: err.message,
          statusCode: err.statusCode,
          timestamp: new Date().toISOString()
        };
        console.warn(`[AI ProviderManager] Fallback provider (OpenRouter) failed: ${err.message}. Initiating local dynamic engine...`);
      }
    }

    // ── Tier 3: Final Local Dynamic Experiment Engine ──
    if (this.enableLocalFallback && typeof localFallbackGenerator === 'function') {
      const localResult = localFallbackGenerator();
      this.stats.localFallbackSuccess++;
      this.stats.lastProviderUsed = 'local_engine';

      return {
        ...localResult,
        text: localResult.reply || localResult.hint || (localResult.questions ? JSON.stringify(localResult) : ''),
        provider: 'local_engine',
        model: 'local-dynamic-context-v2',
        fallbackUsed: true,
        contextId,
        language,
        timestamp: new Date().toISOString()
      };
    }

    throw new Error('All AI providers exhausted and local fallback is disabled.');
  }

  /**
   * 1. Chat Response
   */
  async generateChat(message, context, history = [], language = 'en') {
    const t0 = performance.now ? performance.now() : Date.now();

    const hasExpContext = Boolean(
      context && (
        context.id ||
        context.title ||
        context.labId ||
        (context.experiment && (context.experiment.id || context.experiment.title || context.experiment.labId))
      )
    );

    if (!hasExpContext) {
      return {
        reply: 'Experiment context unavailable. Please open an experiment from the laboratory catalogue.',
        voiceText: 'Experiment context unavailable. Please open an experiment.',
        language,
        provider: 'local_engine',
        fallbackUsed: true,
        contextId: null,
        suggestedPrompts: [],
        timestamp: new Date().toISOString()
      };
    }

    const tContextStart = performance.now ? performance.now() : Date.now();
    const normCtx = localEngine.normalizeExperimentContext(context);
    const tContextMs = Math.round((performance.now ? performance.now() : Date.now()) - tContextStart);

    const msgLower = (message || '').toLowerCase().trim();

    // ── Ultra-Fast Local Path: Pure Greetings Only ─────────────────────────────
    const isPureGreeting = /^(hi|hii+|hey|hello|namaste|greetings|good\s+(morning|afternoon|evening)|yo|hola|bye|thanks|thank\s+you|ok|okay)[!.\s]*$/i.test(msgLower);

    if (isPureGreeting) {
      const tLogicStart = performance.now ? performance.now() : Date.now();
      const localResult = localEngine.generateLocalChat(message, context, history, language);
      const tLogicMs = Math.round((performance.now ? performance.now() : Date.now()) - tLogicStart);
      const tTotalMs = Math.round((performance.now ? performance.now() : Date.now()) - t0);

      console.log(
        `[AI_SPEED] type="FAST_PATH" experiment="${normCtx.id}" context=${tContextMs}ms logic=${tLogicMs}ms total=${tTotalMs}ms userMsg="${message.slice(0, 30)}"`
      );

      return {
        ...localResult,
        text: localResult.reply,
        contextId: normCtx.id,
        provider: 'local_engine',
        model: 'local-dynamic-context-v2',
        fallbackUsed: false,
        latencyMs: tTotalMs,
        timing: { contextMs: tContextMs, logicMs: tLogicMs, providerMs: 0, totalMs: tTotalMs },
        timestamp: new Date().toISOString()
      };
    }

    // ── Universal LLM Intent & Adaptive Depth Reasoning ──────────────────────
    const tPromptStart = performance.now ? performance.now() : Date.now();
    const systemInstruction = `You are ViksitAI, a universal adaptive laboratory tutor for interactive science and engineering experiments.
You are completely experiment-agnostic and not specialized in any single experiment.
The supplied ExperimentContext is dynamic scientific grounding data for whichever experiment is currently active.

Core Principles:
1. Understand the student's actual intent and conversational context:
   - Specific parameter queries -> explain the parameters of the current experiment.
   - Live state queries ("What is happening right now?") -> analyze current live parameters and derived telemetry.
   - Causal What-If questions ("What happens if I increase X?", "What if I double Y?", "What happens if I increase X and decrease Y?") -> dynamically calculate or deduce the effect from the active experiment's formulas, laws, and parameters.
   - Follow-up questions ("What about the first one?", "Why did it change?", "Now reduce it by 20%") -> resolve variable references from conversation history.
   - Real-world analogies -> provide relevant domain-specific applications for the current concept.
2. Adapt response depth to the student's request:
   - Brief ("briefly", "short", "in short", "one line", "thodkyat") -> 1-3 focused sentences.
   - Detailed ("in detail", "full explanation", "explain everything", "deeply", "savistar", "सविस्तर", "फुल डिटेल में") -> Comprehensive academic breakdown (principles, governing equations, active parameter state, calculations, and significance).
   - Normal -> Clear, educational explanation (3-6 sentences).
3. Respect requested language:
   - 'hi' -> Authentic Devanagari Hindi.
   - 'mr' -> Authentic Devanagari Marathi.
   - 'hinglish' -> Natural conversational Roman Hinglish (e.g., "Jab aap primary parameter increase karte hain...").
   - 'en' -> Clear academic English.
4. Never assume a default experiment domain (circuit, mechanics, biology, chemistry, cardiology, astrophysics, or synthetic). Always read directly from the active ExperimentContext.
5. Never dump boilerplate templates. Focus directly on answering the student's question.`;

    const recentHistoryText = Array.isArray(history) && history.length > 0
      ? history.slice(-6).map(h => `${h.role === 'assistant' || h.sender === 'ai' ? 'ViksitAI' : 'Student'}: "${h.content || h.text}"`).join('\n')
      : 'No prior conversation.';

    const prompt = `Current Live Experiment Context:
- Title: ${normCtx.title} (${normCtx.subject || 'Science'})
- Objective: ${normCtx.objective || 'Empirical Study'}
- Theory/Concept: ${normCtx.theory || 'Scientific principles'}
- Formula: ${normCtx.formula || 'Empirical model'}
- Active Live Parameters: ${JSON.stringify(normCtx.parameters)}
- Active Live Derived Outputs: ${JSON.stringify(normCtx.derived)}

Conversation History:
${recentHistoryText}

Student Message: "${message}"

Respond naturally according to the student's question, requested depth, and language (${language}):`;
    const tPromptMs = Math.round((performance.now ? performance.now() : Date.now()) - tPromptStart);

    const tProviderStart = performance.now ? performance.now() : Date.now();
    const response = await this.executeWithFailover(
      prompt,
      systemInstruction,
      context,
      language,
      () => localEngine.generateLocalChat(message, context, history, language),
      { timeout: 5000, maxTokens: 1500 }
    );
    const tProviderMs = Math.round((performance.now ? performance.now() : Date.now()) - tProviderStart);
    const tTotalMs = Math.round((performance.now ? performance.now() : Date.now()) - t0);

    console.log(
      `[AI_SPEED] type="LLM_PATH" experiment="${normCtx.id}" provider="${response.provider}" context=${tContextMs}ms prompt=${tPromptMs}ms provider=${tProviderMs}ms total=${tTotalMs}ms`
    );

    let reply = response.reply || response.text || '';
    let voiceText = response.voiceText || reply.replace(/[*#`$\\]/g, '');

    // Guarantee conversational Roman script for Hinglish responses
    if (language === 'hinglish' && /[\u0900-\u097F]/.test(reply)) {
      const fallbackHinglish = localEngine.generateLocalChat(message, context, history, 'hinglish');
      reply = fallbackHinglish.reply;
      voiceText = fallbackHinglish.voiceText;
    }

    let suggestedPrompts = response.suggestedPrompts || [];
    if (!suggestedPrompts || suggestedPrompts.length === 0) {
      if (normCtx.formula) suggestedPrompts.push(`Explain the formula ${normCtx.formula}`);
      if (normCtx.parameters.length > 0) suggestedPrompts.push(`What happens if I change ${normCtx.parameters[0].name}?`);
      suggestedPrompts.push(`Give me a real-world example`);
    }

    return {
      type: 'chat',
      reply,
      text: reply,
      voiceText: voiceText.replace(/[*#`$\\]/g, ''),
      language,
      provider: response.provider || 'gemini',
      model: response.model || 'gemini-3.7-flash',
      fallbackUsed: Boolean(response.fallbackUsed),
      contextId: normCtx.id,
      suggestedPrompts: suggestedPrompts.slice(0, 3),
      latencyMs: tTotalMs,
      timing: { contextMs: tContextMs, promptMs: tPromptMs, providerMs: tProviderMs, totalMs: tTotalMs },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * 2. Socratic Hint Response
   */
  async generateHint(message, context, history = [], level = 1, language = 'en') {
    const normCtx = localEngine.normalizeExperimentContext(context);
    const parsedLevel = Math.max(1, Math.min(4, parseInt(level, 10) || 1));

    const systemInstruction = `You are a Socratic science tutor providing Level ${parsedLevel} hints for ${normCtx.title}.
Always mention the experiment name ("${normCtx.title}") or active variables (${normCtx.parameters.map(p => p.name).join(', ')}) in your hint.
Level 1: Qualitative guiding question referencing ${normCtx.title}.
Level 2: Variable relationship and formula pointer.
Level 3: Mathematical substitution with live parameters.
Level 4: Complete derivation step.
Language: ${language}.`;

    const prompt = `Give a Level ${parsedLevel} Socratic hint for "${normCtx.title}". Formula: ${normCtx.formula || ''}. Parameters: ${JSON.stringify(normCtx.parameters)}`;

    const response = await this.executeWithFailover(
      prompt,
      systemInstruction,
      context,
      language,
      () => localEngine.generateLocalHint(message, context, history, parsedLevel, language),
      { timeout: 3500, maxTokens: 250 }
    );

    const hint = response.hint || response.text || '';
    return {
      type: 'hint',
      hint,
      text: hint,
      level: parsedLevel,
      nudge: response.nudge || 'Observe the simulation trends.',
      voiceText: response.voiceText || hint.replace(/[*#`$\\]/g, ''),
      suggestedPrompts: response.suggestedPrompts || [
        parsedLevel < 4 ? `Give me a Level ${parsedLevel + 1} Hint` : 'Explain derivation',
        'Take a Quiz on this'
      ],
      language,
      provider: response.provider,
      model: response.model,
      fallbackUsed: response.fallbackUsed,
      contextId: normCtx.id,
      timestamp: response.timestamp
    };
  }

  /**
   * 3. 5-Question 4-Option Quiz Generation (Fast Single-Roundtrip & Local Dynamic Fallback)
   */
  async generateQuiz(experiment = {}, simulation = {}, options = {}, language = 'en') {
    const t0 = Date.now();
    const normCtx = localEngine.normalizeExperimentContext({ experiment, simulation });
    const contextMs = Date.now() - t0;

    const langName = language === 'hi' ? 'Hindi (Devanagari)'
      : language === 'mr' ? 'Marathi (Devanagari)'
      : language === 'hinglish' ? 'Conversational Roman Hinglish'
      : 'English';

    const systemInstruction = `You are a virtual lab assessment engine.
Generate exactly 5 multiple-choice questions (each with exactly 4 options A, B, C, D and 1 correct answer) for the virtual lab experiment "${normCtx.title}" (${normCtx.subject}).
The questions must be grounded in the provided experiment context:
- Governing Formula: ${normCtx.formula || 'Empirical Science Model'}
- Active Parameters: ${JSON.stringify(normCtx.parameters)}
- Derived Outputs: ${JSON.stringify(normCtx.derived)}
- Objective: ${normCtx.objective || 'Study variable relationships'}

Language: ${langName}.

Return ONLY valid JSON matching this schema:
{
  "questions": [
    {
      "id": 1,
      "question": "...",
      "options": [
        {"id": "A", "text": "..."},
        {"id": "B", "text": "..."},
        {"id": "C", "text": "..."},
        {"id": "D", "text": "..."}
      ],
      "correctOptionId": "A",
      "explanation": "...",
      "concept": "..."
    }
  ]
}`;

    const prompt = `Generate 5 structured questions for "${normCtx.title}" in ${langName}. Active Telemetry: ${JSON.stringify({ formula: normCtx.formula, parameters: normCtx.parameters, derived: normCtx.derived })}`;

    const tGen = Date.now();
    const timeoutMs = parseInt(process.env.QUIZ_TIMEOUT_MS, 10) || 3500;

    const response = await this.executeWithFailover(
      prompt,
      systemInstruction,
      { experiment, simulation },
      language,
      () => localEngine.generateLocalQuiz(experiment, simulation, options, language),
      { timeout: timeoutMs, maxTokens: 750 }
    );
    const genMs = Date.now() - tGen;

    const tVal = Date.now();
    let validatedQuestions = null;
    if (typeof response.text === 'string' && response.text.includes('{')) {
      try {
        const cleaned = response.text.replace(/```json/gi, '').replace(/```/g, '').trim();
        const jsonStart = cleaned.indexOf('{');
        const jsonEnd = cleaned.lastIndexOf('}');
        if (jsonStart !== -1 && jsonEnd !== -1) {
          const parsed = JSON.parse(cleaned.slice(jsonStart, jsonEnd + 1));
          if (Array.isArray(parsed.questions) && parsed.questions.length >= 3) {
            validatedQuestions = parsed.questions.slice(0, 5).map((q, idx) => {
              const opts = Array.isArray(q.options) ? q.options : [];
              const normalizedOpts = ['A', 'B', 'C', 'D'].map((letter, optIdx) => {
                const existing = opts[optIdx];
                if (typeof existing === 'string') return { id: letter, text: existing };
                if (existing && typeof existing === 'object') {
                  return { id: existing.id || letter, text: existing.text || existing.label || String(existing) };
                }
                return { id: letter, text: `Option ${letter}` };
              });
              return {
                id: q.id || idx + 1,
                question: q.question || `Question ${idx + 1}`,
                options: normalizedOpts,
                correctOptionId: (q.correctOptionId && ['A', 'B', 'C', 'D'].includes(String(q.correctOptionId).toUpperCase())) ? String(q.correctOptionId).toUpperCase() : 'A',
                explanation: q.explanation || `Derived from ${normCtx.formula || normCtx.title}.`,
                concept: q.concept || normCtx.subject || 'Scientific Principles'
              };
            });
          }
        }
      } catch (_) {}
    }

    if (!validatedQuestions || validatedQuestions.length < 5) {
      const localQuiz = localEngine.generateLocalQuiz(experiment, simulation, options, language);
      validatedQuestions = localQuiz.questions;
    }

    const valMs = Date.now() - tVal;
    const totalMs = Date.now() - t0;

    console.log(`[QUIZ] experiment="${normCtx.id || normCtx.title}" provider="${response.provider}" context=${contextMs}ms generation=${genMs}ms validation=${valMs}ms total=${totalMs}ms`);

    return {
      type: 'quiz',
      experimentTitle: normCtx.title,
      difficulty: options.difficulty || 'medium',
      questionCount: validatedQuestions.length,
      questions: validatedQuestions,
      language,
      provider: response.provider,
      model: response.model,
      fallbackUsed: response.fallbackUsed,
      contextId: normCtx.id,
      timestamp: response.timestamp,
      latency: {
        contextMs,
        genMs,
        valMs,
        totalMs
      }
    };
  }

  /**
   * 4. Quiz Answer Evaluation
   */
  async evaluateQuizAnswer(question = {}, studentAnswer = '', experiment = {}, language = 'en') {
    const normCtx = localEngine.normalizeExperimentContext({ experiment });

    const response = await this.executeWithFailover(
      `Evaluate answer "${studentAnswer}" for question: ${JSON.stringify(question)} in ${normCtx.title}`,
      `Evaluate student answer. Return correctness, score (1 or 0), feedback, explanation.`,
      { experiment },
      language,
      () => localEngine.evaluateLocalQuizAnswer(question, studentAnswer, experiment, language),
      { timeout: 3000, maxTokens: 250 }
    );

    return {
      ...response,
      language,
      provider: response.provider,
      fallbackUsed: response.fallbackUsed,
      contextId: normCtx.id,
      timestamp: response.timestamp
    };
  }

  /**
   * 5. Student Performance Analysis
   */
  async analyzePerformance(quizResults = {}, experiment = {}, student = {}, language = 'en') {
    const normCtx = localEngine.normalizeExperimentContext({ experiment, student });

    const response = await this.executeWithFailover(
      `Analyze quiz performance: ${JSON.stringify(quizResults)} for student ${normCtx.student.name} in ${normCtx.title}`,
      `Analyze performance metrics. Return score, accuracy, strongAreas, weakAreas, recommendations.`,
      { experiment, student },
      language,
      () => localEngine.analyzeLocalPerformance(quizResults, experiment, student, language),
      { timeout: 3000, maxTokens: 250 }
    );

    return {
      ...response,
      language,
      provider: response.provider,
      fallbackUsed: response.fallbackUsed,
      contextId: normCtx.id,
      timestamp: response.timestamp
    };
  }

  /**
   * 6. 15-Section Academic Lab Report Generation
   * Evaluates deterministic formulas, live parameters, derived outputs, and academic analysis instantly.
   */
  async generateLabReport(experiment = {}, simulation = {}, student = {}, language = 'en') {
    const startTime = Date.now();
    const normCtx = localEngine.normalizeExperimentContext({ experiment, simulation, student });
    const localBase = localEngine.generateLocalLabReport(experiment, simulation, student, language);
    const baseReport = localBase.report || localBase;

    const totalLatencyMs = Date.now() - startTime;
    console.log(`[REPORT_TRACE] title="${normCtx.title}" subject="${normCtx.subject}" provider=deterministic_academic_engine latency=${totalLatencyMs}ms`);

    return {
      type: 'report',
      ...baseReport,
      report: baseReport,
      language,
      provider: 'deterministic_academic_engine',
      model: 'local-academic-context-v2',
      fallbackUsed: false,
      contextId: normCtx.id,
      latencyMs: totalLatencyMs,
      timestamp: new Date().toISOString()
    };
  }
}

export const aiProviderManager = new AIProviderManager();
export default aiProviderManager;
