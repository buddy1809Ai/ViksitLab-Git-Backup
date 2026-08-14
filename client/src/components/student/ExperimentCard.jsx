import React from 'react';

const ExperimentCard = ({ title, subject, difficulty, status, duration, onClick }) => {
  return (
    <div className="card experiment-card" onClick={onClick}>
      <div className="experiment-card-header">
        <span className="badge badge-subject">{subject}</span>
        <span className={`badge badge-difficulty ${difficulty.toLowerCase()}`}>{difficulty}</span>
      </div>
      <div className="experiment-card-body">
        <h3 className="experiment-card-title">{title}</h3>
        <div className="experiment-meta">
          <span className="duration">⏱️ {duration}</span>
          <span className={`status-badge status-${status.toLowerCase().replace(' ', '-')}`}>{status}</span>
        </div>
      </div>
      <div className="experiment-card-footer">
        <button className="btn btn-primary btn-sm btn-block">Launch Simulation</button>
      </div>
    </div>
  );
};

export default ExperimentCard;
