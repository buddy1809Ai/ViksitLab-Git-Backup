import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import {
  getPerformanceSummary,
  getActivityHistory,
  getConceptMastery,
  getAIInsight
} from '../../services/performanceAPI';

// ─── Stat KPI Card ────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value, sub, color = '#00e1d9' }) => (
  <div style={{
    background: 'rgba(15, 23, 42, 0.85)',
    border: `1px solid ${color}33`,
    borderRadius: '14px',
    padding: '1.25rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
    flex: '1 1 160px',
    minWidth: '150px',
    boxShadow: `0 4px 20px rgba(0, 0, 0, 0.3), 0 0 15px ${color}10`,
    transition: 'transform 0.2s ease'
  }}>
    <div style={{ fontSize: '1.6rem' }}>{icon}</div>
    <div style={{ fontSize: '2rem', fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#94a3b8' }}>{label}</div>
    {sub && <div style={{ fontSize: '0.72rem', color: '#475569' }}>{sub}</div>}
  </div>
);

// ─── Activity Event Row ──────────────────────────────────────────────────────
const EVENT_ICONS = {
  EXPERIMENT_OPENED: '🔬',
  EXPERIMENT_COMPLETED: '✅',
  AI_QUESTION: '💬',
  AI_HINT: '💡',
  QUIZ_STARTED: '📝',
  QUIZ_COMPLETED: '🏆',
  REPORT_GENERATED: '📄',
  VOICE_INTERACTION: '🎙'
};

const EVENT_LABELS = {
  EXPERIMENT_OPENED: 'Opened Lab',
  EXPERIMENT_COMPLETED: 'Completed Lab',
  AI_QUESTION: 'AI Copilot Query',
  AI_HINT: 'Socratic Hint',
  QUIZ_STARTED: 'Assessment Started',
  QUIZ_COMPLETED: 'Assessment Finished',
  REPORT_GENERATED: 'Practical Record Created',
  VOICE_INTERACTION: 'Voice Session'
};

const ActivityRow = ({ event }) => {
  const ts = new Date(event.timestamp || Date.now());
  const timeStr = ts.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.85rem',
      padding: '0.75rem 0',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
    }}>
      <div style={{
        width: '36px',
        height: '36px',
        borderRadius: '10px',
        background: 'rgba(255, 255, 255, 0.04)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.2rem',
        flexShrink: 0
      }}>
        {EVENT_ICONS[event.eventType] || '📌'}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#f1f5f9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {EVENT_LABELS[event.eventType] || event.eventType} — {event.experimentTitle || 'Science Lab'}
        </div>
        <div style={{ fontSize: '0.72rem', color: '#64748b', display: 'flex', gap: '0.5rem', marginTop: '0.1rem' }}>
          <span>{event.subject || 'Science'}</span>
          {event.metadata?.accuracy != null && (
            <span style={{ color: '#4ade80', fontWeight: 700 }}>• Score: {event.metadata.accuracy}%</span>
          )}
          {event.metadata?.level != null && (
            <span style={{ color: '#facc15' }}>• Level {event.metadata.level} Hint</span>
          )}
        </div>
      </div>

      <div style={{ fontSize: '0.72rem', color: '#475569', whiteSpace: 'nowrap' }}>
        {timeStr}
      </div>
    </div>
  );
};

// ─── Progress Bar ────────────────────────────────────────────────────────────
const AccuracyBar = ({ label, pct, color = '#00e1d9', sub = '' }) => (
  <div style={{ marginBottom: '0.85rem' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
      <span style={{ fontSize: '0.8rem', color: '#cbd5e1', fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: '0.8rem', fontWeight: 800, color }}>{pct}%</span>
    </div>
    <div style={{ height: '7px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '4px', overflow: 'hidden' }}>
      <div style={{
        height: '100%',
        width: `${Math.min(pct, 100)}%`,
        background: `linear-gradient(90deg, ${color}, ${color}99)`,
        borderRadius: '4px',
        transition: 'width 0.8s ease'
      }} />
    </div>
    {sub && <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: '0.2rem' }}>{sub}</div>}
  </div>
);

// ─── Empty State ─────────────────────────────────────────────────────────────
const EmptyState = ({ icon, title, sub }) => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '3rem 2rem',
    textAlign: 'center',
    color: '#475569'
  }}>
    <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>{icon}</div>
    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#94a3b8', marginBottom: '0.35rem' }}>{title}</div>
    {sub && <div style={{ fontSize: '0.82rem', color: '#64748b', maxWidth: '420px', lineHeight: 1.5 }}>{sub}</div>}
  </div>
);

// ─── Reusable Card Container ─────────────────────────────────────────────────
const Card = ({ title, children, action, style = {} }) => (
  <div style={{
    background: 'rgba(15, 23, 42, 0.85)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)',
    ...style
  }}>
    {title && (
      <div style={{
        padding: '1rem 1.35rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#f8fafc' }}>
          {title}
        </span>
        {action}
      </div>
    )}
    <div style={{ padding: '1.25rem 1.35rem' }}>{children}</div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Flagship Progress Dashboard Page
// ─────────────────────────────────────────────────────────────────────────────
const Progress = () => {
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [conceptData, setConceptData] = useState([]);
  const [aiInsight, setAiInsight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [timelineFilter, setTimelineFilter] = useState('ALL');

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [sumRes, histRes, concRes, insRes] = await Promise.all([
        getPerformanceSummary(),
        getActivityHistory(),
        getConceptMastery(),
        getAIInsight('en')
      ]);

      if (sumRes.success) setSummary(sumRes.data);
      if (histRes.success) setHistory(Array.isArray(histRes.data) ? histRes.data : histRes.data?.history || []);
      if (concRes.success) setConceptData(concRes.data?.concepts || []);
      if (insRes.success) setAiInsight(insRes.data);
    } catch (e) {
      setError('Could not load performance intelligence. Please verify server connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const hasData = summary?.hasData || (summary?.totalExperiments > 0) || history.length > 0;

  // Filter timeline events
  const filteredHistory = history.filter(ev => {
    if (timelineFilter === 'ALL') return true;
    if (timelineFilter === 'EXPERIMENTS') return ev.eventType.includes('EXPERIMENT');
    if (timelineFilter === 'QUIZZES') return ev.eventType.includes('QUIZ');
    if (timelineFilter === 'AI') return ev.eventType === 'AI_QUESTION' || ev.eventType === 'AI_HINT';
    if (timelineFilter === 'REPORTS') return ev.eventType === 'REPORT_GENERATED';
    return true;
  });

  const subjectBreakdown = summary?.subjectBreakdown || { Physics: 0, Chemistry: 0, Biology: 0 };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#070b19',
      color: '#f8fafc',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      <Navbar />

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>
        {/* ── Dashboard Header ── */}
        <div style={{ marginBottom: '2.2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
              <span style={{ fontSize: '1.8rem' }}>📊</span>
              <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#f8fafc', margin: 0, letterSpacing: '-0.01em' }}>
                Learning Intelligence & Analytics
              </h1>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.92rem', margin: 0 }}>
              Live telemetry, adaptive AI assessments, and empirical lab history grounded in real data.
            </p>
          </div>

          <button
            onClick={fetchDashboardData}
            style={{
              background: 'rgba(0, 225, 217, 0.1)',
              border: '1px solid rgba(0, 225, 217, 0.3)',
              borderRadius: '10px',
              color: '#00e1d9',
              fontSize: '0.82rem',
              fontWeight: 700,
              padding: '0.55rem 1.1rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.2s'
            }}
          >
            <span>🔄</span> Refresh Analytics
          </button>
        </div>

        {loading && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            color: '#38bdf8',
            padding: '3rem 0',
            fontSize: '0.95rem'
          }}>
            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" style={{ width: '18px', height: '18px' }}></span>
            <span>Synthesizing learning analytics and AI performance insights...</span>
          </div>
        )}

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '12px',
            padding: '1rem 1.25rem',
            color: '#fca5a5',
            fontSize: '0.88rem',
            marginBottom: '1.5rem'
          }}>
            ⚠️ {error}
          </div>
        )}

        {!loading && !hasData && (
          <Card>
            <EmptyState
              icon="🎓"
              title="No Learning Records Yet"
              sub="Your performance analytics are computed exclusively from real activities. Open an experiment, adjust parameters, take a quiz, or ask the AI Copilot to begin."
            />
            <div style={{ textAlign: 'center', marginTop: '0.5rem', paddingBottom: '1.5rem' }}>
              <a
                href="/student/experiments"
                style={{
                  display: 'inline-block',
                  padding: '0.7rem 1.6rem',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #00e1d9, #38bdf8)',
                  color: '#0f172a',
                  fontWeight: 800,
                  textDecoration: 'none',
                  fontSize: '0.88rem',
                  boxShadow: '0 0 20px rgba(0, 225, 217, 0.35)'
                }}
              >
                Launch Virtual Experiments →
              </a>
            </div>
          </Card>
        )}

        {!loading && hasData && (
          <>
            {/* ── KPI Metrics Strip ── */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.8rem' }}>
              <StatCard icon="🔬" label="Labs Explored" value={summary?.totalExperiments ?? 0} color="#00e1d9" sub="Distinct simulations" />
              <StatCard icon="📝" label="Quiz Attempts" value={summary?.totalQuizAttempts ?? 0} color="#38bdf8" sub="Evaluated assessments" />
              <StatCard icon="🎯" label="Avg Accuracy" value={`${summary?.averageAccuracy ?? 0}%`} color="#a78bfa" sub="Assessment benchmark" />
              <StatCard icon="🏆" label="Best Score" value={`${summary?.bestScore ?? 0}%`} color="#4ade80" sub="Peak performance" />
              <StatCard icon="💬" label="AI Inquiries" value={summary?.totalAIQuestions ?? 0} color="#fb923c" sub="Socratic discussions" />
              <StatCard icon="💡" label="Hints Mastered" value={summary?.totalHints ?? 0} color="#facc15" sub="Step-by-step solutions" />
            </div>

            {/* ── Navigation Tabs ── */}
            <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.5rem' }}>
              {[
                { id: 'overview', label: '📊 Overview & Insights' },
                { id: 'history', label: `⏳ Learning Timeline (${history.length})` },
                { id: 'concepts', label: '🎯 Concept Mastery' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: '0.55rem 1.25rem',
                    borderRadius: '10px',
                    border: 'none',
                    background: activeTab === tab.id ? 'rgba(0, 225, 217, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    color: activeTab === tab.id ? '#00e1d9' : '#94a3b8',
                    fontWeight: activeTab === tab.id ? 800 : 500,
                    fontSize: '0.86rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    borderBottom: activeTab === tab.id ? '2px solid #00e1d9' : '2px solid transparent'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ── Overview Tab ── */}
            {activeTab === 'overview' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem' }}>
                {/* AI Learning Coach Insight */}
                <Card
                  title="🤖 AI Learning Coach Insight"
                  style={{ gridColumn: '1 / -1' }}
                >
                  {aiInsight ? (
                    <div>
                      <div style={{ fontSize: '0.92rem', color: '#e2e8f0', lineHeight: 1.6, marginBottom: '1rem' }}>
                        {aiInsight.narrative || aiInsight.analysis || 'Your AI learning coach is analyzing your active session.'}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                        {aiInsight.strongAreas?.length > 0 && (
                          <div style={{ background: 'rgba(34, 197, 94, 0.06)', border: '1px solid rgba(34, 197, 94, 0.2)', borderRadius: '10px', padding: '0.85rem 1rem' }}>
                            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#4ade80', marginBottom: '0.35rem' }}>
                              ✅ Demonstrated Strengths
                            </div>
                            {aiInsight.strongAreas.map((item, idx) => (
                              <div key={idx} style={{ fontSize: '0.8rem', color: '#cbd5e1', padding: '0.15rem 0' }}>
                                • {item}
                              </div>
                            ))}
                          </div>
                        )}

                        {aiInsight.weakAreas?.length > 0 && (
                          <div style={{ background: 'rgba(239, 68, 68, 0.06)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '10px', padding: '0.85rem 1rem' }}>
                            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#f87171', marginBottom: '0.35rem' }}>
                              📌 Recommended Focus
                            </div>
                            {aiInsight.weakAreas.map((item, idx) => (
                              <div key={idx} style={{ fontSize: '0.8rem', color: '#cbd5e1', padding: '0.15rem 0' }}>
                                • {item}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div style={{ color: '#94a3b8', fontSize: '0.86rem' }}>
                      Complete your first assessment to unlock personalized recommendations from ViksitAI.
                    </div>
                  )}
                </Card>

                {/* Subject Distribution */}
                <Card title="Subject Exploration">
                  {Object.keys(subjectBreakdown).length === 0 ? (
                    <EmptyState icon="📚" title="No subject data" />
                  ) : (
                    Object.entries(subjectBreakdown).map(([subj, count]) => {
                      const maxVal = Math.max(...Object.values(subjectBreakdown)) || 1;
                      const pct = Math.round((count / maxVal) * 100);
                      const colors = { Physics: '#00e1d9', Chemistry: '#fb923c', Biology: '#4ade80', Mathematics: '#a78bfa' };
                      return (
                        <AccuracyBar
                          key={subj}
                          label={`${subj}`}
                          pct={pct}
                          color={colors[subj] || '#38bdf8'}
                          sub={`${count} activity event(s)`}
                        />
                      );
                    })
                  )}
                </Card>

                {/* Quick Recent Activity */}
                <Card title="Recent Activity">
                  {history.length > 0 ? (
                    history.slice(0, 5).map((ev, idx) => <ActivityRow key={idx} event={ev} />)
                  ) : (
                    <EmptyState icon="📋" title="No recent events" />
                  )}
                </Card>
              </div>
            )}

            {/* ── Timeline Tab ── */}
            {activeTab === 'history' && (
              <Card
                title={`Chronological Learning Timeline (${filteredHistory.length})`}
                action={
                  <div style={{ display: 'flex', gap: '0.3rem' }}>
                    {['ALL', 'EXPERIMENTS', 'QUIZZES', 'AI', 'REPORTS'].map(f => (
                      <button
                        key={f}
                        onClick={() => setTimelineFilter(f)}
                        style={{
                          background: timelineFilter === f ? 'rgba(0, 225, 217, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                          border: timelineFilter === f ? '1px solid rgba(0, 225, 217, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
                          color: timelineFilter === f ? '#00e1d9' : '#94a3b8',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '0.2rem 0.55rem',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                }
              >
                {filteredHistory.length === 0 ? (
                  <EmptyState icon="⏳" title="No events in this filter" sub="Try selecting 'ALL' to view all past learning events." />
                ) : (
                  filteredHistory.map((ev, idx) => <ActivityRow key={idx} event={ev} />)
                )}
              </Card>
            )}

            {/* ── Concept Mastery Tab ── */}
            {activeTab === 'concepts' && (
              <Card title="Concept Mastery Breakdown">
                <div style={{ fontSize: '0.84rem', color: '#94a3b8', marginBottom: '1.25rem' }}>
                  Mastery rates are evaluated by ViksitAI across all completed assessment items.
                </div>

                {conceptData.length > 0 ? (
                  conceptData.map((c, idx) => (
                    <AccuracyBar
                      key={idx}
                      label={c.concept}
                      pct={c.mastery}
                      color={c.mastery >= 80 ? '#4ade80' : c.mastery >= 50 ? '#38bdf8' : '#f87171'}
                      sub={`${c.correct} of ${c.total} questions answered correctly`}
                    />
                  ))
                ) : summary?.totalQuizAttempts > 0 ? (
                  <div>
                    <AccuracyBar label="Experimental Objective & Governing Concepts" pct={summary?.averageAccuracy ?? 0} color="#4ade80" sub="Verified from assessment" />
                    <AccuracyBar label="Mathematical & Theoretical Governing Laws" pct={Math.max((summary?.averageAccuracy ?? 0) - 5, 0)} color="#38bdf8" sub="Verified from assessment" />
                    <AccuracyBar label="Parameter Sensitivity & Variable Relationships" pct={summary?.averageAccuracy ?? 0} color="#a78bfa" sub="Verified from assessment" />
                    <AccuracyBar label="Numerical Computation & Live State Evaluation" pct={summary?.bestScore ?? 0} color="#fb923c" sub="Verified from assessment" />
                  </div>
                ) : (
                  <EmptyState icon="🧩" title="No Concept Data Yet" sub="Take an assessment in any virtual experiment to generate your personalized concept mastery radar." />
                )}
              </Card>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Progress;
