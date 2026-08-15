import React, { useState } from 'react';
import Button from '../common/Button';

const ARViewer = ({ modelPath }) => {
  const [arActive, setArActive] = useState(false);

  return (
    <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col gap-4">
      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">🕶️ Augmented Reality View</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">Project this 3D lab apparatus into your space using your mobile camera or AR headset.</p>
      
      <div className="relative aspect-video min-h-[280px] bg-slate-100 dark:bg-slate-950/80 border border-dashed border-slate-300 dark:border-cyan-500/30 rounded-xl flex items-center justify-center overflow-hidden">
        {arActive ? (
          <div className="w-full h-full relative flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900 to-cyan-950/20">
              <div className="absolute w-[120px] h-[120px] border-2 border-cyan-400 shadow-[0_0_20px_rgba(0,242,254,0.4)] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin"></div>
            </div>
            <div className="absolute top-4 left-4 right-4 flex justify-between text-xs bg-white/90 dark:bg-slate-950/85 border border-slate-200 dark:border-cyan-500/15 py-1.5 px-3 rounded-md text-slate-700 dark:text-slate-300 font-semibold">
              <span>Tracking: Match Found</span>
              <span>Scale: 100%</span>
            </div>
            <Button variant="secondary" onClick={() => setArActive(false)} className="relative z-10">Stop AR Mode</Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5 p-8 text-center">
            <div className="flex flex-col items-center gap-2">
              <div className="w-28 h-28 bg-white p-2 rounded-lg flex items-center justify-center border border-slate-200">
                {/* Visual Representation of QR */}
                <div className="w-full h-full bg-slate-950 rounded border-2 border-slate-950 flex flex-wrap p-1 gap-1">
                  <div className="w-4 h-4 bg-white"></div>
                  <div className="w-4 h-4 bg-transparent"></div>
                  <div className="w-4 h-4 bg-white"></div>
                  <div className="w-4 h-4 bg-transparent"></div>
                  <div className="w-4 h-4 bg-white"></div>
                  <div className="w-4 h-4 bg-transparent"></div>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Scan QR code with your smartphone</p>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">OR</div>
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
