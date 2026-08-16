import React from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Button from '../../components/common/Button';
import { getExperimentConfig } from '../../config/experimentRegistry';

const ExperimentDetails = () => {
  const pathParts = window.location.pathname.split('/');
  const experimentId = pathParts[pathParts.length - 1] || 'newton';

  const expConfig = getExperimentConfig(experimentId);
  const currentLab = {
    title: expConfig.title,
    subject: expConfig.subject,
    difficulty: expConfig.difficulty,
    duration: expConfig.duration || '20 minutes',
    objective: expConfig.objective,
    theory: expConfig.theory,
    steps: Array.isArray(expConfig.procedure) && expConfig.procedure.length > 0 ? expConfig.procedure : [
      `Initialize ${expConfig.title} 3D simulation setup.`,
      `Adjust live parameter sliders on the control panel.`,
      `Observe telemetry readings and calculate theoretical outputs.`,
      `Interact with ViksitAI Copilot for socratic guidance and take the quiz.`
    ]
  };

  const handleStartSimulation = () => {
    window.location.href = `/student/simulation?id=${expConfig.id || experimentId}`;
  };

  const getSubjectColor = (subj) => {
    switch (subj.toLowerCase()) {
      case 'physics':
        return 'border-cyan-200 dark:border-cyan-400/30 text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-400/5';
      case 'chemistry':
        return 'border-purple-200 dark:border-purple-500/30 text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/5';
      default:
        return 'border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/5';
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="max-w-[1200px] w-[90%] mx-auto my-12 flex-1">
        <header className="mb-12 border-b border-slate-200 dark:border-white/5 pb-8">
          <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${getSubjectColor(currentLab.subject)} inline-block mb-4`}>{currentLab.subject}</span>
          <h2 className="text-3.5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mb-4">{currentLab.title}</h2>
          <div className="flex gap-6 text-sm text-slate-500 dark:text-slate-400">
            <span>Difficulty: <strong className="text-slate-850 dark:text-slate-200">{currentLab.difficulty}</strong></span>
            <span>Est. Time: <strong className="text-slate-850 dark:text-slate-200">{currentLab.duration}</strong></span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[3fr_1.5fr] gap-8 items-start">
          <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-8 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col gap-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 border-l-2 border-blue-500 dark:border-primary-cyan pl-3 mb-3">Objective</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{currentLab.objective}</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 border-l-2 border-blue-500 dark:border-primary-cyan pl-3 mb-3">Theoretical Principle</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{currentLab.theory}</p>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 border-l-2 border-blue-500 dark:border-primary-cyan pl-3 mb-3">Procedure Steps</h3>
              <ol className="list-decimal list-inside flex flex-col gap-3 text-sm text-slate-700 dark:text-slate-300">
                {currentLab.steps.map((step, idx) => (
                  <li key={idx} className="pl-1">{step}</li>
                ))}
              </ol>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col gap-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">Launch Environment</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">Select your mode of experimentation. You can run it fully in 3D in your browser or view the setup in AR.</p>
            
            <div className="flex flex-col gap-4 mt-2">
              <Button variant="primary" className="w-full" onClick={handleStartSimulation}>
                💻 Start 3D Simulator
              </Button>
              <Button variant="secondary" className="w-full" onClick={() => window.location.href = `/student/simulation?id=${experimentId}&mode=ar`}>
                🕶️ Open in AR Mode
              </Button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ExperimentDetails;
