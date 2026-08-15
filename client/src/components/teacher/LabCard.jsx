import React from 'react';

const LabCard = ({ title, activeStudents, submissions, avgScore, onManage }) => {
  return (
    <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col gap-5">
      <div className="flex justify-between items-start gap-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 leading-snug">{title}</h3>
        <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-400/20 text-blue-600 dark:text-blue-400 whitespace-nowrap">{activeStudents} Active</span>
      </div>
      <div className="grid grid-cols-2 gap-4 border-y border-slate-200 dark:border-white/5 py-4">
        <div className="flex flex-col gap-1">
          <span className="text-[0.7rem] text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">Submissions</span>
          <span className="text-xl font-bold text-slate-900 dark:text-slate-200">{submissions}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[0.7rem] text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">Avg. Score</span>
          <span className="text-xl font-bold text-slate-900 dark:text-slate-200">{avgScore}%</span>
        </div>
      </div>
      <div className="mt-2">
        <button className="w-full py-2 px-4 rounded-full border border-slate-200 dark:border-white/15 bg-transparent hover:bg-slate-50 dark:hover:bg-white/5 text-slate-900 dark:text-slate-50 text-xs font-semibold cursor-pointer transition-all duration-200" onClick={onManage}>Manage Class</button>
      </div>
    </div>
  );
};

export default LabCard;
