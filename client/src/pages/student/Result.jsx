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
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="max-w-[1200px] w-[90%] mx-auto my-12 flex-1">
        <header className="mb-12 flex justify-between items-end flex-wrap gap-4">
          <h2 className="text-3.5xl font-bold tracking-tight text-slate-50">Assessment Report</h2>
        </header>

        <div className="max-w-[650px] mx-auto">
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
