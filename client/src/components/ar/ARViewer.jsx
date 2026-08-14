import React, { useState } from 'react';
import Button from '../common/Button';

const ARViewer = ({ modelPath }) => {
  const [arActive, setArActive] = useState(false);

  return (
    <div className="ar-viewer card">
      <h3>🕶️ Augmented Reality View</h3>
      <p>Project this 3D lab apparatus into your space using your mobile camera or AR headset.</p>
      
      <div className="ar-viewport-mock">
        {arActive ? (
          <div className="ar-active-view">
            <div className="ar-camera-feed-mock">
              <div className="ar-projection-overlay"></div>
            </div>
            <div className="ar-hud">
              <span>Tracking: Match Found</span>
              <span>Scale: 100%</span>
            </div>
            <Button variant="secondary" onClick={() => setArActive(false)}>Stop AR Mode</Button>
          </div>
        ) : (
          <div className="ar-setup-view">
            <div className="qr-code-placeholder">
              <div className="qr-box"></div>
              <p>Scan QR code with your smartphone</p>
            </div>
            <div className="ar-divider">OR</div>
            <Button variant="primary" onClick={() => setArActive(true)}>
              Open AR viewport here
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ARViewer;
