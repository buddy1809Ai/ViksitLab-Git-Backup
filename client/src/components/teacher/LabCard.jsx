import React from 'react';

const LabCard = ({ title, activeStudents, submissions, avgScore, onManage }) => {
  return (
    <div className="card lab-card">
      <div className="lab-card-header">
        <h3 className="lab-title">{title}</h3>
        <span className="badge badge-active">{activeStudents} Active</span>
      </div>
      <div className="lab-stats">
        <div className="stat-item">
          <span className="stat-label">Submissions</span>
          <span className="stat-val">{submissions}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Avg. Score</span>
          <span className="stat-val">{avgScore}%</span>
        </div>
      </div>
      <div className="lab-card-footer">
        <button className="btn btn-outline btn-sm btn-block" onClick={onManage}>Manage Class</button>
      </div>
    </div>
  );
};

export default LabCard;
