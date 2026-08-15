import React from 'react';

const RecommendationCard = ({ title, type, reason, difficulty, onStart }) => {
  const getDifficultyColor = (diff) => {
    switch (diff.toLowerCase()) {
      case 'easy':
        return 'border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/5';
      case 'hard':
        return 'border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/5';
      default:
        return 'border-blue-200 dark:border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/5';
    }
  };

  return (
    <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <span className="px-3 py-1.5 rounded-full text-[0.75rem] font-semibold uppercase tracking-wider bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-slate-50">Recommended Action</span>
        <span className="text-[0.78rem] text-slate-500 dark:text-slate-400">{type}</span>
      </div>
      <div>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-50">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">{reason}</p>
        <div className="mt-4">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getDifficultyColor(difficulty)}`}>
            {difficulty}
          </span>
        </div>
      </div>
      <div className="mt-2">
        <button className="w-full py-2 px-4 rounded-full border border-slate-200 dark:border-white/15 bg-transparent hover:bg-slate-50 dark:hover:bg-white/5 text-slate-900 dark:text-slate-50 text-xs font-semibold cursor-pointer transition-all duration-200" onClick={onStart}>
          Start Recommended Lab
        </button>
      </div>
    </div>
  );
};

export default RecommendationCard;
