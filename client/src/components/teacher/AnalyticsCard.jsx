import React from 'react';

const AnalyticsCard = ({ title, data = [], type }) => {
  return (
    <div className="card analytics-card">
      <h3 className="analytics-title">{title}</h3>
      <div className="analytics-content">
        {type === 'bar' && (
          <div className="bar-chart-placeholder">
            {data.map((item, idx) => (
              <div key={idx} className="chart-bar-group">
                <span className="chart-label">{item.label}</span>
                <div className="chart-bar-wrapper">
                  <div className="chart-bar" style={{ width: `${item.value}%` }}></div>
                </div>
                <span className="chart-value">{item.value}%</span>
              </div>
            ))}
          </div>
        )}
        {type === 'stat' && (
          <div className="stat-grid">
            {data.map((item, idx) => (
              <div key={idx} className="stat-box">
                <span className="stat-box-value">{item.value}</span>
                <span className="stat-box-label">{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsCard;
