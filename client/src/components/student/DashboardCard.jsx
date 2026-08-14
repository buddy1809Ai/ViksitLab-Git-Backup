import React from 'react';

const DashboardCard = ({ title, value, icon, description, trend }) => {
  return (
    <div className="card dashboard-card">
      <div className="dashboard-card-header">
        <span className="dashboard-card-icon">{icon}</span>
        {trend && <span className={`dashboard-card-trend ${trend.type}`}>{trend.value}</span>}
      </div>
      <div className="dashboard-card-body">
        <h3 className="dashboard-card-value">{value}</h3>
        <h4 className="dashboard-card-title">{title}</h4>
        <p className="dashboard-card-desc">{description}</p>
      </div>
    </div>
  );
};

export default DashboardCard;
