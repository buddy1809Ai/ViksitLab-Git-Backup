import React from 'react';
import { Play, Pause, RotateCcw, Save } from 'lucide-react';

const SimulationControls = ({ isRunning, onPlayPause, onReset, onSaveState }) => {
  return (
    <div className="flex items-center gap-3 p-3 bg-[#0b0e18]/80 backdrop-blur-2xl border border-white/[0.08] rounded-[22px] shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
      {/* Play / Pause */}
      <button
        onClick={onPlayPause}
        className={`flex-1 flex items-center justify-center gap-2.5 py-3 px-5 rounded-xl text-xs md:text-sm font-semibold transition-all duration-200 cursor-pointer border-none shadow-md ${
          isRunning
            ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.4)]'
            : 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-[0_4px_20px_rgba(37,99,235,0.4)] hover:-translate-y-0.5'
        }`}
      >
        {isRunning ? <Pause size={16} /> : <Play size={16} />}
        {isRunning ? 'Pause Lab' : 'Start Simulation'}
      </button>

      {/* Reset */}
      <button
        onClick={onReset}
        className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs md:text-sm font-medium transition-all duration-200 cursor-pointer bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white"
      >
        <RotateCcw size={15} />
        Reset Track
      </button>

      {/* Save Telemetry */}
      {onSaveState && (
        <button
          onClick={onSaveState}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs md:text-sm font-medium transition-all duration-200 cursor-pointer bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-white"
        >
          <Save size={15} />
          Record Data
        </button>
      )}
    </div>
  );
};

export default SimulationControls;
