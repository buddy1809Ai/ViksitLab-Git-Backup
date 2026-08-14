import React, { Suspense } from 'react';
import ModelLoader from './ModelLoader';
import Loader from '../common/Loader';

const SimulationViewer = ({ modelPath, children, isRunning }) => {
  return (
    <div className="simulation-viewer">
      <div className="viewer-canvas-placeholder">
        <Suspense fallback={<Loader />}>
          <ModelLoader modelPath={modelPath} />
        </Suspense>
        
        <div className="canvas-overlay">
          <div className="simulation-status">
            <span className={`status-dot ${isRunning ? 'active' : ''}`}></span>
            {isRunning ? 'Simulation Active' : 'Simulation Suspended'}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

export default SimulationViewer;
