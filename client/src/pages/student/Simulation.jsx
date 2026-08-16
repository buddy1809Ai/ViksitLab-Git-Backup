import React, { useState, useEffect } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import SimulationViewer from '../../components/simulation/SimulationViewer';
import ControlPanel from '../../components/simulation/ControlPanel';
import SimulationControls from '../../components/simulation/SimulationControls';
import AIAssistant from '../../components/ai/AIAssistant';
import ARViewer from '../../components/ar/ARViewer';
import { getExperimentConfig } from '../../config/experimentRegistry';

const Simulation = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const isARMode = urlParams.get('mode') === 'ar';

  // CRITICAL FIX: NO hardcoded 'newton' fallback.
  // labId is exactly what the URL provides — empty string if missing.
  // getExperimentConfig(null) returns null, which triggers the "No experiment" UI.
  const rawLabId = urlParams.get('id') || urlParams.get('lab') || null;

  // Resolve experiment config — null when no valid ID
  const expConfig = getExperimentConfig(rawLabId);

  const [isRunning, setIsRunning] = useState(false);
  const [parameters, setParameters] = useState(() => expConfig ? [...expConfig.parameters] : []);
  const [derivedState, setDerivedState] = useState(() => expConfig ? expConfig.computeDerived(expConfig.parameters) : {});

  // Full reset whenever the URL experiment ID changes
  useEffect(() => {
    const cfg = getExperimentConfig(rawLabId);
    if (cfg) {
      setParameters([...cfg.parameters]);
      setDerivedState(cfg.computeDerived(cfg.parameters));
    } else {
      setParameters([]);
      setDerivedState({});
    }
    setIsRunning(false);
  }, [rawLabId]);

  const handleParameterChange = (id, newValue) => {
    if (!expConfig) return;
    setParameters(prev => {
      const updated = prev.map(p => p.id === id ? { ...p, value: newValue } : p);
      setDerivedState(expConfig.computeDerived(updated));
      return updated;
    });
  };

  const handlePlayPause = () => setIsRunning(prev => !prev);

  const handleReset = () => {
    if (!expConfig) return;
    setIsRunning(false);
    setParameters([...expConfig.parameters]);
    setDerivedState(expConfig.computeDerived(expConfig.parameters));
  };

  const handleSaveState = () => {
    if (expConfig) {
      alert(`Simulation state saved for ${expConfig.title}!`);
    }
  };

  const handleTakeQuiz = () => {
    if (rawLabId) {
      window.location.href = `/student/quiz?id=${rawLabId}`;
    }
  };

  // ── "No Experiment Selected" guard ──────────────────────────────────────────
  if (!expConfig) {
    return (
      <div className="simulation-page-layout">
        <Navbar />
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          minHeight: '60vh', textAlign: 'center', color: '#94a3b8', padding: '2rem'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔬</div>
          <h2 style={{ color: '#f8fafc', fontSize: '1.5rem', marginBottom: '0.5rem' }}>No Experiment Selected</h2>
          <p style={{ maxWidth: '400px', lineHeight: '1.6' }}>
            {rawLabId
              ? `Experiment "${rawLabId}" could not be resolved. Please check the URL or select an experiment from the catalogue.`
              : 'Please select an experiment from the catalogue to begin your virtual laboratory session.'}
          </p>
          <a href="/student/experiments" style={{
            marginTop: '1.5rem', padding: '0.65rem 1.5rem', borderRadius: '8px',
            background: '#00e1d9', color: '#0f172a', fontWeight: 700, textDecoration: 'none'
          }}>
            Go to Experiments
          </a>
        </div>
        <Footer />
      </div>
    );
  }

  // ── Live AI Context Payload ──────────────────────────────────────────────────
  // Built from current live state — NOT stale config defaults.
  // This is what the AI receives: it reflects the student's actual parameter choices.
  const simulationContext = {
    experiment: {
      id: expConfig.id,
      title: expConfig.title,
      subject: expConfig.subject,
      difficulty: expConfig.difficulty,
      objective: expConfig.objective,
      theory: expConfig.theory,
      formula: expConfig.formula,
      procedure: expConfig.procedure || []
    },
    simulation: {
      isRunning,
      parameters: parameters.map(p => ({
        id: p.id,
        name: p.name,
        value: p.value,
        unit: p.unit,
        min: p.min,
        max: p.max
      })),
      derived: derivedState,
      observations: [
        `Active simulation: ${expConfig.title}`,
        `Status: ${isRunning ? 'Running' : 'Paused'}`,
        ...parameters.map(p => `${p.name} = ${p.value} ${p.unit}`)
      ]
    },
    student: {
      level: 'intermediate'
    }
  };

  // Derived display helpers
  const derivedKey = Object.keys(derivedState).find(k => k !== 'unit');
  const derivedLabel = derivedKey
    ? derivedKey.charAt(0).toUpperCase() + derivedKey.slice(1) + (derivedState.unit ? ` (${derivedState.unit})` : '')
    : 'Result';
  const derivedValue = derivedKey ? derivedState[derivedKey] : null;

  return (
    <div className="simulation-page-layout">
      <Navbar />
      <div className="simulation-page-container">
        <header className="simulation-page-header">
          <h2>{expConfig.title}</h2>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {expConfig._isSynthesized && (
              <span style={{
                fontSize: '0.72rem', padding: '0.2rem 0.6rem', borderRadius: '12px',
                background: 'rgba(251, 191, 36, 0.1)', border: '1px solid rgba(251, 191, 36, 0.3)',
                color: '#fbbf24', fontWeight: 600
              }}>
                🔧 Dynamic Experiment
              </span>
            )}
            <span style={{
              fontSize: '0.72rem', padding: '0.2rem 0.6rem', borderRadius: '12px',
              background: 'rgba(0, 225, 217, 0.08)', border: '1px solid rgba(0, 225, 217, 0.2)',
              color: '#00e1d9', fontWeight: 600
            }}>
              {expConfig.subject}
            </span>
            <button className="btn btn-primary" onClick={handleTakeQuiz}>
              Take Assessment
            </button>
          </div>
        </header>

        <div className="simulation-workspace-grid">
          <div className="simulation-main-area">
            {isARMode ? (
              <ARViewer modelPath={expConfig.modelPath || '/models/generic/lab.glb'} />
            ) : (
              <SimulationViewer
                modelPath={expConfig.modelPath || '/models/generic/lab.glb'}
                isRunning={isRunning}
              >
                <div className="hud-display">
                  <div className="hud-item">
                    <span className="hud-label">{derivedLabel}:</span>
                    <span className="hud-value">
                      {isRunning && derivedValue != null
                        ? `${derivedValue} ${derivedState.unit || ''}`
                        : '—'}
                    </span>
                  </div>
                </div>
              </SimulationViewer>
            )}

            <SimulationControls
              isRunning={isRunning}
              onPlayPause={handlePlayPause}
              onReset={handleReset}
              onSaveState={handleSaveState}
            />
          </div>

          <div className="simulation-side-area">
            <ControlPanel
              title="Simulation Controls"
              parameters={parameters}
              onChange={handleParameterChange}
            />

            {/* AIAssistant receives the live context payload.
                experimentId is passed separately as the anti-contamination key
                so the AI panel resets when the experiment changes. */}
            <AIAssistant
              context={simulationContext}
              experimentId={expConfig.id}
            />
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Simulation;
