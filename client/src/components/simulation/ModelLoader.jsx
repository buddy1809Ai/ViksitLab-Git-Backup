import React from 'react';

const ModelLoader = ({ modelPath }) => {
  return (
    <div className="model-loader-viewport">
      <div className="gl-container">
        <div className="three-d-mesh-mock">
          <div className="cube-3d-wireframe animate-spin"></div>
          <p className="model-info-text">Rendering 3D Model: <span className="highlight-text">{modelPath || 'newton.glb'}</span></p>
        </div>
      </div>
    </div>
  );
};

export default ModelLoader;
