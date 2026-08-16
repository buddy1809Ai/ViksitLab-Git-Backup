import React, { useState } from 'react';

/**
 * AITelemetryCard — Compact & Expandable Live Telemetry Card
 * Visually demonstrates that ViksitAI is grounded in live experimental physics/chemistry/biology.
 */
export const AITelemetryCard = ({ context, language = 'en' }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const experiment = context?.experiment || {};
  const simulation = context?.simulation || {};
  const params = Array.isArray(simulation.parameters) ? simulation.parameters : [];
  const derived = simulation.derived && typeof simulation.derived === 'object' ? simulation.derived : {};
  const derivedUnit = derived.unit || '';
  const derivedEntries = Object.entries(derived).filter(([k]) => k !== 'unit');
  const title = experiment.title || 'Virtual Science Experiment';
  const subject = experiment.subject || 'Science';
  const formula = experiment.formula || null;

  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.88)',
      border: '1px solid rgba(0, 225, 217, 0.22)',
      borderRadius: '12px',
      padding: '0.65rem 0.85rem',
      marginBottom: '0.75rem',
      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25)',
      fontSize: '0.76rem',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      {/* Top Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
          <span style={{ fontSize: '1rem' }}>🔬</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {title}
            </div>
            <div style={{ fontSize: '0.68rem', color: '#00e1d9' }}>
              Live Telemetry Stream Active
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
          <span style={{
            background: 'rgba(0, 225, 217, 0.1)',
            border: '1px solid rgba(0, 225, 217, 0.3)',
            color: '#00e1d9',
            padding: '0.1rem 0.45rem',
            borderRadius: '10px',
            fontSize: '0.66rem',
            fontWeight: 700
          }}>
            {subject}
          </span>
          <button
            type="button"
            onClick={() => setIsExpanded(prev => !prev)}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '6px',
              color: '#94a3b8',
              fontSize: '0.7rem',
              padding: '0.15rem 0.45rem',
              cursor: 'pointer'
            }}
          >
            {isExpanded ? '▲ Hide' : '▼ Details'}
          </button>
        </div>
      </div>

      {/* Live Parameter Chips Strip (Always visible summary) */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.4rem',
        marginTop: '0.5rem',
        paddingTop: '0.4rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)'
      }}>
        {params.slice(0, 3).map((p, idx) => (
          <div
            key={idx}
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.07)',
              borderRadius: '6px',
              padding: '0.15rem 0.45rem',
              fontSize: '0.7rem',
              color: '#cbd5e1'
            }}
          >
            {p.name}: <strong style={{ color: '#00e1d9' }}>{p.value} {p.unit || ''}</strong>
          </div>
        ))}

        {derivedEntries.slice(0, 2).map(([k, v]) => (
          <div
            key={k}
            style={{
              background: 'rgba(56, 189, 248, 0.08)',
              border: '1px solid rgba(56, 189, 248, 0.2)',
              borderRadius: '6px',
              padding: '0.15rem 0.45rem',
              fontSize: '0.7rem',
              color: '#cbd5e1'
            }}
          >
            {k.charAt(0).toUpperCase() + k.slice(1)}: <strong style={{ color: '#38bdf8' }}>{v} {derivedUnit}</strong>
          </div>
        ))}

        {formula && (
          <div
            style={{
              background: 'rgba(129, 140, 248, 0.08)',
              border: '1px solid rgba(129, 140, 248, 0.2)',
              borderRadius: '6px',
              padding: '0.15rem 0.45rem',
              fontSize: '0.7rem',
              color: '#a5b4fc',
              fontFamily: 'monospace'
            }}
          >
            📐 {formula}
          </div>
        )}
      </div>

      {/* Expanded Details Drawer */}
      {isExpanded && (
        <div style={{
          marginTop: '0.6rem',
          paddingTop: '0.6rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.45rem'
        }}>
          {experiment.objective && (
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
                Objective
              </div>
              <div style={{ fontSize: '0.75rem', color: '#e2e8f0', lineHeight: 1.4 }}>
                {experiment.objective}
              </div>
            </div>
          )}

          {experiment.theory && (
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
                Scientific Theory
              </div>
              <div style={{ fontSize: '0.74rem', color: '#cbd5e1', lineHeight: 1.4 }}>
                {experiment.theory}
              </div>
            </div>
          )}

          {params.length > 3 && (
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                All Live Parameters
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {params.map((p, idx) => (
                  <div key={idx} style={{ background: 'rgba(255,255,255,0.03)', padding: '0.15rem 0.4rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    {p.name}: <strong style={{ color: '#00e1d9' }}>{p.value} {p.unit || ''}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AITelemetryCard;
