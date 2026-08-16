import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  askAIAssistant,
  getHint,
  generateQuiz,
  generateLabReport
} from '../../services/aiAPI';
import voiceService from '../../services/voiceService';
import { logActivity } from '../../services/performanceAPI';
import { generateUniversalDynamicQuiz } from '../../services/dynamicQuizEngine';
import AIResponseCard from './AIResponseCard';
import AITelemetryCard from './AITelemetryCard';
import QuizModal from './QuizModal';
import LabReportModal from './LabReportModal';

// ─────────────────────────────────────────────────────────────────────────────
// Multilingual Configurations
// ─────────────────────────────────────────────────────────────────────────────
const LANG_CONFIG = {
  en: {
    code: 'en-US',
    label: 'English 🇬🇧',
    badge: 'EN',
    placeholder: 'Ask about formulas, observations, hypotheses...',
    thinking: 'ViksitAI is analyzing experiment context...',
    listening: 'Listening in English...',
    speakPrompt: 'Speak naturally now...'
  },
  hi: {
    code: 'hi-IN',
    label: 'हिन्दी 🇮🇳',
    badge: 'HI',
    placeholder: 'प्रयोग के बारे में पूछें...',
    thinking: 'ViksitAI संदर्भ का विश्लेषण कर रहा है...',
    listening: 'हिंदी में सुन रहा हूँ...',
    speakPrompt: 'अब बोलिए...'
  },
  mr: {
    code: 'mr-IN',
    label: 'मराठी 🇮🇳',
    badge: 'MR',
    placeholder: 'प्रयोगाबद्दल प्रश्न विचारा...',
    thinking: 'ViksitAI संदर्भ विश्लेषण करत आहे...',
    listening: 'मराठीत ऐकत आहे...',
    speakPrompt: 'आता बोला...'
  },
  hinglish: {
    code: 'hi-IN',
    label: 'Hinglish 🗣️',
    badge: 'HG',
    placeholder: 'Kuch bhi pucho experiment ke baare mein...',
    thinking: 'ViksitAI context analyse kar raha hai...',
    listening: 'Hinglish mein sun raha hoon...',
    speakPrompt: 'Speak naturally...'
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Dynamic Contextual Prompt Generator
// ─────────────────────────────────────────────────────────────────────────────
const generateDynamicPrompts = (experiment = {}, simulation = {}, lang = 'en') => {
  const title = experiment.title || 'this experiment';
  const formula = experiment.formula;
  const params = simulation.parameters || [];
  const primaryParam = params[0]?.name;

  if (lang === 'hi') {
    const list = [`${title} का मुख्य उद्देश्य क्या है?`];
    if (formula) list.push(`सूत्र ${formula} को समझाइए`);
    if (primaryParam) list.push(`${primaryParam} बदलने पर क्या होता है?`);
    list.push('इस प्रयोग का संकेत दीजिए');
    return list;
  }
  if (lang === 'mr') {
    const list = [`${title} चा मुख्य उद्देश काय आहे?`];
    if (formula) list.push(`सूत्र ${formula} स्पष्ट करा`);
    if (primaryParam) list.push(`${primaryParam} बदलल्यास काय होते?`);
    list.push('या प्रयोगासाठी संकेत द्या');
    return list;
  }
  if (lang === 'hinglish') {
    const list = [`${title} ka main concept samjhao`];
    if (formula) list.push(`Formula ${formula} kaise apply hota hai?`);
    if (primaryParam) list.push(`${primaryParam} change karne par output par kya effect padega?`);
    list.push('Mujhe ek Socratic hint do');
    return list;
  }

  // Default English
  const list = [`What is the objective of ${title}?`];
  if (formula) list.push(`Explain the formula ${formula}`);
  if (primaryParam) list.push(`How does ${primaryParam} affect the derived output?`);
  list.push(`Give me a Socratic hint`);
  return list;
};

// ─────────────────────────────────────────────────────────────────────────────
// Flagship AIAssistant Component
// ─────────────────────────────────────────────────────────────────────────────
export const AIAssistant = ({ context = {}, experimentId }) => {
  const experiment = context?.experiment || {};
  const labId = experimentId ?? experiment.id ?? null;

  const [language, setLanguage] = useState('en');
  const [hintLevel, setHintLevel] = useState(1);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voiceState, setVoiceState] = useState('IDLE'); // 'IDLE' | 'LISTENING' | 'PROCESSING' | 'SPEAKING' | 'STOPPED' | 'ERROR'
  const [isListening, setIsListening] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState('');
  const [voiceDiagnostic, setVoiceDiagnostic] = useState('');

  // Modals (Standalone Experiences)
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [activeQuizData, setActiveQuizData] = useState(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [activeReportData, setActiveReportData] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const messagesEndRef = useRef(null);
  const isRequestInFlightRef = useRef(false);
  const chatAbortControllerRef = useRef(null);

  const buildInitialGreeting = useCallback((lang) => {
    const title = experiment.title || 'this virtual lab';
    const formula = experiment.formula ? ` (${experiment.formula})` : '';
    const prompts = generateDynamicPrompts(experiment, context.simulation, lang);

    let greeting = `Hello! I am your **ViksitAI Copilot** for **${title}**${formula}. I see your live parameters and telemetry. Ask me about governing formulas, request Socratic hints, take an assessment, or generate your academic practical report.`;
    if (lang === 'hi') greeting = `नमस्ते! मैं **${title}**${formula} के लिए आपका **ViksitAI सहायक** हूँ। मैं आपके लाइव पैरामीटर्स को देख सकता हूँ। कोई भी प्रश्न पूछें, संकेत लें, या अपनी प्रैक्टिकल रिपोर्ट तैयार करें।`;
    if (lang === 'mr') greeting = `नमस्कार! मी **${title}**${formula} साठी तुमचा **ViksitAI सहाय्यक** आहे. मला तुमचे लाइव्ह पॅरामीटर्स दिसत आहेत. कोणताही प्रश्न विचारा, संकेत मिळवा, किंवा अहवाल तयार करा.`;
    if (lang === 'hinglish') greeting = `Hey! Main **${title}**${formula} ke liye tumhara **ViksitAI Copilot** hoon. Main tumhari live simulation monitor kar raha hoon. Koi bhi query pucho, hint lo, ya formal report generate karo!`;

    return {
      id: 1,
      sender: 'ai',
      text: greeting,
      voiceText: `Hello! I am your ViksitAI Copilot for ${title}. Ask me anything about this experiment.`,
      suggestedPrompts: prompts
    };
  }, [experiment, context.simulation]);

  const [messages, setMessages] = useState(() => [buildInitialGreeting('en')]);

  // Anti-contamination reset on experiment switch
  useEffect(() => {
    if (voiceService.stopSpeaking) voiceService.stopSpeaking('experiment_switch');
    if (chatAbortControllerRef.current) {
      chatAbortControllerRef.current.abort();
      chatAbortControllerRef.current = null;
    }
    setSpeakingId(null);
    setVoiceState('IDLE');
    setMessages([buildInitialGreeting(language)]);
    setError(null);
    setLoading(false);
    isRequestInFlightRef.current = false;
  }, [labId, buildInitialGreeting, language]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (voiceService.stopSpeaking) voiceService.stopSpeaking('component_unmount');
    };
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Handle language switch
  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    if (voiceService.stopSpeaking) voiceService.stopSpeaking('language_change');
    if (chatAbortControllerRef.current) {
      chatAbortControllerRef.current.abort();
      chatAbortControllerRef.current = null;
    }
    setSpeakingId(null);
    setVoiceState('IDLE');
    const diag = voiceService.getVoiceDiagnostic(newLang);
    setVoiceDiagnostic(diag);

    const prompts = generateDynamicPrompts(experiment, context.simulation, newLang);
    const note = {
      id: Date.now(),
      sender: 'ai',
      text: newLang === 'hi' ? 'भाषा बदलकर हिंदी कर दी गई है।'
          : newLang === 'mr' ? 'भाषा मराठीत बदलली आहे.'
          : newLang === 'hinglish' ? 'Language Hinglish mein change ho gayi hai.'
          : 'Language changed to English.',
      voiceText: '',
      suggestedPrompts: prompts
    };
    setMessages(prev => [...prev, note]);
  };

  const getHistoryPayload = () =>
    messages.slice(-6).map(m => ({ role: m.sender === 'ai' ? 'assistant' : 'user', content: m.text }));

  // ── Dispatch Chat Query ────────────────────────────────────────────────────
  const handleSend = async (e, textOverride = null, { inputMode = 'text' } = {}) => {
    if (e) e.preventDefault();
    const query = (textOverride || input).trim();
    if (!query) return;

    // Interrupt any active speech immediately
    voiceService.stopSpeaking('new_query');
    setSpeakingId(null);
    if (voiceState === 'SPEAKING') setVoiceState('IDLE');

    // Abort previous in-flight request if user sends a new message
    if (chatAbortControllerRef.current) {
      chatAbortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    chatAbortControllerRef.current = abortController;

    isRequestInFlightRef.current = true;

    const tSendStart = performance.now ? performance.now() : Date.now();
    const tContextBuildStart = performance.now ? performance.now() : Date.now();
    const historyPayload = getHistoryPayload();
    const tContextBuildMs = Math.round((performance.now ? performance.now() : Date.now()) - tContextBuildStart);

    const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const userMsg = {
      id: Date.now(),
      requestId,
      role: 'user',
      sender: 'user',
      inputMode, // 'text' or 'voice'
      content: query,
      text: query
    };
    setMessages(prev => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setLoading(true);
    setError(null);
    const tFrontendSendMs = Math.round((performance.now ? performance.now() : Date.now()) - tSendStart);

    // Activity tracking
    logActivity('AI_QUESTION', labId, experiment.title || labId, experiment.subject || 'Science', { language, query: query.slice(0, 100), inputMode }).catch(() => {});

    try {
      const tNetworkStart = performance.now ? performance.now() : Date.now();
      const res = await askAIAssistant(
        query,
        context,
        historyPayload,
        language,
        { signal: abortController.signal }
      );
      const tNetworkEnd = performance.now ? performance.now() : Date.now();
      const tNetworkMs = Math.round(tNetworkEnd - tNetworkStart);

      if (res?.success && res?.data) {
        const tParseStart = performance.now ? performance.now() : Date.now();
        const d = res.data;
        const newId = Date.now() + 1;
        const aiMsg = {
          id: newId,
          requestId,
          role: 'assistant',
          sender: 'ai',
          inputMode, // Retains originating request's inputMode
          content: d.reply || d.text || 'I processed your request.',
          text: d.reply || d.text || 'I processed your request.',
          voiceText: d.voiceText || d.reply || d.text || '',
          suggestedPrompts: Array.isArray(d.suggestedPrompts) && d.suggestedPrompts.length > 0
            ? d.suggestedPrompts
            : generateDynamicPrompts(experiment, context.simulation, language)
        };
        const tParseMs = Math.round((performance.now ? performance.now() : Date.now()) - tParseStart);

        const tRenderStart = performance.now ? performance.now() : Date.now();
        setMessages(prev => [...prev, aiMsg]);
        setLoading(false);

        // Schedule telemetry output on render completion
        requestAnimationFrame(() => {
          const tRenderEnd = performance.now ? performance.now() : Date.now();
          const tRenderMs = Math.round(tRenderEnd - tRenderStart);
          const tTotalUserLatency = Math.round(tRenderEnd - tSendStart);
          const providerTiming = d.timing || {};
          console.log(
            `[AI_E2E]\n` +
            `  inputMode = ${inputMode}\n` +
            `  frontend_send = ${tFrontendSendMs} ms\n` +
            `  context_build = ${tContextBuildMs} ms\n` +
            `  network = ${tNetworkMs} ms\n` +
            `  provider = ${providerTiming.providerMs !== undefined ? providerTiming.providerMs : (d.latencyMs || 0)} ms\n` +
            `  first_token = ${tNetworkMs} ms\n` +
            `  full_response = ${tNetworkMs} ms\n` +
            `  parse = ${tParseMs} ms\n` +
            `  render = ${tRenderMs} ms\n` +
            `  TOTAL_USER_LATENCY = ${tTotalUserLatency} ms`
          );
        });

        // -------------------------------------------------------------
        // CORE INPUT-AWARE AUTO-SPEAK RULE:
        // - Typed input (inputMode === 'text') -> NEVER auto-speaks (remains silent)
        // - Voice input (inputMode === 'voice') -> Auto-speaks IF autoSpeak is enabled
        // -------------------------------------------------------------
        const shouldAutoPlay = (inputMode === 'voice') && (autoSpeak === true);

        if (shouldAutoPlay && aiMsg.voiceText) {
          const tTtsStart = performance.now ? performance.now() : Date.now();
          setVoiceState('SPEAKING');
          voiceService.speak(aiMsg.voiceText, language, {
            onStart: () => {
              const tAudioStart = Math.round((performance.now ? performance.now() : Date.now()) - tTtsStart);
              console.log(
                `[VOICE_E2E] inputMode=voice language=${language} ttsProvider=neural audioStart=${tAudioStart}ms total=${tAudioStart + tNetworkMs}ms`
              );
              setSpeakingId(newId);
              setVoiceState('SPEAKING');
            },
            onEnd: () => {
              setSpeakingId(null);
              setVoiceState('IDLE');
            },
            onError: () => {
              setSpeakingId(null);
              setVoiceState('IDLE');
            }
          });
        } else {
          setVoiceState('IDLE');
        }
      } else {
        setError(res?.error || 'AI generation operating in fallback mode.');
        setVoiceState('IDLE');
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Network error connecting to AI service.');
        setVoiceState('IDLE');
      }
    } finally {
      setLoading(false);
      isRequestInFlightRef.current = false;
      if (chatAbortControllerRef.current === abortController) {
        chatAbortControllerRef.current = null;
      }
    }
  };

  // ── Dispatch Socratic Hint ─────────────────────────────────────────────────
  const handleTriggerHint = async (lvl) => {
    if (loading || isRequestInFlightRef.current) return;
    setLoading(true);
    setError(null);
    setHintLevel(lvl);

    logActivity('AI_HINT', labId, experiment.title || labId, experiment.subject || 'Science', { level: lvl, language });

    try {
      const res = await getHint(input, context, getHistoryPayload(), lvl, language);
      if (res?.success && res?.data) {
        const d = res.data;
        const newId = Date.now() + 1;
        const aiMsg = {
          id: newId,
          sender: 'ai',
          text: `💡 **Socratic Hint (Level ${lvl}):**\n${d.hint}`,
          voiceText: d.voiceText || d.hint,
          suggestedPrompts: [
            lvl < 4 ? `Level ${lvl + 1} Hint` : 'Explain derivation',
            'Take a Quiz on this',
            'Generate Lab Report'
          ]
        };
        setMessages(prev => [...prev, aiMsg]);
      }
    } catch (err) {
      setError(err.message || 'Error fetching hint.');
    } finally {
      setLoading(false);
    }
  };

  const quizAbortControllerRef = useRef(null);
  const quizCacheRef = useRef({});

  // ── Standalone Quiz Trigger (Universal Instant Dynamic Local Synthesis) ───
  const handleOpenQuiz = () => {
    try {
      // 1. Instantly synthesize 5 dynamic, context-aware, 4-option questions from active context
      const dynamicQuiz = generateUniversalDynamicQuiz(
        context.experiment,
        context.simulation,
        { difficulty: 'medium' },
        language
      );

      // 2. Populate and open dedicated assessment modal instantly in < 1ms
      setActiveQuizData(dynamicQuiz);
      setIsGeneratingQuiz(false);
      setQuizModalOpen(true);
      setError(null);

      // 3. Log event asynchronously in background without blocking UI
      logActivity('QUIZ_STARTED', labId, experiment.title || labId, experiment.subject || 'Science').catch(() => {});
    } catch (err) {
      setError('Could not compile quiz: ' + err.message);
    }
  };

  const handleCloseQuiz = () => {
    if (quizAbortControllerRef.current) {
      quizAbortControllerRef.current.abort();
      quizAbortControllerRef.current = null;
    }
    setIsGeneratingQuiz(false);
    setQuizModalOpen(false);
  };

  // ── Standalone Report Trigger ──────────────────────────────────────────────
  const handleOpenReport = async () => {
    if (isGeneratingReport) return;
    setIsGeneratingReport(true);
    setReportModalOpen(true);
    setError(null);

    try {
      const res = await generateLabReport(context.experiment, context.simulation, context.student, language);
      if (res?.success && res?.data) {
        setActiveReportData(res.data);
        logActivity('REPORT_GENERATED', labId, experiment.title || labId, experiment.subject || 'Science', { reportTitle: res.data.title });
      } else {
        setError('Could not generate lab report.');
      }
    } catch (err) {
      setError(err.message || 'Report generation error.');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // ── Voice State Management ───────────────────────────────────────────────
  const toggleListening = () => {
    if (isListening || voiceState === 'LISTENING') {
      voiceService.stopListening();
      setIsListening(false);
      if (speechTranscript.trim() && !isRequestInFlightRef.current) {
        const text = speechTranscript.trim();
        setSpeechTranscript('');
        setInput('');
        setVoiceState('PROCESSING');
        handleSend(null, text, { inputMode: 'voice' });
      } else {
        setVoiceState('IDLE');
      }
      return;
    }

    if (voiceState === 'SPEAKING') {
      voiceService.stopSpeaking();
      setSpeakingId(null);
      setVoiceState('IDLE');
      return;
    }

    setSpeechTranscript('');
    voiceService.stop();
    setSpeakingId(null);

    voiceService.startListening(language, {
      onStart: () => {
        setIsListening(true);
        setVoiceState('LISTENING');
        setError(null);
      },
      onResult: ({ transcript, isFinal }) => {
        setSpeechTranscript(transcript);
        setInput(transcript);
        if (isFinal && transcript.trim() && !isRequestInFlightRef.current) {
          setIsListening(false);
          setVoiceState('PROCESSING');
          voiceService.stopListening();
          const text = transcript.trim();
          setSpeechTranscript('');
          setInput('');
          handleSend(null, text, { inputMode: 'voice' });
        }
      },
      onError: (err) => {
        setIsListening(false);
        setVoiceState('ERROR');
        setError(err.message || 'Microphone error.');
        setTimeout(() => setVoiceState('IDLE'), 3000);
      },
      onEnd: ({ transcript } = {}) => {
        setIsListening(false);
        const finalCandidate = transcript || speechTranscript;
        if (finalCandidate && finalCandidate.trim() && !isRequestInFlightRef.current && voiceState === 'LISTENING') {
          setVoiceState('PROCESSING');
          const text = finalCandidate.trim();
          setSpeechTranscript('');
          setInput('');
          handleSend(null, text, { inputMode: 'voice' });
        } else if (voiceState === 'LISTENING') {
          setVoiceState('IDLE');
        }
      }
    });
  };

  const handleSpeak = (msgId, voiceText) => {
    if (speakingId === msgId || (voiceState === 'SPEAKING' && speakingId === msgId)) {
      voiceService.stopSpeaking();
      setSpeakingId(null);
      setVoiceState('IDLE');
      return;
    }

    // Cancel any current utterance first
    voiceService.stopSpeaking();
    setSpeakingId(msgId);
    setVoiceState('SPEAKING');

    const tTtsStart = performance.now ? performance.now() : Date.now();

    voiceService.speak(voiceText, language, {
      onStart: () => {
        const tAudioStart = Math.round((performance.now ? performance.now() : Date.now()) - tTtsStart);
        console.log(
          `[VOICE_E2E] inputMode=manual_listen language=${language} ttsProvider=neural audioStart=${tAudioStart}ms`
        );
        setSpeakingId(msgId);
        setVoiceState('SPEAKING');
      },
      onEnd: () => {
        setSpeakingId(null);
        setVoiceState('IDLE');
      },
      onError: () => {
        setSpeakingId(null);
        setVoiceState('IDLE');
      }
    });
  };

  const handleChipClick = (e) => {
    const chip = e.target.closest('[data-prompt]');
    if (chip) handleSend(null, chip.dataset.prompt, { inputMode: 'text' });
  };

  const langCfg = LANG_CONFIG[language] || LANG_CONFIG.en;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '660px',
      background: 'linear-gradient(180deg, rgba(10, 15, 30, 0.98), rgba(6, 10, 22, 0.98))',
      border: '1px solid rgba(0, 225, 217, 0.28)',
      borderRadius: '16px',
      overflow: 'hidden',
      boxShadow: '0 12px 40px rgba(0, 0, 0, 0.5), 0 0 30px rgba(0, 225, 217, 0.05)',
      color: '#f8fafc',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      {/* ── Flagship Copilot Header ── */}
      <div style={{
        padding: '0.75rem 1rem',
        background: 'rgba(15, 23, 42, 0.95)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #00e1d9, #38bdf8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.1rem',
            color: '#0f172a',
            fontWeight: 800
          }}>
            🤖
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontWeight: 800, fontSize: '0.92rem', color: '#f8fafc', letterSpacing: '0.02em' }}>
                ViksitAI Copilot
              </span>
              <span style={{
                fontSize: '0.62rem',
                fontWeight: 700,
                background: voiceState === 'SPEAKING' ? 'rgba(0, 225, 217, 0.2)' : voiceState === 'LISTENING' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.15)',
                color: voiceState === 'SPEAKING' ? '#00e1d9' : voiceState === 'LISTENING' ? '#f87171' : '#4ade80',
                border: voiceState === 'SPEAKING' ? '1px solid rgba(0, 225, 217, 0.4)' : voiceState === 'LISTENING' ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(34, 197, 94, 0.3)',
                padding: '0.1rem 0.4rem',
                borderRadius: '8px'
              }}>
                {voiceState === 'SPEAKING' ? '🔊 Speaking' : voiceState === 'LISTENING' ? '🎙 Listening' : voiceState === 'PROCESSING' ? '🧠 Thinking' : '● Ready'}
              </span>
            </div>
            <div style={{ fontSize: '0.66rem', color: '#00e1d9' }}>
              Universal Lab Intelligence
            </div>
          </div>
        </div>

        {/* Controls: Auto-speak Toggle + Language Selector Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <button
            type="button"
            onClick={() => {
              const nextVal = !autoSpeak;
              setAutoSpeak(nextVal);
              if (!nextVal && voiceState === 'SPEAKING') {
                voiceService.stopSpeaking();
                setSpeakingId(null);
                setVoiceState('IDLE');
              }
            }}
            title="Auto-speak responses when using Voice input (Typed questions remain silent with manual Listen button)"
            style={{
              background: autoSpeak ? 'rgba(0, 225, 217, 0.15)' : 'rgba(255, 255, 255, 0.05)',
              border: autoSpeak ? '1px solid rgba(0, 225, 217, 0.4)' : '1px solid rgba(255, 255, 255, 0.1)',
              color: autoSpeak ? '#00e1d9' : '#64748b',
              borderRadius: '8px',
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '0.25rem 0.55rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem'
            }}
          >
            <span>{autoSpeak ? '🔊 Auto-speak' : '🔇 Mute Auto-speak'}</span>
          </button>

          <select
            aria-label="Select AI Language"
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            style={{
              background: 'rgba(0, 225, 217, 0.08)',
              border: '1px solid rgba(0, 225, 217, 0.3)',
              color: '#00e1d9',
              borderRadius: '8px',
              fontSize: '0.74rem',
              fontWeight: 600,
              padding: '0.25rem 0.55rem',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            {Object.entries(LANG_CONFIG).map(([k, v]) => (
              <option key={k} value={k} style={{ background: '#0f172a', color: '#f8fafc' }}>
                {v.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Main Scroll Area ── */}
      <div
        onClick={handleChipClick}
        style={{ flex: 1, overflowY: 'auto', padding: '0.85rem' }}
      >
        {/* Dynamic Live Telemetry Card */}
        <AITelemetryCard context={context} language={language} />

        {/* Messages */}
        {messages.map(m => (
          <AIResponseCard
            key={m.id}
            msg={m}
            onSpeak={handleSpeak}
            speakingId={speakingId}
            onCopy={(t) => navigator.clipboard && navigator.clipboard.writeText(t)}
            language={language}
          />
        ))}

        {loading && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.78rem',
            color: '#38bdf8',
            margin: '0.5rem 0',
            background: 'rgba(56, 189, 248, 0.08)',
            padding: '0.5rem 0.8rem',
            borderRadius: '8px'
          }}>
            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" style={{ width: '14px', height: '14px' }}></span>
            <span>{langCfg.thinking}</span>
          </div>
        )}

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#fca5a5',
            padding: '0.55rem 0.8rem',
            borderRadius: '8px',
            fontSize: '0.76rem',
            marginBottom: '0.5rem'
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Live Voice State Waveform & Processing Banner */}
        {voiceState === 'LISTENING' && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.14)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: '10px',
            padding: '0.75rem 1rem',
            marginBottom: '0.6rem',
            fontSize: '0.8rem',
            boxShadow: '0 0 15px rgba(239, 68, 68, 0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#f87171', fontWeight: 700 }}>
                <span style={{ animation: 'pulse 1s infinite' }}>🔴</span>
                <span>{langCfg.listening}</span>
              </div>
              <button
                type="button"
                onClick={toggleListening}
                style={{
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '0.15rem 0.55rem',
                  fontSize: '0.7rem',
                  cursor: 'pointer',
                  fontWeight: 700
                }}
              >
                Done
              </button>
            </div>
            <div style={{ color: '#f1f5f9', fontStyle: 'italic', fontSize: '0.84rem' }}>
              "{speechTranscript || langCfg.speakPrompt}"
            </div>
          </div>
        )}

        {voiceState === 'PROCESSING' && (
          <div style={{
            background: 'rgba(56, 189, 248, 0.12)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            borderRadius: '10px',
            padding: '0.6rem 1rem',
            marginBottom: '0.6rem',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#38bdf8'
          }}>
            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" style={{ width: '12px', height: '12px' }}></span>
            <span>Synthesizing answer in {langCfg.label}...</span>
          </div>
        )}

        {voiceState === 'SPEAKING' && (
          <div style={{
            background: 'rgba(0, 225, 217, 0.12)',
            border: '1px solid rgba(0, 225, 217, 0.35)',
            borderRadius: '10px',
            padding: '0.6rem 1rem',
            marginBottom: '0.6rem',
            fontSize: '0.8rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#00e1d9', fontWeight: 700 }}>
              <span>🔊</span>
              <span>Speaking response in {langCfg.label}...</span>
            </div>
            <button
              type="button"
              onClick={() => {
                voiceService.stopSpeaking('user_stop_bar_button');
                setVoiceState('IDLE');
                setSpeakingId(null);
              }}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#e2e8f0',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '4px',
                padding: '0.15rem 0.5rem',
                fontSize: '0.7rem',
                cursor: 'pointer'
              }}
            >
              Stop Audio
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Socratic Hint Progressive Selector Bar ── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.3rem',
        padding: '0.4rem 0.75rem',
        background: 'rgba(15, 23, 42, 0.85)',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        fontSize: '0.72rem'
      }}>
        <span style={{ color: '#facc15', fontWeight: 700, marginRight: '0.2rem' }}>💡 Hints:</span>
        {[
          { lvl: 1, label: 'L1: Nudge' },
          { lvl: 2, label: 'L2: Clue' },
          { lvl: 3, label: 'L3: Setup' },
          { lvl: 4, label: 'L4: Derivation' }
        ].map(({ lvl, label }) => (
          <button
            key={lvl}
            type="button"
            disabled={loading}
            onClick={() => handleTriggerHint(lvl)}
            style={{
              flex: 1,
              padding: '0.25rem 0.4rem',
              borderRadius: '6px',
              background: hintLevel === lvl ? 'rgba(250, 204, 21, 0.15)' : 'rgba(255, 255, 255, 0.03)',
              border: hintLevel === lvl ? '1px solid rgba(250, 204, 21, 0.4)' : '1px solid rgba(255, 255, 255, 0.06)',
              color: hintLevel === lvl ? '#facc15' : '#94a3b8',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.7rem',
              transition: 'all 0.2s'
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Action Strip (Quiz & Report Modals) ── */}
      <div style={{
        display: 'flex',
        gap: '0.4rem',
        padding: '0.45rem 0.75rem',
        background: 'rgba(10, 15, 30, 0.9)',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)'
      }}>
        <button
          type="button"
          disabled={loading || isGeneratingQuiz}
          onClick={handleOpenQuiz}
          style={{
            flex: 1,
            padding: '0.45rem 0.6rem',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, rgba(0, 225, 217, 0.15), rgba(56, 189, 248, 0.1))',
            border: '1px solid rgba(0, 225, 217, 0.3)',
            color: '#00e1d9',
            fontWeight: 700,
            fontSize: '0.78rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.35rem',
            transition: 'all 0.2s'
          }}
        >
          <span>📝</span> {isGeneratingQuiz ? 'Building Quiz...' : 'Take Assessment'}
        </button>

        <button
          type="button"
          disabled={loading || isGeneratingReport}
          onClick={handleOpenReport}
          style={{
            flex: 1,
            padding: '0.45rem 0.6rem',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.15), rgba(129, 140, 248, 0.1))',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            color: '#38bdf8',
            fontWeight: 700,
            fontSize: '0.78rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.35rem',
            transition: 'all 0.2s'
          }}
        >
          <span>📄</span> {isGeneratingReport ? 'Compiling...' : 'Lab Report'}
        </button>
      </div>

      {/* ── Input Bar ── */}
      <form
        onSubmit={(e) => handleSend(e, null, { inputMode: 'text' })}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.45rem',
          padding: '0.65rem 0.75rem',
          background: 'rgba(10, 15, 30, 0.98)',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)'
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={langCfg.placeholder}
          disabled={loading}
          style={{
            flex: 1,
            padding: '0.5rem 0.85rem',
            borderRadius: '10px',
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            color: '#f8fafc',
            fontSize: '0.84rem',
            outline: 'none',
            transition: 'border 0.2s'
          }}
        />

        <button
          type="button"
          onClick={toggleListening}
          title={voiceState === 'SPEAKING' ? 'Stop AI voice playback' : isListening ? 'Stop listening & auto-send' : 'Speak with ViksitAI (Microphone)'}
          style={{
            padding: '0.5rem 0.85rem',
            borderRadius: '10px',
            background: voiceState === 'SPEAKING'
              ? 'linear-gradient(135deg, #f59e0b, #d97706)'
              : isListening
              ? '#ef4444'
              : 'rgba(255, 255, 255, 0.06)',
            border: voiceState === 'SPEAKING'
              ? '1px solid #fbbf24'
              : isListening
              ? '1px solid #ef4444'
              : '1px solid rgba(255, 255, 255, 0.12)',
            color: '#f8fafc',
            cursor: 'pointer',
            fontSize: '0.82rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            transition: 'all 0.2s',
            boxShadow: isListening ? '0 0 12px rgba(239, 68, 68, 0.5)' : voiceState === 'SPEAKING' ? '0 0 10px rgba(245, 158, 11, 0.4)' : 'none'
          }}
        >
          <span>{voiceState === 'SPEAKING' ? '⏹' : isListening ? '🔴' : voiceState === 'PROCESSING' ? '⏳' : '🎙'}</span>
          <span>{voiceState === 'SPEAKING' ? 'Stop' : isListening ? 'Listening...' : voiceState === 'PROCESSING' ? 'Thinking...' : 'Speak'}</span>
        </button>

        <button
          type="submit"
          disabled={loading || !input.trim()}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '10px',
            background: loading || !input.trim() ? '#334155' : 'linear-gradient(135deg, #00e1d9, #38bdf8)',
            color: loading || !input.trim() ? '#94a3b8' : '#0f172a',
            border: 'none',
            fontWeight: 800,
            fontSize: '0.84rem',
            cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s'
          }}
        >
          Send
        </button>
      </form>

      {/* ── Standalone Quiz Assessment Modal ── */}
      <QuizModal
        isOpen={quizModalOpen}
        onClose={handleCloseQuiz}
        quizData={activeQuizData}
        experimentContext={context}
        language={language}
        onGenerateReport={handleOpenReport}
        isLoading={isGeneratingQuiz}
      />

      {/* ── Standalone Academic Lab Report Modal ── */}
      <LabReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        report={activeReportData}
        experimentTitle={experiment.title}
        experimentSubject={experiment.subject}
        isLoading={isGeneratingReport}
      />
    </div>
  );
};

export default AIAssistant;
