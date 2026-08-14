import React from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import ResultCard from '../../components/quiz/ResultCard';

const Result = () => {
  const params = new URLSearchParams(window.location.search);
  const score = parseInt(params.get('score')) || 0;
  const correct = parseInt(params.get('correct')) || 0;
  const total = parseInt(params.get('total')) || 3;
  const labId = params.get('id') || 'newton';

  const handleRetry = () => {
    window.location.href = `/student/quiz?id=${labId}`;
  };

  const handleBackToDashboard = () => {
    window.location.href = '/student/dashboard';
  };

  return (
    <div className="result-page-layout">
      <Navbar />
      <div className="result-page-container">
        <header className="result-header-section">
          <h2>Assessment Report</h2>
        </header>

        <div className="result-card-wrapper">
          <ResultCard 
            score={score}
            totalQuestions={total}
            correctCount={correct}
            timeSpent="3 mins 12 secs"
            onRetry={handleRetry}
            onBackToDashboard={handleBackToDashboard}
          />
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Result;
