import React from 'react';
import Button from '../common/Button';

const SimulationControls = ({ isRunning, onPlayPause, onReset, onSaveState }) => {
  return (
    <div className="simulation-controls">
      <Button variant={isRunning ? 'secondary' : 'primary'} onClick={onPlayPause} className="control-btn">
        {isRunning ? '⏸️ Pause' : '▶️ Play'}
      </Button>
      <Button variant="outline" onClick={onReset} className="control-btn">
        🔄 Reset
      </Button>
      {onSaveState && (
        <Button variant="outline" onClick={onSaveState} className="control-btn">
          💾 Save Data
        </Button>
      )}
    </div>
  );
};

export default SimulationControls;
