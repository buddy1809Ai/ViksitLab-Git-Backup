import React, { useState } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import SimulationViewer from '../../components/simulation/SimulationViewer';
import ControlPanel from '../../components/simulation/ControlPanel';
import SimulationControls from '../../components/simulation/SimulationControls';
import AIAssistant from '../../components/ai/AIAssistant';
import ARViewer from '../../components/ar/ARViewer';
import { Sparkles, ArrowRight, Activity, Cpu } from 'lucide-react';

const Simulation = () => {
  const params = new URLSearchParams(window.location.search);
  const isARMode = params.get('mode') === 'ar';
  const labId = params.get('id') || 'newton';

  const [isRunning, setIsRunning] = useState(false);
  const [parameters, setParameters] = useState([
    { id: 'force', name: 'Applied Force', value: 2.0, min: 0.5, max: 10.0, step: 0.5, unit: 'N' },
    { id: 'mass', name: 'Cart Mass', value: 1.0, min: 0.5, max: 5.0, step: 0.5, unit: 'kg' }
  ]);
  const [acceleration, setAcceleration] = useState(2.0);

  const handleParameterChange = (id, newValue) => {
    setParameters(prev => {
      const updated = prev.map(p => p.id === id ? { ...p, value: newValue } : p);
      const force = updated.find(p => p.id === 'force').value;
      const mass = updated.find(p => p.id === 'mass').value;
      setAcceleration(Number((force / mass).toFixed(2)));
      return updated;
    });
  };

  const handlePlayPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setParameters([
      { id: 'force', name: 'Applied Force', value: 2.0, min: 0.5, max: 10.0, step: 0.5, unit: 'N' },
      { id: 'mass', name: 'Cart Mass', value: 1.0, min: 0.5, max: 5.0, step: 0.5, unit: 'kg' }
    ]);
    setAcceleration(2.0);
  };

  const handleSaveState = () => {
    alert(`Simulation telemetry recorded! Force: ${parameters[0].value} N | Mass: ${parameters[1].value} kg | Acceleration: ${acceleration} m/s²`);
  };

  const handleTakeQuiz = () => {
    window.location.href = `/student/quiz?id=${labId}`;
  };

  const force = parameters.find(p => p.id === 'force')?.value || 2.0;
  const mass = parameters.find(p => p.id === 'mass')?.value || 1.0;

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 selection:bg-blue-500 selection:text-white">
      <Navbar />

      {/* Main Container with generous navbar clearance */}
      <main className="max-w-[1300px] w-[92%] mx-auto pt-28 pb-16 flex-1">
        
        {/* Lab Header */}
        <header className="mb-8 flex justify-between items-end flex-wrap gap-4 border-b border-white/[0.06] pb-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30">
                <Sparkles size={13} />
                Physics Virtual Chamber
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-white/[0.04] text-slate-400 border border-white/[0.06]">
                <Cpu size={13} />
                WebGL Telemetry Engine
              </span>
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Newton's Second Law Interactive Lab
            </h1>
            <p className="text-xs md:text-sm text-slate-400">
              Investigate the fundamental relation between net force, mass, and resulting acceleration (<span className="font-mono text-cyan-300">F = m · a</span>).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleTakeQuiz}
              className="inline-flex items-center gap-2 font-semibold text-xs md:text-sm py-2.5 px-5 rounded-full cursor-pointer transition-all duration-200 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-[0_4px_20px_rgba(37,99,235,0.4)] hover:-translate-y-0.5 border-none"
            >
              Take Assessment
              <ArrowRight size={15} />
            </button>
          </div>
        </header>

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
          
          {/* Left Column: Interactive Simulation Viewport + Dock Controls */}
          <div className="flex flex-col gap-5">
            {isARMode ? (
              <ARViewer modelPath="/models/physics/newton.glb" />
            ) : (
              <SimulationViewer
                modelPath="/models/physics/newton.glb"
                isRunning={isRunning}
                force={force}
                mass={mass}
                acceleration={acceleration}
              />
            )}
            
            <SimulationControls 
              isRunning={isRunning} 
              onPlayPause={handlePlayPause} 
              onReset={handleReset} 
              onSaveState={handleSaveState}
            />
          </div>

          {/* Right Column: Parameters & AI Lab Tutor */}
          <div className="flex flex-col gap-5">
            <ControlPanel 
              title="Physics Parameters" 
              parameters={parameters} 
              onChange={handleParameterChange}
            />
            
            <AIAssistant />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Simulation;
