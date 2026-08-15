import React from 'react';

const AnalyticsCard = ({ title, data = [], type }) => {
  return (
    <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col gap-5">
      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-white/5 pb-2 mb-4">{title}</h3>
      <div className="flex-1">
        {type === 'bar' && (
          <div className="flex flex-col gap-4">
            {data.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4">
                <span className="text-sm text-slate-500 dark:text-slate-400 w-20">{item.label}</span>
                <div className="flex-1 h-3 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${
                      idx % 2 === 0 
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 shadow-[0_0_8px_rgba(59,130,246,0.3)]' 
                        : 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-[0_0_8px_rgba(168,85,247,0.3)]'
                    }`} 
                    style={{ width: `${item.value}%` }}
                  ></div>
                </div>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 w-12 text-right">{item.value}%</span>
              </div>
            ))}
          </div>
        )}
        {type === 'stat' && (
          <div className="grid grid-cols-3 gap-4">
            {data.map((item, idx) => (
              <div key={idx} className="bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200 dark:border-white/5 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-extrabold text-blue-600 dark:text-primary-cyan font-display">{item.value}</span>
                <span className="text-[0.65rem] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider mt-2">{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsCard;
