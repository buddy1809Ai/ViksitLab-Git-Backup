import React from 'react';

const RecommendationCard = ({ title, type, reason, difficulty, onStart }) => {
  return (
    <div className="card recommendation-card">
      <div className="recommendation-header">
        <span className="badge badge-recommendation">Recommended Action</span>
        <span className="recommendation-type">{type}</span>
      </div>
      <div className="recommendation-body">
        <h3 className="recommendation-title">{title}</h3>
        <p className="recommendation-reason">{reason}</p>
        <div className="recommendation-meta">
          <span className={`badge badge-difficulty ${difficulty.toLowerCase()}`}>{difficulty}</span>
        </div>
      </div>
      <div className="recommendation-footer">
        <button className="btn btn-secondary btn-sm btn-block" onClick={onStart}>Start Recommended Lab</button>
      </div>
    </div>
  );
};

export default RecommendationCard;
