import React from 'react';

const SubjectCard = ({ name, description, experimentCount, icon, onClick }) => {
  return (
    <div className="card subject-card" onClick={onClick}>
      <div className="subject-card-header">
        <div className="subject-icon-wrapper">{icon}</div>
        <span className="badge">{experimentCount} Labs</span>
      </div>
      <div className="subject-card-body">
        <h3 className="subject-card-title">{name}</h3>
        <p className="subject-card-desc">{description}</p>
      </div>
      <div className="subject-card-footer">
        <button className="btn btn-text">Explore Experiments &rarr;</button>
      </div>
    </div>
  );
};

export default SubjectCard;
