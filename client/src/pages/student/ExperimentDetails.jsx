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

  return (
    <div className="experiment-details-layout">
      <Navbar />
      <div className="details-container">
        <header className="details-header">
          <span className="badge badge-subject">{currentLab.subject}</span>
          <h2>{currentLab.title}</h2>
          <div className="details-meta">
            <span>Difficulty: <strong>{currentLab.difficulty}</strong></span>
            <span>Est. Time: <strong>{currentLab.duration}</strong></span>
          </div>
        </header>

        <div className="details-content-grid">
          <div className="details-main card">
            <h3>Objective</h3>
            <p>{currentLab.objective}</p>

            <h3>Theoretical Principle</h3>
            <p>{currentLab.theory}</p>

            <h3>Procedure Steps</h3>
            <ol className="procedure-list">
              {currentLab.steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="details-sidebar card">
            <h3>Launch Environment</h3>
            <p>Select your mode of experimentation. You can run it fully in 3D in your browser or view the setup in AR.</p>
            
            <div className="action-buttons">
              <Button variant="primary" className="btn-block" onClick={handleStartSimulation}>
                💻 Start 3D Simulator
              </Button>
              <Button variant="outline" className="btn-block" onClick={() => window.location.href = `/student/simulation?id=${experimentId}&mode=ar`}>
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
