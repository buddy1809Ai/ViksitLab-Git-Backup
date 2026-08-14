import React from 'react';

const ProgressCard = ({ subject, completed, total, percentage, recentScore }) => {
  return (
    <div className="card progress-card">
      <div className="progress-card-header">
        <h3 className="progress-subject">{subject}</h3>
        <span className="progress-stats">{completed}/{total} Completed</span>
      </div>
      <div className="progress-bar-container">
        <div className="progress-bar" style={{ width: `${percentage}%` }}></div>
      </div>
      <div className="progress-card-footer">
        <span>Completion: {percentage}%</span>
        {recentScore !== undefined && <span className="recent-score">Last Score: {recentScore}%</span>}
      </div>
    </div>
  );
};

export default ProgressCard;
