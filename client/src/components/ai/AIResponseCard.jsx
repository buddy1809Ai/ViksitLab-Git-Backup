import React, { useState } from 'react';

/**
 * AIResponseCard — Parses and structures AI responses into beautiful,
 * readable cards (Formulas, Calculations, Observations, Explanations, Key Takeaways).
 */
export const AIResponseCard = ({
  msg,
  onSpeak,
  speakingId,
  onCopy,
  onRetry,
  language = 'en'
}) => {
  const [copied, setCopied] = useState(false);
  const isAI = msg.sender === 'ai';
  const isSpeaking = speakingId === msg.id;

  const handleCopyText = () => {
    if (onCopy) onCopy(msg.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isAI) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        marginBottom: '0.85rem'
      }}>
        <div style={{
          maxWidth: '85%',
          background: 'linear-gradient(135deg, rgba(0, 225, 217, 0.18), rgba(56, 189, 248, 0.12))',
          border: '1px solid rgba(0, 225, 217, 0.35)',
          borderRadius: '16px 16px 4px 16px',
          padding: '0.75rem 1rem',
          color: '#f8fafc',
          fontSize: '0.86rem',
          lineHeight: '1.5',
          boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
          wordBreak: 'break-word'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.2rem', fontSize: '0.7rem', color: '#00e1d9', fontWeight: 700 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span>👤</span> You
            </div>
            {msg.inputMode && (
              <span style={{ fontSize: '0.65rem', opacity: 0.8, color: msg.inputMode === 'voice' ? '#fbbf24' : '#94a3b8', fontWeight: 600 }}>
                {msg.inputMode === 'voice' ? '🎙 Voice' : '⌨️ Typed'}
              </span>
            )}
          </div>
          {msg.text || msg.content}
        </div>
      </div>
    );
  }

  // Parse structured elements from AI text
  const text = msg.text || msg.content || '';
  const lines = text.split('\n');

  // Detect formulas (LaTeX or ASCII formulas like F = ma, V = IR)
  const formulaMatch = text.match(/(?:Formula|Governing (?:Law|Equation|Principle)|सूत्र|नियम|Equation):\s*([^\n]+)/i);
  const extractedFormula = formulaMatch ? formulaMatch[1].trim() : null;

  const speakableText = msg.voiceText || msg.text || msg.content || '';

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      marginBottom: '1rem',
      maxWidth: '100%'
    }}>
      <div style={{
        background: 'rgba(15, 23, 42, 0.88)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '4px 16px 16px 16px',
        padding: '0.9rem 1.1rem',
        color: '#f1f5f9',
        fontSize: '0.86rem',
        lineHeight: '1.6',
        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.35)',
        position: 'relative'
      }}>
        {/* Header Strip */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.6rem',
          paddingBottom: '0.4rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <span style={{
              background: 'linear-gradient(135deg, #00e1d9, #38bdf8)',
              borderRadius: '6px',
              padding: '0.15rem 0.35rem',
              fontSize: '0.75rem',
              color: '#0f172a',
              fontWeight: 800
            }}>
              🤖 ViksitAI
            </span>
            {msg.inputMode && (
              <span style={{ fontSize: '0.65rem', color: msg.inputMode === 'voice' ? '#fbbf24' : '#64748b' }}>
                {msg.inputMode === 'voice' ? '🎙 Voice Prompt' : '⌨️ Typed Prompt'}
              </span>
            )}
            <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
              {new Date(msg.id || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {/* Action Icons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            {speakableText && (
              <button
                type="button"
                onClick={() => onSpeak && onSpeak(msg.id, speakableText)}
                title={isSpeaking ? 'Stop speech' : 'Listen to response'}
                style={{
                  background: isSpeaking ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                  border: isSpeaking ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)',
                  color: isSpeaking ? '#f87171' : '#94a3b8',
                  borderRadius: '6px',
                  padding: '0.2rem 0.45rem',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  transition: 'all 0.2s'
                }}
              >
                {isSpeaking ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#f87171', fontWeight: 700 }}>
                    <span style={{ animation: 'pulse 1s infinite' }}>⏹</span> Stop
                  </span>
                ) : (
                  <span>🔊 Listen</span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyText}
              title="Copy to clipboard"
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: copied ? '#34d399' : '#94a3b8',
                borderRadius: '6px',
                padding: '0.2rem 0.45rem',
                fontSize: '0.72rem',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {copied ? '✓ Copied' : '📋 Copy'}
            </button>
          </div>
        </div>

        {/* Highlighted Formula Card if detected */}
        {extractedFormula && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(0, 225, 217, 0.08), rgba(56, 189, 248, 0.05))',
            border: '1px solid rgba(0, 225, 217, 0.25)',
            borderRadius: '8px',
            padding: '0.5rem 0.85rem',
            marginBottom: '0.65rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#00e1d9', fontWeight: 700 }}>
                Governing Relationship
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', fontFamily: 'monospace', marginTop: '0.15rem' }}>
                {extractedFormula}
              </div>
            </div>
            <span style={{ fontSize: '1.2rem' }}>📐</span>
          </div>
        )}

        {/* Main Formatted Text */}
        <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: '#e2e8f0' }}>
          {text}
        </div>

        {/* Dynamic Contextual Suggested Follow-up Chips */}
        {Array.isArray(msg.suggestedPrompts) && msg.suggestedPrompts.length > 0 && (
          <div style={{
            marginTop: '0.75rem',
            paddingTop: '0.55rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.35rem'
          }}>
            <span style={{ fontSize: '0.68rem', color: '#64748b', alignSelf: 'center', marginRight: '0.2rem' }}>
              Suggestions:
            </span>
            {msg.suggestedPrompts.slice(0, 4).map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                data-prompt={prompt}
                style={{
                  background: 'rgba(0, 225, 217, 0.06)',
                  border: '1px solid rgba(0, 225, 217, 0.2)',
                  borderRadius: '12px',
                  padding: '0.2rem 0.55rem',
                  fontSize: '0.72rem',
                  color: '#38bdf8',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <span>💬</span> {prompt}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIResponseCard;
