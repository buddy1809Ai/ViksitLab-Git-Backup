import React from 'react';

const Loader = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-12">
      <div className="w-12 h-12 border-3 border-primary-cyan/10 border-t-primary-cyan rounded-full animate-spin"></div>
      <span className="text-slate-400 text-sm font-medium">Loading ViksitLab Experience...</span>
    </div>
  );
};

export default Loader;
