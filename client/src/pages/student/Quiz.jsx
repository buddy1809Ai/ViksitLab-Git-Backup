import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { getExperimentConfig } from '../../config/experimentRegistry';
import { generateQuiz } from '../../services/aiAPI';

/**
 * Universal Dynamic Question Generator for Quiz (4 Options A/B/C/D)
 */
const generateDynamicFallbackQuestions = (expConfig = {}) => {
  const title = expConfig.title || 'Virtual Science Experiment';
  const objective = expConfig.objective || 'Investigate experimental principles and quantitative relationships.';
  const formula = expConfig.formula || `Governing Principle of ${title}`;
  const theory = expConfig.theory || 'Empirical scientific principles govern the observed relationships between measured variables.';
  const params = Array.isArray(expConfig.parameters) ? expConfig.parameters : [];

  return [
    {
      id: 'q1',
      question: `What is the primary scientific objective of ${title}?`,
      type: 'conceptual',
      options: [
        { id: 'A', text: objective },
        { id: 'B', text: 'To record qualitative visual observations without quantitative verification.' },
        { id: 'C', text: 'To arbitrarily alter physical constants during virtual execution.' },
        { id: 'D', text: 'To observe uncalibrated fluctuations with no mathematical basis.' }
      ],
      correctOptionId: 'A',
      correctAnswer: objective,
      explanation: `The laboratory investigation aims to: ${objective}`,
      concept: 'Objective & Methodology'
    },
    {
      id: 'q2',
      question: `Which fundamental governing equation applies to ${title}?`,
      type: 'numerical',
      options: [
        { id: 'A', text: formula },
        { id: 'B', text: 'E = mc³ + 2x' },
        { id: 'C', text: 'PV = nRT / (1 + sin(θ))' },
        { id: 'D', text: 'λ = h / (2π * c²)' }
      ],
      correctOptionId: 'A',
      correctAnswer: formula,
      explanation: `The theoretical model for ${title} is governed by ${formula}.`,
      concept: 'Governing Formula'
    },
    {
      id: 'q3',
      question: params.length > 0
        ? `In this simulation, what physical property does the parameter "${params[0].name}" represent?`
        : `How do controlled variables maintain scientific validity in ${title}?`,
      type: 'variable_relationship',
      options: [
        { id: 'A', text: params.length > 0 ? `An experimental variable measured in ${params[0].unit || 'standard units'}.` : 'By isolating individual parameters so direct cause-and-effect can be measured.' },
        { id: 'B', text: 'An unmeasured ambient background constant.' },
        { id: 'C', text: 'The total elapsed clock time of the digital simulation.' },
        { id: 'D', text: 'A fixed calibration error with no physical bearing.' }
      ],
      correctOptionId: 'A',
      correctAnswer: params.length > 0 ? `An experimental variable measured in ${params[0].unit || 'standard units'}.` : 'By isolating individual parameters so direct cause-and-effect can be measured.',
      explanation: params.length > 0 ? `${params[0].name} is a key control variable measured in ${params[0].unit || 'units'}.` : 'Single variable isolation ensures experimental validity.',
      concept: params.length > 0 ? `${params[0].name} Identification` : 'Controlled Variables'
    },
    {
      id: 'q4',
      question: params.length >= 2
        ? `If "${params[0].name}" is adjusted while holding "${params[1].name}" constant, what occurs in ${title}?`
        : `What is the expected quantitative effect of increasing the primary parameter in ${title}?`,
      type: 'prediction',
      options: [
        { id: 'A', text: 'The system response changes predictably according to the governing equation.' },
        { id: 'B', text: 'The simulation halts immediately due to state saturation.' },
        { id: 'C', text: 'The calculated output resets to zero with no transition.' },
        { id: 'D', text: 'All other parameters automatically adjust in compensation.' }
      ],
      correctOptionId: 'A',
      correctAnswer: 'The system response changes predictably according to the governing equation.',
      explanation: 'Deterministic physical and chemical equations produce consistent mathematical curves.',
      concept: 'State Prediction'
    },
    {
      id: 'q5',
      question: `How do experimental observations in ${title} connect with real-world scientific applications?`,
      type: 'observation_application',
      options: [
        { id: 'A', text: `They provide empirical verification of theoretical models (${theory.slice(0, 80)}...).` },
        { id: 'B', text: 'They only function within isolated digital simulation engines.' },
        { id: 'C', text: 'They show that physical laws vary arbitrarily between laboratories.' },
        { id: 'D', text: 'They indicate that mathematical modeling is unnecessary.' }
      ],
      correctOptionId: 'A',
      correctAnswer: `They provide empirical verification of theoretical models (${theory.slice(0, 80)}...).`,
      explanation: 'Virtual laboratories develop empirical mastery and prepare students for physical research.',
      concept: 'Practical Application'
    }
  ];
};

const Quiz = () => {
  const searchParams = new URLSearchParams(window.location.search);
  const labId = searchParams.get('id') || searchParams.get('lab') || 'newton';
  const expConfig = useMemo(() => getExperimentConfig(labId), [labId]);

  const [phase, setPhase] = useState('READY'); // READY | IN_PROGRESS | COMPLETED | REVIEW
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [answersHistory, setAnswersHistory] = useState([]); // [{ qIdx, selectedOptionId, isCorrect, ... }]
  const [startTime, setStartTime] = useState(null);
  const [totalTimeSeconds, setTotalTimeSeconds] = useState(0);

  // Initialize questions
  useEffect(() => {
    let isCancelled = false;
    const load = async () => {
      try {
        const res = await generateQuiz(expConfig, {}, { difficulty: 'medium', count: 5, questionCount: 5 }, 'en');
        if (isCancelled) return;
        if (res?.success && Array.isArray(res.data?.questions) && res.data.questions.length > 0) {
          // Normalize options format
          const formatted = res.data.questions.map((q, qIdx) => {
            let opts = [];
            if (Array.isArray(q.options) && typeof q.options[0] === 'object' && q.options[0]?.text) {
              opts = q.options;
            } else if (Array.isArray(q.options)) {
              opts = q.options.map((optText, oIdx) => ({
                id: String.fromCharCode(65 + oIdx),
                text: String(optText)
              }));
            }
            const correctId = q.correctOptionId || (q.correctIdx !== undefined ? String.fromCharCode(65 + q.correctIdx) : 'A');
            return {
              id: q.id || `q${qIdx + 1}`,
              question: q.question,
              options: opts.slice(0, 4),
              correctOptionId: correctId,
              explanation: q.explanation || `Governed by principles of ${expConfig.title}`,
              concept: q.concept || expConfig.title
            };
          });
          setQuestions(formatted.slice(0, 5));
        } else {
          setQuestions(generateDynamicFallbackQuestions(expConfig));
        }
      } catch {
        if (!isCancelled) setQuestions(generateDynamicFallbackQuestions(expConfig));
      }
    };
    load();
    return () => { isCancelled = true; };
  }, [labId, expConfig]);

  const currentQ = questions[currentIdx] || {};

  const handleStartQuiz = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setAnswersHistory([]);
    setStartTime(Date.now());
    setPhase('IN_PROGRESS');
  };

  const handleSelectOption = (optId) => {
    if (isAnswerSubmitted) return; // Prevent changing after submission
    setSelectedOption(optId);
  };

  const handleSubmitAnswer = () => {
    if (!selectedOption || isAnswerSubmitted) return;
    const isCorrect = selectedOption === currentQ.correctOptionId;
    const answeredItem = {
      questionId: currentQ.id,
      question: currentQ.question,
      options: currentQ.options,
      selectedOptionId: selectedOption,
      correctOptionId: currentQ.correctOptionId,
      isCorrect,
      explanation: currentQ.explanation,
      concept: currentQ.concept
    };

    setAnswersHistory(prev => [...prev, answeredItem]);
    setIsAnswerSubmitted(true);
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
    } else {
      // Quiz Finished
      const elapsed = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;
      setTotalTimeSeconds(elapsed);
      setPhase('COMPLETED');
    }
  };

  // Performance Analysis Calculation
  const performanceAnalysis = useMemo(() => {
    if (answersHistory.length === 0) return null;
    const correctCount = answersHistory.filter(a => a.isCorrect).length;
    const total = answersHistory.length;
    const percentage = Math.round((correctCount / total) * 100);

    const strongConcepts = [];
    const weakConcepts = [];

    answersHistory.forEach(a => {
      if (a.isCorrect) {
        if (!strongConcepts.includes(a.concept)) strongConcepts.push(a.concept);
      } else {
        if (!weakConcepts.push(a.concept)) weakConcepts.push(a.concept);
      }
    });

    const masteryTier = percentage >= 80 ? 'Mastery' : percentage >= 60 ? 'Proficient' : 'Developing';

    return {
      score: correctCount,
      total,
      percentage,
      masteryTier,
      strongConcepts,
      weakConcepts,
      recommendations: percentage < 70
        ? [`Review the governing formula ${expConfig.formula || 'in the theory panel'}.`, `Perform simulation parameter sweeps in ${expConfig.title}.`]
        : [`Excellent understanding of ${expConfig.title}! Ready for advanced labs.`]
    };
  }, [answersHistory, expConfig]);

  // ── READY PHASE ────────────────────────────────────────────────────────────
  if (phase === 'READY') {
    return (
      <div style={pageContainerStyle}>
        <Navbar />
        <main style={mainContentStyle}>
          <div style={cardBoxStyle}>
            <div style={badgeStyle}>✦ ViksitLab Interactive Assessment</div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.5rem' }}>
              {expConfig.title}
            </h1>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: '1.5rem' }}>
              Subject: <strong style={{ color: '#00e1d9' }}>{expConfig.subject}</strong>  •  Difficulty: <strong style={{ color: '#38bdf8' }}>{expConfig.difficulty || 'Medium'}</strong>
            </div>

            <p style={{ fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '1.75rem' }}>
              {expConfig.objective}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '2rem' }}>
              <div style={statCardStyle}>
                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Questions</span>
                <strong style={{ fontSize: '1.15rem', color: '#f8fafc' }}>5 MCQs</strong>
              </div>
              <div style={statCardStyle}>
                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Options</span>
                <strong style={{ fontSize: '1.15rem', color: '#f8fafc' }}>4 Choices</strong>
              </div>
              <div style={statCardStyle}>
                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Passing</span>
                <strong style={{ fontSize: '1.15rem', color: '#00e1d9' }}>70%</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => window.location.href = `/student/simulation?id=${labId}`}
                style={secondaryButtonStyle}
              >
                ← Back to Simulation
              </button>
              <button
                type="button"
                onClick={handleStartQuiz}
                style={primaryButtonStyle}
              >
                Start Assessment →
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ── IN_PROGRESS PHASE ──────────────────────────────────────────────────────
  if (phase === 'IN_PROGRESS') {
    const progressPct = Math.round(((currentIdx + 1) / (questions.length || 5)) * 100);

    return (
      <div style={pageContainerStyle}>
        <Navbar />
        <main style={mainContentStyle}>
          <div style={cardBoxStyle}>
            {/* Header & Progress */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#00e1d9', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {expConfig.title}
              </span>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Question {currentIdx + 1} of {questions.length}
              </span>
            </div>

            {/* Progress Bar */}
            <div style={{ height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden', marginBottom: '1.5rem' }}>
              <div style={{ width: `${progressPct}%`, height: '100%', background: 'linear-gradient(90deg, #00e1d9, #38bdf8)', transition: 'width 0.3s ease' }} />
            </div>

            {/* Question Card */}
            {currentQ.concept && (
              <span style={{ display: 'inline-block', fontSize: '0.7rem', color: '#67e8f9', background: 'rgba(0, 225, 217, 0.1)', padding: '0.2rem 0.6rem', borderRadius: '12px', border: '1px solid rgba(0, 225, 217, 0.2)', marginBottom: '0.75rem' }}>
                Concept: {currentQ.concept}
              </span>
            )}

            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', lineHeight: 1.5, marginBottom: '1.5rem' }}>
              {currentQ.question}
            </h2>

            {/* 4 Options Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem' }}>
              {(currentQ.options || []).map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isCorrectOpt = opt.id === currentQ.correctOptionId;

                let cardBg = 'rgba(255, 255, 255, 0.03)';
                let cardBorder = '1px solid rgba(255, 255, 255, 0.08)';
                let cardColor = '#cbd5e1';

                if (isAnswerSubmitted) {
                  if (isCorrectOpt) {
                    cardBg = 'rgba(16, 185, 129, 0.12)';
                    cardBorder = '1.5px solid #10b981';
                    cardColor = '#f8fafc';
                  } else if (isSelected && !isCorrectOpt) {
                    cardBg = 'rgba(239, 68, 68, 0.12)';
                    cardBorder = '1.5px solid #ef4444';
                    cardColor = '#f8fafc';
                  }
                } else if (isSelected) {
                  cardBg = 'rgba(0, 225, 217, 0.08)';
                  cardBorder = '1.5px solid #00e1d9';
                  cardColor = '#f8fafc';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnswerSubmitted}
                    onClick={() => handleSelectOption(opt.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.85rem 1rem',
                      borderRadius: '10px', background: cardBg, border: cardBorder, color: cardColor,
                      cursor: isAnswerSubmitted ? 'default' : 'pointer', textAlign: 'left',
                      transition: 'all 0.18s ease', fontSize: '0.88rem'
                    }}
                  >
                    <span style={{
                      width: '26px', height: '26px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 800, fontSize: '0.78rem', flexShrink: 0,
                      background: isSelected ? '#00e1d9' : 'rgba(255,255,255,0.06)',
                      color: isSelected ? '#0f172a' : '#94a3b8'
                    }}>
                      {opt.id}
                    </span>
                    <span style={{ flex: 1 }}>{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Answer Feedback Banner */}
            {isAnswerSubmitted && (
              <div style={{
                padding: '0.85rem 1rem', borderRadius: '8px', marginBottom: '1.5rem',
                background: selectedOption === currentQ.correctOptionId ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                border: selectedOption === currentQ.correctOptionId ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)'
              }}>
                <div style={{ fontWeight: 800, fontSize: '0.88rem', color: selectedOption === currentQ.correctOptionId ? '#34d399' : '#f87171', marginBottom: '0.35rem' }}>
                  {selectedOption === currentQ.correctOptionId ? '✓ Correct Answer!' : `✗ Incorrect (Correct Option was ${currentQ.correctOptionId})`}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                  {currentQ.explanation}
                </div>
              </div>
            )}

            {/* Bottom Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              {!isAnswerSubmitted ? (
                <button
                  type="button"
                  disabled={!selectedOption}
                  onClick={handleSubmitAnswer}
                  style={{
                    ...primaryButtonStyle,
                    opacity: selectedOption ? 1 : 0.4,
                    cursor: selectedOption ? 'pointer' : 'not-allowed'
                  }}
                >
                  Submit Answer
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  style={primaryButtonStyle}
                >
                  {currentIdx + 1 < questions.length ? 'Next Question →' : 'View Assessment Results →'}
                </button>
              )}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ── COMPLETED & PERFORMANCE ANALYSIS PHASE ─────────────────────────────────
  if (phase === 'COMPLETED') {
    const analysis = performanceAnalysis || { score: 0, total: 5, percentage: 0 };

    return (
      <div style={pageContainerStyle}>
        <Navbar />
        <main style={mainContentStyle}>
          <div style={cardBoxStyle}>
            <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
              <div style={badgeStyle}>✦ Assessment Complete</div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', margin: '0.4rem 0' }}>
                {expConfig.title}
              </h1>
              <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Performance Diagnostic Analysis</div>
            </div>

            {/* Score Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '1.75rem' }}>
              <div style={statCardStyle}>
                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Score</span>
                <strong style={{ fontSize: '1.5rem', color: '#f8fafc' }}>{analysis.score} / {analysis.total}</strong>
              </div>
              <div style={statCardStyle}>
                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Accuracy</span>
                <strong style={{ fontSize: '1.5rem', color: analysis.percentage >= 70 ? '#34d399' : '#f87171' }}>
                  {analysis.percentage}%
                </strong>
              </div>
              <div style={statCardStyle}>
                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Time Taken</span>
                <strong style={{ fontSize: '1.25rem', color: '#38bdf8' }}>{totalTimeSeconds}s</strong>
              </div>
            </div>

            {/* Diagnostic Breakdown */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.75rem' }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#00e1d9', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                📊 Conceptual Analysis
              </h3>

              {analysis.strongConcepts.length > 0 && (
                <div style={{ marginBottom: '0.6rem' }}>
                  <span style={{ fontSize: '0.78rem', color: '#34d399', fontWeight: 700 }}>✓ Strong Areas:</span>
                  <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
                    {analysis.strongConcepts.join(' • ')}
                  </div>
                </div>
              )}

              {analysis.weakConcepts.length > 0 && (
                <div style={{ marginBottom: '0.6rem' }}>
                  <span style={{ fontSize: '0.78rem', color: '#f87171', fontWeight: 700 }}>⚠ Needs Improvement:</span>
                  <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '0.2rem' }}>
                    {analysis.weakConcepts.join(' • ')}
                  </div>
                </div>
              )}

              <div>
                <span style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 700 }}>🎯 Recommended Practice:</span>
                <ul style={{ paddingLeft: '1.2rem', margin: '0.25rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
                  {analysis.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setPhase('REVIEW')}
                style={secondaryButtonStyle}
              >
                Review Answers
              </button>
              <button
                type="button"
                onClick={handleStartQuiz}
                style={secondaryButtonStyle}
              >
                Retake Quiz
              </button>
              <button
                type="button"
                onClick={() => window.location.href = `/student/simulation?id=${labId}`}
                style={primaryButtonStyle}
              >
                Return to Lab →
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ── REVIEW PHASE ───────────────────────────────────────────────────────────
  if (phase === 'REVIEW') {
    return (
      <div style={pageContainerStyle}>
        <Navbar />
        <main style={mainContentStyle}>
          <div style={cardBoxStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>Review Assessment Answers</h1>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{expConfig.title}</div>
              </div>
              <button
                type="button"
                onClick={() => setPhase('COMPLETED')}
                style={secondaryButtonStyle}
              >
                ← Back to Summary
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {answersHistory.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '1rem', borderRadius: '10px',
                    background: item.isCorrect ? 'rgba(16, 185, 129, 0.04)' : 'rgba(239, 68, 68, 0.04)',
                    border: item.isCorrect ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: item.isCorrect ? '#34d399' : '#f87171' }}>
                      Question {idx + 1}: {item.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: '#64748b' }}>{item.concept}</span>
                  </div>

                  <p style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f8fafc', marginBottom: '0.75rem' }}>
                    {item.question}
                  </p>

                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                    <div>
                      <span style={{ color: '#94a3b8' }}>Your Answer: </span>
                      <strong style={{ color: item.isCorrect ? '#34d399' : '#f87171' }}>
                        Option {item.selectedOptionId}
                      </strong>
                    </div>
                    {!item.isCorrect && (
                      <div>
                        <span style={{ color: '#94a3b8' }}>Correct Answer: </span>
                        <strong style={{ color: '#34d399' }}>
                          Option {item.correctOptionId}
                        </strong>
                      </div>
                    )}
                  </div>

                  <div style={{ fontSize: '0.78rem', color: '#94a3b8', background: 'rgba(0,0,0,0.2)', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                    {item.explanation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return null;
};

// ── Styles ───────────────────────────────────────────────────────────────────
const pageContainerStyle = {
  minHeight: '100vh',
  background: '#070b14',
  color: '#f8fafc',
  display: 'flex',
  flexDirection: 'column'
};

const mainContentStyle = {
  flex: 1,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '2.5rem 1rem'
};

const cardBoxStyle = {
  width: '100%',
  maxWidth: '680px',
  background: '#0c1322',
  border: '1px solid rgba(0, 225, 217, 0.2)',
  borderRadius: '16px',
  padding: '2rem',
  boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
};

const badgeStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0.25rem 0.75rem',
  borderRadius: '16px',
  background: 'rgba(0, 225, 217, 0.1)',
  color: '#00e1d9',
  fontSize: '0.72rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: '0.75rem'
};

const statCardStyle = {
  background: 'rgba(255, 255, 255, 0.03)',
  border: '1px solid rgba(255, 255, 255, 0.06)',
  borderRadius: '10px',
  padding: '0.85rem',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.25rem'
};

const primaryButtonStyle = {
  padding: '0.65rem 1.35rem',
  borderRadius: '8px',
  background: 'linear-gradient(90deg, #00e1d9, #38bdf8)',
  color: '#0f172a',
  fontWeight: 700,
  fontSize: '0.85rem',
  border: 'none',
  cursor: 'pointer',
  transition: 'transform 0.18s ease'
};

const secondaryButtonStyle = {
  padding: '0.65rem 1.15rem',
  borderRadius: '8px',
  background: 'rgba(255, 255, 255, 0.05)',
  color: '#cbd5e1',
  fontWeight: 600,
  fontSize: '0.85rem',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  cursor: 'pointer'
};

export default Quiz;
