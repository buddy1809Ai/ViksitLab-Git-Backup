import React from 'react';
import Button from '../common/Button';

const ResultCard = ({ score, totalQuestions, correctCount, timeSpent, onRetry, onBackToDashboard }) => {
  const isPassed = score >= 70;

  return (
    <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-8 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] text-center flex flex-col items-center gap-6">
      <div className={`text-sm font-bold uppercase tracking-wider px-4 py-1.5 rounded-full inline-block ${
        isPassed 
          ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20' 
          : 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20'
      }`}>
        {isPassed ? '🏆 Certification Earned' : '❌ Lab Retake Needed'}
      </div>
      <div className="w-36 h-36 rounded-full border-4 border-blue-500 dark:border-primary-cyan shadow-[0_0_25px_rgba(59,130,246,0.25)] flex flex-col justify-center items-center">
        <span className="text-4xl font-extrabold text-slate-900 dark:text-slate-50 font-display">{score}%</span>
        <span className="text-[0.75rem] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold mt-1">Final Score</span>
      </div>
      <p className="text-[1.05rem] text-slate-800 dark:text-slate-300">You correctly answered {correctCount} of {totalQuestions} questions.</p>
      
      <div className="w-full bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200 dark:border-white/5 rounded-lg px-6 py-4">
        <div className="flex justify-between py-2 text-sm border-b border-slate-200 dark:border-white/5 last:border-none">
          <span className="text-slate-500 dark:text-slate-400">Duration:</span>
          <span className="text-slate-800 dark:text-slate-200 font-semibold">{timeSpent}</span>
        </div>
        <div className="flex justify-between py-2 text-sm border-b border-slate-200 dark:border-white/5 last:border-none">
          <span className="text-slate-500 dark:text-slate-400">Status:</span>
          <span className="text-slate-800 dark:text-slate-200 font-semibold">{isPassed ? 'Passed' : 'Fail'}</span>
        </div>
      </div>

      <div className="flex gap-4 w-full mt-2">
        <Button variant="secondary" onClick={onRetry} className="flex-1">Retake Quiz</Button>
        <Button variant="primary" onClick={onBackToDashboard} className="flex-1">Return to Dashboard</Button>
      </div>
    </div>
  );
};

export default ResultCard;
