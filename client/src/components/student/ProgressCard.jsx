import React from 'react';

const ProgressCard = ({ subject, completed, total, percentage, recentScore }) => {
  return (
    <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">{subject}</h3>
        <span className="text-xs text-slate-500 dark:text-slate-400">{completed}/{total} Completed</span>
      </div>
      <div className="w-full h-2 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]" style={{ width: `${percentage}%` }}></div>
      </div>
      <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>Completion: {percentage}%</span>
        {recentScore !== undefined && <span className="text-blue-600 dark:text-primary-cyan font-semibold">Last Score: {recentScore}%</span>}
      </div>
    </div>
  );
};

export default ProgressCard;
