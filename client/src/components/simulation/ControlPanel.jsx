import React from 'react';

const ControlPanel = ({ title, parameters = [], onChange }) => {
  return (
    <div className="control-panel">
      <h3 className="control-panel-title">{title || 'Parameters'}</h3>
      <div className="parameters-list">
        {parameters.map((param) => (
          <div className="parameter-item" key={param.id}>
            <div className="parameter-label-row">
              <label htmlFor={param.id}>{param.name}</label>
              <span className="parameter-value">{param.value} {param.unit}</span>
            </div>
            <input
              type="range"
              id={param.id}
              min={param.min}
              max={param.max}
              step={param.step || 1}
              value={param.value}
              onChange={(e) => onChange(param.id, parseFloat(e.target.value))}
              className="parameter-slider"
            />
          </div>
        ))}
        {parameters.length === 0 && <p className="no-parameters">No interactive controls available.</p>}
      </div>
    </div>
  );
};

export default ControlPanel;
