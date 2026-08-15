import React, { useState, useEffect, useRef } from 'react';
import { askAIAssistant, getHint, generateQuiz, evaluateAnswer, analyzePerformance, generateLabReport } from '../../services/aiAPI';
import Button from '../common/Button';

const AIAssistant = ({ context = {} }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'Hello! I am your ViksitLab AI Assistant. Ask me anything about your current experiment, click "💡 Get Hint" for Socratic guidance, request a Quiz, analyze performance, or generate a Lab Report.',
      suggestedPrompts: [
        'What formula applies here?',
        'How does mass affect acceleration?',
        'Give me a hint for the current step.',
        '📝 Test my knowledge with a Quiz',
        '📊 Analyze my learning performance',
        '📄 Generate Lab Report'
      ],
      voiceText: 'Hello! I am your ViksitLab AI Assistant. Ask me anything about your current experiment.'
    }
  ]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('en');
  const [hintLevel, setHintLevel] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Auto-scroll to bottom of conversation
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Clean up speech recognition & synthesis on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Helper: Return BCP-47 language code based on selected UI language
  const getLangCode = (lang) => {
    switch (lang) {
      case 'hi': return 'hi-IN';
      case 'mr': return 'mr-IN';
      case 'hinglish': return 'en-IN';
      case 'en':
      default: return 'en-US';
    }
  };

  // Transform internal messages array into history payload format expected by backend
  const getHistoryPayload = () => {
    return messages.map(m => ({
      role: m.sender === 'ai' ? 'assistant' : 'user',
      content: m.text
    })).slice(-10);
  };

  const handleSend = async (e, textOverride = null, isVoiceQuestion = false) => {
    if (e) e.preventDefault();
    const query = (textOverride || input).trim();
    if (!query || loading) return;

    // Check if user clicked a Quiz trigger prompt
    if (query.includes('Quiz') || query.includes('quiz') || query.includes('Test my knowledge')) {
      handleRequestQuiz();
      if (!textOverride) setInput('');
      return;
    }

    // Check if user clicked Answer Evaluation trigger prompt
    if (query.includes('Evaluate') || query.includes('evaluate')) {
      handleEvaluateAnswer(query);
      if (!textOverride) setInput('');
      return;
    }

    // Check if user clicked Performance Analysis trigger prompt
    if (query.includes('Analyze my learning performance') || query.includes('performance') || query.includes('Performance')) {
      handleRequestPerformanceAnalysis();
      if (!textOverride) setInput('');
      return;
    }

    // Check if user clicked Lab Report trigger prompt
    if (query.includes('Lab Report') || query.includes('report') || query.includes('Report')) {
      handleRequestLabReport();
      if (!textOverride) setInput('');
      return;
    }

    const userMsg = { id: Date.now(), sender: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setLoading(true);
    setError(null);

    try {
      const historyPayload = getHistoryPayload();

      const res = await askAIAssistant(query, context, historyPayload, language);

      if (res && res.success && res.data) {
        const aiData = res.data;
        const newMsgId = Date.now() + 1;
        const aiMsg = {
          id: newMsgId,
          sender: 'ai',
          text: aiData.reply || 'I am ready to help with your lab experiment.',
          suggestedPrompts: aiData.suggestedPrompts || [],
          voiceText: aiData.voiceText || aiData.reply || '',
          relatedConcept: aiData.relatedConcept || null
        };
        setMessages(prev => [...prev, aiMsg]);

        // If question was asked via microphone, automatically read response aloud!
        if (isVoiceQuestion && aiMsg.voiceText) {
          setTimeout(() => {
            handleSpeak(newMsgId, aiMsg.voiceText);
          }, 300);
        }
      } else {
        const errorMsg = (res && res.error) ? res.error : 'Unable to connect to AI Assistant.';
        setError(errorMsg);
      }
    } catch (err) {
      console.error('[ViksitAI] Chat UI Error:', err);
      setError(err.message || 'Network error occurred while reaching AI Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestHint = async () => {
    if (loading) return;

    const userHintMsg = {
      id: Date.now(),
      sender: 'user',
      text: `[Requested Hint - Level ${hintLevel}]`
    };

    setMessages(prev => [...prev, userHintMsg]);
    setLoading(true);
    setError(null);

    try {
      const historyPayload = getHistoryPayload();
      const res = await getHint('', context, historyPayload, hintLevel, language);

      if (res && res.success && res.data) {
        const hintData = res.data;
        const aiMsg = {
          id: Date.now() + 1,
          sender: 'ai',
          text: `💡 **Hint (Level ${hintData.level}/4)**: ${hintData.hint}\n\n*Nudge*: ${hintData.nudge}`,
          suggestedPrompts: [
            hintLevel < 4 ? `Give me Level ${hintLevel + 1} Hint` : 'Explain the full solution',
            'Show formula derivation',
            'I understand, let us continue'
          ],
          voiceText: `${hintData.hint}. ${hintData.nudge}`,
          isHint: true,
          level: hintData.level
        };
        setMessages(prev => [...prev, aiMsg]);
        if (hintLevel < 4) setHintLevel(prev => prev + 1);
      } else {
        setError((res && res.error) ? res.error : 'Failed to fetch hint.');
      }
    } catch (err) {
      console.error('[ViksitAI] Hint UI Error:', err);
      setError(err.message || 'Error requesting hint.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestQuiz = async () => {
    if (loading) return;

    const userQuizMsg = {
      id: Date.now(),
      sender: 'user',
      text: '📝 Requesting an AI Quiz...'
    };

    setMessages(prev => [...prev, userQuizMsg]);
    setLoading(true);
    setError(null);

    try {
      const res = await generateQuiz('medium', 2, context.experiment || {}, context.simulation || {}, language);

      if (res && res.success && res.data) {
        const quizData = res.data;
        const questionsList = quizData.questions || [];

        let quizFormattedText = `📝 **AI Quiz (${quizData.difficulty || 'medium'} difficulty)**\n\n`;
        questionsList.forEach((q, idx) => {
          quizFormattedText += `**Q${idx + 1}**: ${q.question}\n`;
          if (q.options && q.options.length > 0) {
            quizFormattedText += `   Options: ${q.options.join(', ')}\n`;
          }
          quizFormattedText += `   *Concept*: ${q.concept || 'Physics'}\n\n`;
        });
        quizFormattedText += `*Type your answer below (e.g. "Evaluate: Q1 option 3" or "Answer: True")*`;

        const aiMsg = {
          id: Date.now() + 1,
          sender: 'ai',
          text: quizFormattedText,
          suggestedPrompts: questionsList.length > 0 ? [
            `Evaluate: Q1 is ${questionsList[0]?.correctAnswer || 'correct'}`,
            'Give me another quiz question',
            'Explain the theory behind this quiz'
          ] : ['Request another quiz'],
          voiceText: `Quiz generated with ${questionsList.length} questions. First question: ${questionsList[0]?.question || ''}`
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        setError((res && res.error) ? res.error : 'Failed to generate quiz.');
      }
    } catch (err) {
      console.error('[ViksitAI] Quiz UI Error:', err);
      setError(err.message || 'Error generating quiz.');
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluateAnswer = async (queryText) => {
    if (loading) return;

    setLoading(true);
    setError(null);

    const mockQuestion = {
      question: "Under Newton's Second Law, if net force is doubled while mass is constant, what happens to acceleration?",
      type: 'mcq',
      options: ['It is halved', 'It remains constant', 'It is doubled', 'It is quadrupled'],
      correctAnswer: 'It is doubled',
      concept: "Newton's Second Law"
    };

    try {
      const res = await evaluateAnswer(mockQuestion, queryText, language);

      if (res && res.success && res.data) {
        const evalData = res.data;
        const evalSummary = evalData.correct
          ? `✅ **Correct!** (Score: ${evalData.score}/1)\n\n${evalData.feedback}`
          : `❌ **Needs Review** (Score: ${evalData.score}/1)\n\n${evalData.feedback}\n\n💡 *Concept Gap*: ${evalData.conceptGap || 'Re-verify formula F = ma'}\n*Hint*: ${evalData.hint || 'Check mass and force relationship'}`;

        const aiMsg = {
          id: Date.now() + 1,
          sender: 'ai',
          text: evalSummary,
          suggestedPrompts: [
            'Give me another quiz question',
            'Explain this formula again',
            '📄 Generate Lab Report'
          ],
          voiceText: evalData.voiceText || evalData.feedback || ''
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        setError((res && res.error) ? res.error : 'Failed to evaluate quiz answer.');
      }
    } catch (err) {
      console.error('[ViksitAI] Evaluation UI Error:', err);
      setError(err.message || 'Error evaluating quiz answer.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPerformanceAnalysis = async () => {
    if (loading) return;

    const userPerfMsg = {
      id: Date.now(),
      sender: 'user',
      text: '📊 Analyzing my learning performance...'
    };

    setMessages(prev => [...prev, userPerfMsg]);
    setLoading(true);
    setError(null);

    try {
      const res = await analyzePerformance(
        context.studentPerformance || {},
        context.student || {},
        context.availableExperiments || [],
        language
      );

      if (res && res.success && res.data) {
        const perfData = res.data;
        const textSummary = `📊 **AI Performance Analysis**:\n${perfData.summary}\n\n` +
          `💪 **Strengths**: ${perfData.strengths?.join(', ') || 'Keep practicing!'}\n` +
          `🎯 **Focus Topics**: ${perfData.weakTopics?.join(', ') || 'All topics on track!'}\n` +
          `📈 **Trend**: ${perfData.trend?.status || 'Active'} — ${perfData.trend?.evidence || ''}\n\n` +
          `✨ *${perfData.encouragement || ''}*`;

        const aiMsg = {
          id: Date.now() + 1,
          sender: 'ai',
          text: textSummary,
          suggestedPrompts: [
            'How can I improve weak topics?',
            'Give me a hard quiz on weak topics',
            'What experiment should I do next?'
          ],
          voiceText: perfData.voiceText || perfData.summary || ''
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        setError((res && res.error) ? res.error : 'Failed to analyze performance.');
      }
    } catch (err) {
      console.error('[ViksitAI] Performance UI Error:', err);
      setError(err.message || 'Error fetching performance analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestLabReport = async () => {
    if (loading) return;

    const userReportMsg = {
      id: Date.now(),
      sender: 'user',
      text: '📄 Generating AI Lab Report...'
    };

    setMessages(prev => [...prev, userReportMsg]);
    setLoading(true);
    setError(null);

    try {
      const res = await generateLabReport(
        context.experiment || {},
        context.simulation || {},
        context.student || {},
        language
      );

      if (res && res.success && res.data) {
        const report = res.data;
        const formattedReport = `📄 **AI Lab Report: ${report.title}**\n\n` +
          `**Objective**: ${report.objective}\n\n` +
          `**Theory**: ${report.theory}\n\n` +
          `**Formula**: ${report.formula}\n\n` +
          `**Parameters Used**:\n${report.parameters?.map(p => `  • ${p}`).join('\n') || ''}\n\n` +
          `**Observations**:\n${report.observations?.map(o => `  • ${o}`).join('\n') || ''}\n\n` +
          `**Calculations**:\n${report.calculations?.map(c => `  • ${c}`).join('\n') || ''}\n\n` +
          `**Conclusion**: ${report.conclusion}`;

        const aiMsg = {
          id: Date.now() + 1,
          sender: 'ai',
          text: formattedReport,
          suggestedPrompts: [
            'Export report summary',
            'Ask a follow-up question',
            'Test me with a quiz on this lab'
          ],
          voiceText: report.voiceText || `Lab report generated for ${report.title}.`
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        setError((res && res.error) ? res.error : 'Failed to generate lab report.');
      }
    } catch (err) {
      console.error('[ViksitAI] Lab Report UI Error:', err);
      setError(err.message || 'Error generating lab report.');
    } finally {
      setLoading(false);
    }
  };

  const [permissionState, setPermissionState] = useState('unknown');

  // Check initial microphone permission state if query API is available
  useEffect(() => {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'microphone' })
        .then(result => {
          setPermissionState(result.state);
          result.onchange = () => setPermissionState(result.state);
        })
        .catch(() => {});
    }
  }, []);

  // Web Speech API Microphone Recognition Handler
  const toggleListening = async () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('Voice input is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    if (permissionState === 'denied') {
      setError('Microphone permission is blocked by browser. Please click the lock/tune icon near the URL bar to allow microphone access for localhost.');
      return;
    }

    // Explicitly request media permission to trigger browser permission modal if prompt
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop());
        setPermissionState('granted');
      } catch (err) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setPermissionState('denied');
          setError('Microphone permission was not allowed. Click the lock/tune icon in your browser address bar to grant access for localhost.');
          return;
        }
      }
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = getLangCode(language);

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput(transcript);
          setIsListening(false);
          // Automatically send recognized question and auto-speak response
          handleSend(null, transcript, true);
        }
      };

      recognition.onerror = (event) => {
        console.warn('[ViksitAI] Speech Recognition Error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setPermissionState('denied');
          setError('Microphone permission blocked by browser. Click the lock icon near your browser address bar to allow microphone for http://localhost:5177.');
        } else if (event.error === 'no-speech') {
          // Reset silently
        } else {
          setError(`Voice input notice: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error('[ViksitAI] Failed to start microphone:', err);
      setIsListening(false);
      setError('Microphone access notice: ' + (err.message || 'Please check browser settings.'));
    }
  };

  // Text-to-Speech Output Handler
  const handleSpeak = (msgId, textToSpeak) => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in your browser.');
      return;
    }

    if (speakingId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = (textToSpeak || '').replace(/[*#`$\\]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);

    utterance.lang = getLangCode(language);

    // Pick best matching voice for selected language if available
    const voices = window.speechSynthesis.getVoices();
    const targetLang = getLangCode(language);
    const matchedVoice = voices.find(v => v.lang === targetLang || v.lang.startsWith(targetLang.split('-')[0]));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="ai-assistant">
      <div className="ai-assistant-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          🤖 ViksitAI Lab Guide
          {isListening && <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 'bold' }}>🔴 Listening...</span>}
          {speakingId && <span style={{ fontSize: '0.75rem', color: '#00e1d9', fontWeight: 'bold' }}>🔊 Speaking...</span>}
        </h4>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="form-control"
            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid rgba(255,255,255,0.1)' }}
            title="Select AI Response Language"
          >
            <option value="en">English 🇬🇧</option>
            <option value="hi">हिंदी 🇮🇳</option>
            <option value="mr">मराठी 🇮🇳</option>
            <option value="hinglish">Hinglish 🗣️</option>
          </select>
          <Button
            variant="outline"
            type="button"
            onClick={handleRequestHint}
            disabled={loading}
            style={{ fontSize: '0.8rem', padding: '0.25rem 0.6rem' }}
            title={`Get Level ${hintLevel} Socratic Hint`}
          >
            💡 Hint ({hintLevel}/4)
          </Button>
        </div>
      </div>

      <div className="ai-assistant-messages">
        {messages.map(msg => (
          <div key={msg.id} className={`message message-${msg.sender}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="message-sender">{msg.sender === 'ai' ? 'ViksitAI' : 'You'}</span>
              {msg.sender === 'ai' && msg.voiceText && (
                <button
                  type="button"
                  onClick={() => handleSpeak(msg.id, msg.voiceText)}
                  style={{
                    background: speakingId === msg.id ? 'rgba(239, 68, 68, 0.2)' : 'rgba(0, 225, 217, 0.15)',
                    border: speakingId === msg.id ? '1px solid #ef4444' : '1px solid #00e1d9',
                    color: speakingId === msg.id ? '#f87171' : '#00e1d9',
                    borderRadius: '6px',
                    padding: '0.2rem 0.55rem',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                  title="Read aloud"
                >
                  {speakingId === msg.id ? '🔊 Stop' : '🔈 Listen'}
                </button>
              )}
            </div>

            <p className="message-text" style={{ whiteSpace: 'pre-wrap', margin: '0.25rem 0 0.5rem 0' }}>
              {msg.text}
            </p>

            {msg.sender === 'ai' && msg.suggestedPrompts && msg.suggestedPrompts.length > 0 && (
              <div className="suggested-prompts" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.5rem' }}>
                {msg.suggestedPrompts.map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(null, promptText)}
                    disabled={loading}
                    style={{
                      fontSize: '0.75rem',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '12px',
                      background: 'rgba(0, 225, 217, 0.1)',
                      color: 'var(--primary-cyan, #00e1d9)',
                      border: '1px solid rgba(0, 225, 217, 0.25)',
                      cursor: 'pointer'
                    }}
                  >
                    💬 {promptText}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="message message-ai" style={{ opacity: 0.7 }}>
            <span className="message-sender">ViksitAI</span>
            <p className="message-text">🤔 Analyzing simulation state & lab theory...</p>
          </div>
        )}

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.8rem', margin: '0.5rem 0' }}>
            ⚠️ {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form className="ai-assistant-input-row" onSubmit={(e) => handleSend(e)} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <input 
          type="text" 
          placeholder={isListening ? 'Listening...' : language === 'hi' ? 'सवाल पूछें...' : language === 'mr' ? 'प्रश्न विचारा...' : 'Ask about formula, hypothesis...'} 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          className="form-control"
          disabled={loading || isListening}
          style={{ flex: 1 }}
        />
        <button
          type="button"
          onClick={toggleListening}
          disabled={loading}
          style={{
            background: isListening
              ? '#ef4444'
              : permissionState === 'denied'
              ? 'rgba(239, 68, 68, 0.2)'
              : 'rgba(0, 225, 217, 0.2)',
            border: isListening
              ? '1px solid #dc2626'
              : permissionState === 'denied'
              ? '1px solid #ef4444'
              : '1px solid #00e1d9',
            color: permissionState === 'denied' ? '#f87171' : '#ffffff',
            borderRadius: '8px',
            padding: '0.45rem 0.75rem',
            cursor: 'pointer',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            fontSize: '0.85rem'
          }}
          title={
            permissionState === 'denied'
              ? 'Microphone blocked — Click lock icon near URL bar to allow microphone'
              : isListening
              ? 'Click to stop listening'
              : 'Click to speak question'
          }
        >
          {isListening
            ? '🔴 Listening...'
            : permissionState === 'denied'
            ? '🎙️ Mic Blocked'
            : '🎙️ Speak'}
        </button>
        <Button type="submit" variant="primary" disabled={loading || !input.trim() || isListening}>
          {loading ? '...' : 'Send'}
        </Button>
      </form>
    </div>
  );
};

export default AIAssistant;
