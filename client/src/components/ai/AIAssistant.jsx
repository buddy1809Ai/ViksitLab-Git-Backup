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

  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of conversation
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Transform internal messages array into history payload format expected by backend
  const getHistoryPayload = () => {
    return messages.map(m => ({
      role: m.sender === 'ai' ? 'assistant' : 'user',
      content: m.text
    })).slice(-10);
  };

  const handleSend = async (e, textOverride = null) => {
    if (e) e.preventDefault();
    const query = (textOverride || input).trim();
    if (!query || loading) return;

    // Check if user clicked a Quiz trigger prompt
    if (query.includes('Quiz') || query.includes('quiz') || query.includes('Test my knowledge')) {
      handleRequestQuiz();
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
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    if (!textOverride) setInput('');
    setLoading(true);
    setError(null);

    try {
      const historyPayload = updatedMessages.map(m => ({
        role: m.sender === 'ai' ? 'assistant' : 'user',
        content: m.text
      })).slice(-10);

      const res = await askAIAssistant(query, context, historyPayload, language);

      if (res && res.success && res.data) {
        const aiData = res.data;
        const aiMsg = {
          id: Date.now() + 1,
          sender: 'ai',
          text: aiData.reply || 'I am ready to help with your lab experiment.',
          suggestedPrompts: aiData.suggestedPrompts || [],
          voiceText: aiData.voiceText || aiData.reply || '',
          relatedConcept: aiData.relatedConcept || null
        };
        setMessages(prev => [...prev, aiMsg]);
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

    const updatedMessages = [...messages, userHintMsg];
    setMessages(updatedMessages);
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

        // Advance to next progressive hint level (1 -> 2 -> 3 -> 4 -> 1)
        setHintLevel(prev => (prev >= 4 ? 1 : prev + 1));
      } else {
        setError((res && res.error) ? res.error : 'Failed to retrieve hint.');
      }
    } catch (err) {
      console.error('[ViksitAI] Hint UI Error:', err);
      setError(err.message || 'Error fetching hint.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestQuiz = async () => {
    if (loading) return;

    const userQuizMsg = {
      id: Date.now(),
      sender: 'user',
      text: '📝 Generating an AI Quiz for this lab...'
    };

    setMessages(prev => [...prev, userQuizMsg]);
    setLoading(true);
    setError(null);

    try {
      const res = await generateQuiz(
        context.experiment || {},
        context.simulation || {},
        { difficulty: 'medium', questionCount: 3, questionTypes: ['mcq', 'true_false'] },
        language
      );

      if (res && res.success && res.data) {
        const quizData = res.data;
        const formattedQuestions = (quizData.questions || []).map((q, idx) =>
          `**Q${idx + 1} (${q.type.toUpperCase()})**: ${q.question}\nOptions: ${q.options.join(', ')}`
        ).join('\n\n');

        const aiMsg = {
          id: Date.now() + 1,
          sender: 'ai',
          text: `📝 **AI Generated Quiz (${quizData.experimentTitle || 'Lab'})**:\n\n${formattedQuestions}`,
          suggestedPrompts: [
            'Evaluate Q1',
            'Give me another quiz',
            'Explain Newton laws again'
          ],
          voiceText: `Generated a ${quizData.questionCount} question quiz for ${quizData.experimentTitle || 'this experiment'}.`,
          isQuiz: true
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        setError((res && res.error) ? res.error : 'Failed to generate AI quiz.');
      }
    } catch (err) {
      console.error('[ViksitAI] Quiz UI Error:', err);
      setError(err.message || 'Error generating quiz.');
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
          `💪 **Strengths**: ${perfData.strengths.join(', ') || 'Keep practicing!'}\n` +
          `🎯 **Focus Topics**: ${perfData.weakTopics.join(', ') || 'All topics on track!'}\n` +
          `📈 **Trend**: ${perfData.trend?.status || 'Active'} — ${perfData.trend?.evidence || ''}\n\n` +
          `✨ *${perfData.encouragement}*`;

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
          `**Parameters Used**:\n${report.parameters.map(p => `  • ${p}`).join('\n')}\n\n` +
          `**Observations**:\n${report.observations.map(o => `  • ${o}`).join('\n')}\n\n` +
          `**Calculations**:\n${report.calculations.map(c => `  • ${c}`).join('\n')}\n\n` +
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
    const cleanText = textToSpeak || '';
    const utterance = new SpeechSynthesisUtterance(cleanText);

    // Set voice language based on current selection
    if (language === 'hi') utterance.lang = 'hi-IN';
    else if (language === 'mr') utterance.lang = 'mr-IN';
    else utterance.lang = 'en-US';

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="ai-assistant">
      <div className="ai-assistant-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          🤖 ViksitAI Lab Guide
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
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', opacity: 0.8 }}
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

      <form className="ai-assistant-input-row" onSubmit={(e) => handleSend(e)}>
        <input 
          type="text" 
          placeholder={language === 'hi' ? 'सवाल पूछें...' : language === 'mr' ? 'प्रश्न विचारा...' : 'Ask about formula, hypothesis...'} 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          className="form-control"
          disabled={loading}
        />
        <Button type="submit" variant="primary" disabled={loading || !input.trim()}>
          {loading ? '...' : 'Send'}
        </Button>
      </form>
    </div>
  );
};

export default AIAssistant;
