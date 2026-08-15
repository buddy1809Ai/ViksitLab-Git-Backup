import React, { useMemo } from 'react';

const FloatingScience = () => {
  const formulas = useMemo(() => [
    // Left column formulas
    { text: 'E = mc²', top: '8%', left: '6%', size: 'text-lg', dur: '18s', delay: '0s', opacity: 'opacity-40' },
    { text: 'F = ma', top: '22%', left: '12%', size: 'text-base', dur: '14s', delay: '-2s', opacity: 'opacity-30' },
    { text: 'C₆H₁₂O₆', top: '38%', left: '4%', size: 'text-xl', dur: '22s', delay: '-5s', opacity: 'opacity-25' },
    { text: 'NaCl', top: '55%', left: '10%', size: 'text-sm', dur: '12s', delay: '-3s', opacity: 'opacity-35' },
    { text: 'λ = h/p', top: '68%', left: '7%', size: 'text-base', dur: '16s', delay: '-8s', opacity: 'opacity-30' },
    { text: '∫ eˣ dx', top: '82%', left: '14%', size: 'text-lg', dur: '20s', delay: '-4s', opacity: 'opacity-20' },
    
    // Right column formulas
    { text: 'H₂O', top: '10%', left: '82%', size: 'text-base', dur: '15s', delay: '-1s', opacity: 'opacity-35' },
    { text: 'PV = nRT', top: '28%', left: '88%', size: 'text-sm', dur: '19s', delay: '-6s', opacity: 'opacity-25' },
    { text: 'ΔG = ΔH − TΔS', top: '42%', left: '78%', size: 'text-xs', dur: '24s', delay: '-10s', opacity: 'opacity-20' },
    { text: 'CO₂', top: '58%', left: '90%', size: 'text-lg', dur: '13s', delay: '-7s', opacity: 'opacity-30' },
    { text: 'ħ = h/2π', top: '72%', left: '84%', size: 'text-base', dur: '17s', delay: '-9s', opacity: 'opacity-35' },
    { text: 'V = IR', top: '88%', left: '80%', size: 'text-sm', dur: '21s', delay: '-11s', opacity: 'opacity-20' },
    
    // Center scattered (subtle depth)
    { text: 'ψ(x,t)', top: '18%', left: '35%', size: 'text-xs', dur: '26s', delay: '-12s', opacity: 'opacity-15' },
    { text: 'Σ F = 0', top: '45%', left: '55%', size: 'text-xs', dur: '23s', delay: '-14s', opacity: 'opacity-10' },
    { text: '∇ × E = −∂B/∂t', top: '75%', left: '40%', size: 'text-[0.65rem]', dur: '28s', delay: '-16s', opacity: 'opacity-10' },
    { text: 'pH = −log[H⁺]', top: '32%', left: '62%', size: 'text-xs', dur: '25s', delay: '-13s', opacity: 'opacity-15' },
  ], []);

  return (
    <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden">
      {formulas.map((item, index) => (
        <div
          key={index}
          className={`absolute font-mono font-semibold text-blue-300/80 dark:text-blue-400/60 ${item.size} ${item.opacity} select-none`}
          style={{
            top: item.top,
            left: item.left,
            animation: `floatFormula ${item.dur} ease-in-out infinite, fadeInOutFormula ${item.dur} ease-in-out infinite`,
            animationDelay: item.delay,
            textShadow: '0 0 20px rgba(59, 130, 246, 0.4), 0 0 40px rgba(59, 130, 246, 0.15)',
          }}
        >
          {item.text}
        </div>
      ))}

      {/* Keyframes injected via style tag — purely Tailwind can't do infinite float+fade combos */}
      <style>{`
        @keyframes floatFormula {
          0%, 100% { transform: translateY(0px) translateX(0px) scale(1); }
          25% { transform: translateY(-18px) translateX(8px) scale(1.02); }
          50% { transform: translateY(-8px) translateX(-6px) scale(0.98); }
          75% { transform: translateY(-22px) translateX(4px) scale(1.01); }
        }
        @keyframes fadeInOutFormula {
          0%, 100% { opacity: 0.15; }
          30% { opacity: 0.5; }
          60% { opacity: 0.35; }
          80% { opacity: 0.55; }
        }
      `}</style>
    </div>
  );
};

export default FloatingScience;
