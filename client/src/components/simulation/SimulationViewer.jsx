import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Gauge, Activity, Compass } from 'lucide-react';

const SimulationViewer = ({ isRunning, force = 2.0, mass = 1.0, acceleration = 2.0 }) => {
  const [position, setPosition] = useState(0); // 0% to 90%
  const [velocity, setVelocity] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const animRef = useRef(null);

  useEffect(() => {
    let lastTimestamp = performance.now();

    const animate = (now) => {
      const dt = (now - lastTimestamp) / 1000;
      lastTimestamp = now;

      if (isRunning) {
        setVelocity((prevV) => {
          const newV = prevV + acceleration * dt;
          return Number(newV.toFixed(2));
        });

        setPosition((prevP) => {
          // Track length is mapped to 0 -> 82%
          const nextP = prevP + (velocity * dt * 12);
          if (nextP >= 82) {
            return 82; // end of track
          }
          return nextP;
        });

        setTimeElapsed((prevT) => Number((prevT + dt).toFixed(1)));
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isRunning, acceleration, velocity]);

  // Reset track position if paused or reset
  useEffect(() => {
    if (!isRunning && position >= 82) {
      // Keep state until reset
    }
  }, [isRunning, position]);

  return (
    <div className="relative aspect-[16/9] min-h-[420px] bg-[#0a0d16] border border-white/[0.08] rounded-[24px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex flex-col justify-between p-6 select-none">
      
      {/* ─── Grid & Coordinate Floor Background ─── */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(59, 130, 246, 0.15) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(59, 130, 246, 0.15) 1px, transparent 1px)
          `,
          backgroundSize: '32px 32px',
        }}
      />
      
      {/* Ambient center spotlight */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[250px] bg-blue-500/10 blur-[100px] pointer-events-none rounded-full" />

      {/* ─── Top HUD Header ─── */}
      <div className="relative z-10 flex justify-between items-center">
        {/* Status indicator */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#101524]/85 backdrop-blur-xl border border-white/[0.1] text-xs font-semibold shadow-sm">
          <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-pulse' : 'bg-amber-400'}`} />
          <span className="text-slate-200">
            {isRunning ? 'Simulation In Progress' : 'Simulation Suspended'}
          </span>
        </div>

        {/* Formula HUD Badge */}
        <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#101524]/85 backdrop-blur-xl border border-white/[0.1] text-xs font-mono text-cyan-300 shadow-sm">
          <span>a = F / m</span>
          <span className="text-slate-500">|</span>
          <span>{force} N / {mass} kg</span>
        </div>
      </div>

      {/* ─── Center Interactive Simulation Track ─── */}
      <div className="relative z-10 w-full my-auto flex flex-col gap-2">
        
        {/* Metric Track Ruler */}
        <div className="w-full flex justify-between text-[0.65rem] font-mono text-slate-500 px-2 pb-1 border-b border-dashed border-white/10">
          <span>0.0 m (Start)</span>
          <span>2.5 m</span>
          <span>5.0 m</span>
          <span>7.5 m</span>
          <span>10.0 m (Finish)</span>
        </div>

        {/* Physics Track Rail */}
        <div className="relative w-full h-14 bg-gradient-to-b from-[#141a29] to-[#0c101c] border-y border-white/[0.08] flex items-center px-4 rounded-xl overflow-hidden shadow-inner">
          
          {/* Track Laser Line */}
          <div className="absolute inset-x-0 top-1/2 h-[2px] bg-gradient-to-r from-blue-500/20 via-cyan-400/40 to-blue-500/20" />

          {/* Animated Physics Cart */}
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-transform duration-75 flex flex-col items-center cursor-pointer group"
            style={{ left: `${Math.min(position, 84)}%` }}
          >
            {/* Force Vector Arrow */}
            {isRunning && (
              <div className="absolute -top-7 left-full ml-1 flex items-center text-cyan-400 animate-pulse font-mono text-[0.7rem] font-bold whitespace-nowrap">
                <span>→ F = {force} N</span>
              </div>
            )}

            {/* Cart Body */}
            <div className="relative w-16 h-8 rounded-lg bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 border border-cyan-400/40 shadow-[0_0_20px_rgba(37,99,235,0.5)] flex items-center justify-center text-white font-bold text-xs">
              <span className="font-mono">{mass} kg</span>
              
              {/* Wheel Left */}
              <div className="absolute -bottom-1 left-1.5 w-3 h-3 rounded-full bg-slate-300 border border-slate-900 shadow-sm" />
              {/* Wheel Right */}
              <div className="absolute -bottom-1 right-1.5 w-3 h-3 rounded-full bg-slate-300 border border-slate-900 shadow-sm" />
            </div>
          </div>
        </div>

        {/* Real-Time Sensor Telemetry Bars */}
        <div className="grid grid-cols-3 gap-3 mt-3">
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl px-3 py-2 text-center">
            <span className="text-[0.65rem] uppercase font-semibold text-slate-400 block">Applied Net Force</span>
            <span className="text-sm font-bold text-cyan-400 font-mono">{force.toFixed(1)} N</span>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl px-3 py-2 text-center">
            <span className="text-[0.65rem] uppercase font-semibold text-slate-400 block">Current Velocity</span>
            <span className="text-sm font-bold text-blue-400 font-mono">{velocity.toFixed(2)} m/s</span>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl px-3 py-2 text-center">
            <span className="text-[0.65rem] uppercase font-semibold text-slate-400 block">Timer (Elapsed)</span>
            <span className="text-sm font-bold text-emerald-400 font-mono">{timeElapsed.toFixed(1)} s</span>
          </div>
        </div>
      </div>

      {/* ─── Bottom Telemetry Gauge Overlay ─── */}
      <div className="relative z-10 flex justify-between items-end">
        <div className="text-xs text-slate-500 flex items-center gap-1.5">
          <Activity size={14} className="text-cyan-400" />
          <span>Frictionless Air Track Setup (Air Resistance = 0)</span>
        </div>

        <div className="bg-[#101524]/90 backdrop-blur-2xl border border-white/[0.12] px-5 py-3 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex flex-col items-end">
          <span className="text-[0.7rem] uppercase font-semibold tracking-wider text-slate-400">
            Acceleration Output (a)
          </span>
          <span className="text-2xl font-extrabold text-transparent bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text font-mono mt-0.5">
            {isRunning ? `${acceleration.toFixed(2)} m/s²` : '0.00 m/s²'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default SimulationViewer;
