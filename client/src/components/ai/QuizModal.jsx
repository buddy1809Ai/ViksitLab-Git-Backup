import React, { useState, useEffect, useCallback, useRef } from 'react';
import { saveQuizAttempt, logActivity } from '../../services/performanceAPI';

/**
 * QuizModal — Flagship Standalone AI Assessment Experience
 * 
 * Features:
 * - Dedicated full-screen glass modal (NEVER inside chat)
 * - 5 Questions, 4 Options (A/B/C/D), 1 Correct Answer
 * - Real-time progress bar, timer, and keyboard navigation (1-4, A-D)
 * - Answers hidden until final submission
 * - Comprehensive Concept Mastery & Question Review breakdown
 * - Automatic persistence to ViksitLab Performance backend
 */
export const QuizModal = ({
  isOpen,
  onClose,
  quizData,
  experimentContext = {},
  language = 'en',
  onGenerateReport,
  isLoading = false
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // questionId -> optionId
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef(null);

  const experiment = experimentContext?.experiment || {};
  const expTitle = experiment.title || quizData?.experimentTitle || 'Virtual Science Lab';
  const questions = quizData?.questions || [];
  const totalQuestions = questions.length || 5;

  // Timer lifecycle
  useEffect(() => {
    if (isOpen && !isSubmitted && !isLoading && questions.length > 0) {
      setElapsedSeconds(0);
      timerRef.current = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, isSubmitted, isLoading, questions.length]);

  // Reset state when opening a new quiz
  useEffect(() => {
    if (isOpen) {
      setCurrentIdx(0);
      setSelectedAnswers({});
      setIsSubmitted(false);
      setElapsedSeconds(0);
    }
  }, [isOpen, quizData]);

  // Keyboard navigation for options (A-D, 1-4, Enter)
  useEffect(() => {
    if (!isOpen || isSubmitted || isLoading || questions.length === 0) return;

    const handleKeyDown = (e) => {
      const key = e.key.toUpperCase();
      const currentQ = questions[currentIdx];
      if (!currentQ) return;

      const keyToOption = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', 'A': 'A', 'B': 'B', 'C': 'C', 'D': 'D' };
      if (keyToOption[key]) {
        setSelectedAnswers(prev => ({ ...prev, [currentQ.id || currentIdx]: keyToOption[key] }));
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (currentIdx < totalQuestions - 1) {
          setCurrentIdx(prev => prev + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentIdx > 0) {
          setCurrentIdx(prev => prev - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitted, isLoading, currentIdx, questions, totalQuestions]);

  if (!isOpen) return null;

  // Render Instant Loading State
  if (isLoading || !quizData || questions.length === 0) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Loading ViksitAI Assessment"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          background: 'rgba(5, 10, 25, 0.94)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          fontFamily: 'Inter, system-ui, sans-serif'
        }}
      >
        <div style={{
          background: '#0a0f24',
          border: '1px solid rgba(0, 225, 217, 0.3)',
          borderRadius: '20px',
          width: '100%',
          maxWidth: '560px',
          padding: '2.5rem 2rem',
          textAlign: 'center',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 40px rgba(0, 225, 217, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.2rem'
        }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(0, 225, 217, 0.2), rgba(56, 189, 248, 0.2))',
            border: '1px solid rgba(0, 225, 217, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.8rem'
          }}>
            📝
          </div>

          <div>
            <h3 style={{ margin: '0 0 0.4rem 0', color: '#f8fafc', fontSize: '1.2rem', fontWeight: 800 }}>
              Generating Lab Assessment
            </h3>
            <p style={{ margin: 0, color: '#00e1d9', fontSize: '0.85rem', fontWeight: 600 }}>
              {expTitle}
            </p>
          </div>

          <div style={{
            width: '100%',
            height: '4px',
            background: 'rgba(255, 255, 255, 0.08)',
            borderRadius: '4px',
            overflow: 'hidden',
            margin: '0.5rem 0'
          }}>
            <div style={{
              width: '100%',
              height: '100%',
              background: 'linear-gradient(90deg, #00e1d9, #38bdf8, #818cf8)',
              animation: 'indeterminateProgress 1.5s infinite linear'
            }} />
          </div>

          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.8rem', lineHeight: '1.4' }}>
            Extracting governing formulas, active parameters, and synthesizing 5 conceptual and numerical evaluation questions...
          </p>

          <button
            type="button"
            onClick={onClose}
            style={{
              marginTop: '0.5rem',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#94a3b8',
              borderRadius: '8px',
              padding: '0.4rem 1.2rem',
              fontSize: '0.78rem',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIdx] || {};
  const currentQId = currentQ.id || currentIdx;
  const currentSelected = selectedAnswers[currentQId];

  // Helper to extract option ID and Text cleanly
  const normalizeOptions = (options) => {
    if (!Array.isArray(options)) return [];
    return options.map((opt, i) => {
      const letter = ['A', 'B', 'C', 'D'][i] || `Opt ${i + 1}`;
      if (typeof opt === 'string') {
        return { id: letter, text: opt };
      }
      return { id: opt.id || letter, text: opt.text || opt.label || String(opt) };
    });
  };

  const optionList = normalizeOptions(currentQ.options);

  const handleSelectOption = (optId) => {
    if (isSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [currentQId]: optId }));
  };

  const handleSubmitQuiz = async () => {
    setIsSubmitted(true);
    if (timerRef.current) clearInterval(timerRef.current);

    // Calculate score
    let correctCount = 0;
    const answerRecords = [];

    questions.forEach((q, idx) => {
      const qId = q.id || idx;
      const selected = selectedAnswers[qId];
      const correct = q.correctOptionId || 'A';
      const isCorrect = String(selected).trim().toUpperCase() === String(correct).trim().toUpperCase();
      if (isCorrect) correctCount++;
      answerRecords.push({
        questionId: qId,
        selectedOptionId: selected || 'None',
        isCorrect,
        timeTakenSeconds: Math.round(elapsedSeconds / totalQuestions)
      });
    });

    const accuracy = Math.round((correctCount / totalQuestions) * 100);
    const concepts = questions.map(q => q.concept).filter(Boolean);

    // Save to persistence database
    await saveQuizAttempt({
      experimentId: experiment.id || 'virtual_lab',
      experimentTitle: expTitle,
      subject: experiment.subject || 'Science',
      questions,
      answers: answerRecords,
      score: correctCount,
      totalQuestions,
      accuracy,
      concepts,
      durationSeconds: elapsedSeconds,
      language
    });

    await logActivity('QUIZ_COMPLETED', experiment.id || 'virtual_lab', expTitle, experiment.subject || 'Science', {
      score: correctCount,
      totalQuestions,
      accuracy,
      durationSeconds: elapsedSeconds
    });
  };

  // Compute results summary
  let finalScore = 0;
  questions.forEach((q, idx) => {
    const qId = q.id || idx;
    const selected = selectedAnswers[qId];
    const correct = q.correctOptionId || 'A';
    if (String(selected).trim().toUpperCase() === String(correct).trim().toUpperCase()) {
      finalScore++;
    }
  });
  const finalAccuracy = Math.round((finalScore / totalQuestions) * 100);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ViksitAI Interactive Assessment"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(5, 10, 25, 0.94)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        fontFamily: 'Inter, system-ui, sans-serif'
      }}
    >
      <div style={{
        background: '#0a0f24',
        border: '1px solid rgba(0, 225, 217, 0.3)',
        borderRadius: '20px',
        width: '100%',
        maxWidth: '720px',
        maxHeight: '92vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6), 0 0 40px rgba(0, 225, 217, 0.1)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '1.2rem 1.5rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(15, 23, 42, 0.9)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <span style={{ fontSize: '1.2rem' }}>📝</span>
              <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#f8fafc' }}>
                ViksitAI Assessment Engine
              </span>
              <span style={{
                background: 'rgba(0, 225, 217, 0.12)',
                border: '1px solid rgba(0, 225, 217, 0.3)',
                color: '#00e1d9',
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '0.15rem 0.5rem',
                borderRadius: '12px'
              }}>
                {experiment.subject || 'Science'}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Active Lab: <strong style={{ color: '#e2e8f0' }}>{expTitle}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              padding: '0.3rem 0.65rem',
              fontSize: '0.78rem',
              color: '#38bdf8',
              fontWeight: 600
            }}>
              ⏱️ {formatTime(elapsedSeconds)}
            </div>
            <button
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                fontSize: '1.3rem',
                cursor: 'pointer',
                padding: '0.2rem 0.4rem',
                borderRadius: '6px',
                lineHeight: 1
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Progress Tracker Bar */}
        {!isSubmitted && (
          <div style={{ padding: '0.85rem 1.5rem 0.4rem', background: 'rgba(10, 15, 30, 0.6)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.4rem' }}>
              <span>Question <strong style={{ color: '#00e1d9' }}>{currentIdx + 1}</strong> of {totalQuestions}</span>
              <span>{Math.round(((currentIdx + 1) / totalQuestions) * 100)}% Completed</span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${((currentIdx + 1) / totalQuestions) * 100}%`,
                background: 'linear-gradient(90deg, #00e1d9, #38bdf8)',
                borderRadius: '3px',
                transition: 'width 0.3s ease'
              }} />
            </div>
          </div>
        )}

        {/* Main Body */}
        <div style={{ padding: '1.5rem', flex: 1 }}>
          {!isSubmitted ? (
            <div>
              {/* Question Concept Tag */}
              {currentQ.concept && (
                <div style={{
                  display: 'inline-block',
                  background: 'rgba(56, 189, 248, 0.1)',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  color: '#38bdf8',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  padding: '0.15rem 0.5rem',
                  borderRadius: '6px',
                  marginBottom: '0.75rem'
                }}>
                  🎯 Concept: {currentQ.concept}
                </div>
              )}

              {/* Question Text */}
              <h3 style={{
                fontSize: '1.1rem',
                fontWeight: 700,
                color: '#f8fafc',
                lineHeight: 1.5,
                marginBottom: '1.25rem'
              }}>
                {currentIdx + 1}. {currentQ.question}
              </h3>

              {/* Options Grid */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem' }}>
                {optionList.map((opt) => {
                  const isSelected = currentSelected === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleSelectOption(opt.id)}
                      style={{
                        background: isSelected
                          ? 'linear-gradient(135deg, rgba(0, 225, 217, 0.18), rgba(56, 189, 248, 0.12))'
                          : 'rgba(15, 23, 42, 0.7)',
                        border: isSelected
                          ? '1.5px solid #00e1d9'
                          : '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '12px',
                        padding: '0.9rem 1.1rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.85rem',
                        transition: 'all 0.2s ease',
                        boxShadow: isSelected ? '0 0 16px rgba(0, 225, 217, 0.2)' : 'none'
                      }}
                    >
                      <div style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '8px',
                        background: isSelected ? '#00e1d9' : 'rgba(255, 255, 255, 0.06)',
                        color: isSelected ? '#0f172a' : '#94a3b8',
                        fontWeight: 800,
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {opt.id}
                      </div>
                      <div style={{ flex: 1, fontSize: '0.88rem', color: isSelected ? '#f8fafc' : '#cbd5e1', lineHeight: 1.4 }}>
                        {opt.text}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Step Navigation Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx(prev => prev - 1)}
                  style={{
                    padding: '0.55rem 1.1rem',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    color: currentIdx === 0 ? '#475569' : '#cbd5e1',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: currentIdx === 0 ? 'not-allowed' : 'pointer'
                  }}
                >
                  ← Previous
                </button>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {currentIdx < totalQuestions - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx(prev => prev + 1)}
                      style={{
                        padding: '0.55rem 1.35rem',
                        borderRadius: '8px',
                        background: '#00e1d9',
                        color: '#0f172a',
                        border: 'none',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Next Question →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      style={{
                        padding: '0.55rem 1.5rem',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #00e1d9, #38bdf8)',
                        color: '#0f172a',
                        border: 'none',
                        fontSize: '0.85rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                        boxShadow: '0 0 20px rgba(0, 225, 217, 0.4)'
                      }}
                    >
                      Submit Assessment 🏆
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Results Screen */
            <div>
              {/* Score Header Card */}
              <div style={{
                textAlign: 'center',
                padding: '1.5rem',
                background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(10, 15, 30, 0.95))',
                border: '1px solid rgba(0, 225, 217, 0.3)',
                borderRadius: '16px',
                marginBottom: '1.5rem'
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                  {finalAccuracy >= 80 ? '🏆' : finalAccuracy >= 50 ? '🥈' : '🎯'}
                </div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc', marginBottom: '0.25rem' }}>
                  Assessment Completed
                </h2>
                <div style={{ fontSize: '0.88rem', color: '#94a3b8', marginBottom: '1rem' }}>
                  {expTitle} • Completed in {formatTime(elapsedSeconds)}
                </div>

                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '1.5rem',
                  background: 'rgba(0, 225, 217, 0.08)',
                  padding: '0.75rem 1.75rem',
                  borderRadius: '12px',
                  border: '1px solid rgba(0, 225, 217, 0.2)'
                }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Score</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#00e1d9' }}>
                      {finalScore} / {totalQuestions}
                    </div>
                  </div>
                  <div style={{ width: '1px', height: '30px', background: 'rgba(255, 255, 255, 0.1)' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Accuracy</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: finalAccuracy >= 80 ? '#4ade80' : finalAccuracy >= 50 ? '#facc15' : '#f87171' }}>
                      {finalAccuracy}%
                    </div>
                  </div>
                  <div style={{ width: '1px', height: '30px', background: 'rgba(255, 255, 255, 0.1)' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Proficiency</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#38bdf8', marginTop: '0.2rem' }}>
                      {finalAccuracy >= 80 ? 'Mastered' : finalAccuracy >= 50 ? 'Competent' : 'Review Needed'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Question Review Section */}
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.85rem' }}>
                Detailed Question Review
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
                {questions.map((q, idx) => {
                  const qId = q.id || idx;
                  const selected = selectedAnswers[qId];
                  const correct = q.correctOptionId || 'A';
                  const isCorrect = String(selected).trim().toUpperCase() === String(correct).trim().toUpperCase();
                  const qOptions = normalizeOptions(q.options);
                  const selectedText = qOptions.find(o => o.id === selected)?.text || selected || 'No Answer';
                  const correctText = qOptions.find(o => o.id === correct)?.text || q.correctAnswer || correct;

                  return (
                    <div
                      key={qId}
                      style={{
                        background: isCorrect ? 'rgba(34, 197, 94, 0.05)' : 'rgba(239, 68, 68, 0.05)',
                        border: isCorrect ? '1px solid rgba(34, 197, 94, 0.25)' : '1px solid rgba(239, 68, 68, 0.25)',
                        borderRadius: '12px',
                        padding: '1rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                        <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#f8fafc' }}>
                          {idx + 1}. {q.question}
                        </span>
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.15rem 0.5rem',
                          borderRadius: '6px',
                          background: isCorrect ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                          color: isCorrect ? '#4ade80' : '#f87171'
                        }}>
                          {isCorrect ? '✓ Correct' : '✕ Incorrect'}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.3rem' }}>
                        Your answer: <strong style={{ color: isCorrect ? '#4ade80' : '#f87171' }}>{selectedText}</strong>
                      </div>
                      {!isCorrect && (
                        <div style={{ fontSize: '0.8rem', color: '#38bdf8', marginBottom: '0.3rem' }}>
                          Correct answer: <strong>{correctText}</strong>
                        </div>
                      )}

                      {q.explanation && (
                        <div style={{ fontSize: '0.76rem', color: '#cbd5e1', fontStyle: 'italic', background: 'rgba(255, 255, 255, 0.03)', padding: '0.4rem 0.6rem', borderRadius: '6px', marginTop: '0.4rem' }}>
                          💡 {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAnswers({});
                    setIsSubmitted(false);
                    setCurrentIdx(0);
                    setElapsedSeconds(0);
                  }}
                  style={{
                    padding: '0.6rem 1.1rem',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#e2e8f0',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  🔄 Retake Assessment
                </button>

                {onGenerateReport && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGenerateReport();
                    }}
                    style={{
                      padding: '0.6rem 1.35rem',
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, #00e1d9, #38bdf8)',
                      color: '#0f172a',
                      border: 'none',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    📄 Generate Lab Report →
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    padding: '0.6rem 1.1rem',
                    borderRadius: '8px',
                    background: '#334155',
                    color: '#f8fafc',
                    border: 'none',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizModal;
