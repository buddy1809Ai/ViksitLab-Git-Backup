import React from 'react';

const SubjectCard = ({ name, description, experimentCount, icon, onClick }) => {
  return (
    <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col gap-6 cursor-pointer hover:border-blue-500/30 dark:hover:border-blue-400/30 hover:-translate-y-1 transition-all duration-200" onClick={onClick}>
      <div className="flex justify-between items-center">
        <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-blue-400/20 flex items-center justify-center text-2xl">{icon}</div>
        <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-slate-50">{experimentCount} Labs</span>
      </div>
      <div className="flex-1">
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-2">{name}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <div className="border-t border-slate-200 dark:border-white/5 pt-4">
        <button className="bg-transparent border-none text-blue-600 dark:text-blue-400 font-semibold text-sm hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 p-0 cursor-pointer">Explore Experiments &rarr;</button>
      </div>
    </div>
  );
};

export default SubjectCard;
