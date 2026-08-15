import React, { useState } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import SimulationViewer from '../../components/simulation/SimulationViewer';
import ControlPanel from '../../components/simulation/ControlPanel';
import SimulationControls from '../../components/simulation/SimulationControls';
import AIAssistant from '../../components/ai/AIAssistant';
import ARViewer from '../../components/ar/ARViewer';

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
    alert(`Simulation parameters saved! Force: ${parameters[0].value}N, Mass: ${parameters[1].value}kg. Resulting Acceleration: ${acceleration} m/s².`);
  };

  const handleTakeQuiz = () => {
    window.location.href = `/student/quiz?id=${labId}`;
  };

  // Construct live context payload for ViksitAI Assistant
  const simulationContext = {
    experiment: {
      id: labId,
      title: "Newton's Second Law Interactive Lab",
      subject: "Physics",
      objective: "To verify that the acceleration of an object is directly proportional to net force and inversely proportional to mass (F = ma).",
      theory: "In this experiment, force and mass are manipulated on a virtual frictionless cart track.",
      formula: "F = ma",
      procedure: [
        "Set the cart mass using the parameters control panel.",
        "Apply constant force and press Run.",
        "Record acceleration from the HUD."
      ]
    },
    simulation: {
      isRunning,
      parameters: parameters.map(p => ({ name: p.name, value: p.value, unit: p.unit })),
      derived: { acceleration, unit: "m/s²" },
      observations: [`Applied Force is ${parameters.find(p => p.id === 'force')?.value || 2.0} N, Cart Mass is ${parameters.find(p => p.id === 'mass')?.value || 1.0} kg.`]
    },
    student: {
      level: "intermediate"
    }
  };

  return (
    <div className="simulation-page-layout">
      <Navbar />
      <div className="simulation-page-container">
        <header className="simulation-page-header">
          <h2>Newton's Second Law Interactive Lab</h2>
          <button className="btn btn-primary" onClick={handleTakeQuiz}>Take Assessment</button>
        </header>

        <div className="simulation-workspace-grid">
          <div className="simulation-main-area">
            {isARMode ? (
              <ARViewer modelPath="/models/physics/newton.glb" />
            ) : (
              <SimulationViewer modelPath="/models/physics/newton.glb" isRunning={isRunning}>
                <div className="hud-display">
                  <div className="hud-item">
                    <span className="hud-label">Acceleration (a):</span>
                    <span className="hud-value">{isRunning ? `${acceleration} m/s²` : '0.00 m/s²'}</span>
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
            
            <AIAssistant context={simulationContext} />
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Simulation;
