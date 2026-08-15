import React from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Button from '../../components/common/Button';

const ExperimentDetails = () => {
  const pathParts = window.location.pathname.split('/');
  const experimentId = pathParts[pathParts.length - 1] || 'newton';

  const experimentData = {
    newton: {
      title: "Newton's Second Law of Motion",
      subject: "Physics",
      difficulty: "Medium",
      duration: "20 minutes",
      objective: "To verify that the acceleration of an object is directly proportional to the net force acting on it and inversely proportional to its mass (F = ma).",
      theory: "In this experiment, you will manipulate the applied force on a dynamic cart and measure its acceleration. You can also add masses to the cart to observe how increased mass reduces acceleration under a constant force. This simulation uses a frictionless track to match theoretical calculations.",
      steps: [
        "Load the Newton's Second Law 3D simulation.",
        "Set the cart mass to 1.0 kg using the parameters panel.",
        "Apply a constant force of 2.0 N and press Run.",
        "Record the measured acceleration from the HUD.",
        "Increase the mass of the cart to 2.0 kg and rerun. Observe the acceleration change."
      ]
    },
    titration: {
      title: "Acid-Base Titration",
      subject: "Chemistry",
      difficulty: "Hard",
      duration: "30 minutes",
      objective: "To determine the concentration of an unknown hydrochloric acid solution using a standard sodium hydroxide solution.",
      theory: "Titration is a technique where a solution of known concentration is used to determine the concentration of an unknown solution. Indicators change color at the neutralization point (endpoint).",
      steps: [
        "Prepare the buret with NaOH solution.",
        "Measure exactly 25.0 mL of unknown HCl into the erlenmeyer flask.",
        "Add 2 drops of phenolphthalein indicator.",
        "Slowly drip NaOH while swirling until a persistent light-pink color appears.",
        "Record the volume and compute molarity."
      ]
    }
  };

  const currentLab = experimentData[experimentId] || experimentData.newton;

  const handleStartSimulation = () => {
    window.location.href = `/student/simulation?id=${experimentId}`;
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
