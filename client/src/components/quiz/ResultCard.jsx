import React from 'react';
import Button from '../common/Button';

const ResultCard = ({ score, totalQuestions, correctCount, timeSpent, onRetry, onBackToDashboard }) => {
  const isPassed = score >= 70;

  return (
    <div className="card result-card">
      <div className={`result-status-header ${isPassed ? 'passed' : 'failed'}`}>
        {isPassed ? '🏆 Certification Earned' : '❌ Lab Retake Needed'}
      </div>
      <div className="result-score-circle">
        <span className="score-number">{score}%</span>
        <span className="score-label">Final Score</span>
      </div>
      <p className="result-summary">You correctly answered {correctCount} of {totalQuestions} questions.</p>
      
      <div className="result-breakdown">
        <div className="breakdown-item">
          <span className="item-label">Duration:</span>
          <span className="item-val">{timeSpent}</span>
        </div>
        <div className="breakdown-item">
          <span className="item-label">Status:</span>
          <span className="item-val">{isPassed ? 'Passed' : 'Fail'}</span>
        </div>
      </div>

      <div className="result-actions">
        <Button variant="outline" onClick={onRetry}>Retake Quiz</Button>
        <Button variant="primary" onClick={onBackToDashboard}>Return to Dashboard</Button>
      </div>
    </div>
  );
};

export default ResultCard;
