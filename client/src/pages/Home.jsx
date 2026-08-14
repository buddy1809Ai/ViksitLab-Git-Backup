import React from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';

const Home = () => {
  return (
    <div className="home-layout">
      <Navbar />
      <main className="hero-section">
        <h1 className="hero-title">Experience Science in <span className="gradient-text">Interactive 3D</span></h1>
        <p className="hero-subtitle">
          ViksitLab brings physics, chemistry, and biology to life with high-fidelity virtual simulations, personalized AI instruction, and Augmented Reality.
        </p>
        <div className="hero-cta">
          <Button variant="primary" onClick={() => window.location.href = '/signup'}>
            Start Learning
          </Button>
          <Button variant="outline" onClick={() => window.location.href = '/login'}>
            Sign In
          </Button>
        </div>
      </main>

      <section className="features-section">
        <h2 className="section-title">Why ViksitLab?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">🔬</span>
            <h3>Interactive 3D Simulations</h3>
            <p>Manipulate physical variables, trigger chemical reactions, and inspect biological models in real-time.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🕶️</span>
            <h3>Augmented Reality (AR)</h3>
            <p>Overlay virtual laboratory apparatus onto your desk using WebXR and QR-code fallback.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🤖</span>
            <h3>AI-Assisted Guidance</h3>
            <p>Get instant answers, hints, and explanations customized to your experiment progress.</p>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Home;
