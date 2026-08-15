import React from 'react';
import { Sliders, Plus, Minus } from 'lucide-react';

const ControlPanel = ({ title = 'Physics Parameters', parameters = [], onChange }) => {
  return (
    <div className="bg-[#0b0e18]/85 backdrop-blur-2xl border border-white/[0.08] rounded-[24px] p-6 shadow-[0_15px_40px_rgba(0,0,0,0.4)] flex flex-col gap-5">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Sliders size={18} className="text-cyan-400" />
          {title}
        </h3>
        <span className="text-[0.7rem] font-semibold text-slate-400 uppercase tracking-wider bg-white/[0.04] px-2.5 py-1 rounded-full border border-white/[0.05]">
          Live Controls
        </span>
      </div>

      {/* Sliders */}
      <div className="flex flex-col gap-5">
        {parameters.map((param) => (
          <div key={param.id} className="flex flex-col gap-2.5 p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.04]">
            
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">{param.name}</span>
              <span className="font-mono font-bold text-cyan-300 text-sm bg-cyan-400/10 px-2.5 py-0.5 rounded-lg border border-cyan-400/20">
                {param.value.toFixed(1)} {param.unit}
              </span>
            </div>

            {/* Slider with - / + micro buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onChange(param.id, Math.max(param.min, parseFloat((param.value - (param.step || 0.5)).toFixed(2))))}
                className="w-6 h-6 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer shrink-0"
              >
                <Minus size={12} />
              </button>

              <input
                type="range"
                id={param.id}
                min={param.min}
                max={param.max}
                step={param.step || 0.5}
                value={param.value}
                onChange={(e) => onChange(param.id, parseFloat(e.target.value))}
                className="w-full h-2 bg-[#1b2234] rounded-lg appearance-none cursor-pointer accent-cyan-400 outline-none transition-all"
              />

              <button
                type="button"
                onClick={() => onChange(param.id, Math.min(param.max, parseFloat((param.value + (param.step || 0.5)).toFixed(2))))}
                className="w-6 h-6 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer shrink-0"
              >
                <Plus size={12} />
              </button>
            </div>

            {/* Range min/max labels */}
            <div className="flex justify-between text-[0.65rem] text-slate-500 font-mono">
              <span>{param.min} {param.unit}</span>
              <span>{param.max} {param.unit}</span>
            </div>
          </div>
        ))}

        {parameters.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-4">No variable parameters configured for this chamber.</p>
        )}
      </div>
    </div>
  );
};

export default ControlPanel;
