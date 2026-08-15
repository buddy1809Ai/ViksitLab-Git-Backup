import React from 'react';
import Button from '../common/Button';

const QuizCard = ({ question, options = [], selectedAnswer, onSelectAnswer, onNext, isLastQuestion }) => {
  return (
    <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-8 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col">
      <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-6 leading-snug">{question}</h3>
      <div className="flex flex-col gap-4 mb-6">
        {options.map((option, idx) => {
          const isSelected = selectedAnswer === idx;
          return (
            <div 
              key={idx} 
              className={`flex items-center gap-4 border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                isSelected 
                  ? 'bg-blue-500/10 dark:bg-cyan-500/10 border-blue-500 dark:border-primary-cyan shadow-[0_0_10px_rgba(59,130,246,0.15)]' 
                  : 'bg-transparent dark:bg-white/3 border-slate-200 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-cyan-500/5 hover:border-blue-300 dark:hover:border-cyan-500/20'
              }`}
              onClick={() => onSelectAnswer(idx)}
            >
              <span className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold font-display text-sm ${
                isSelected 
                  ? 'bg-blue-500 dark:bg-primary-cyan text-white dark:text-[#070913] border-blue-500 dark:border-primary-cyan' 
                  : 'border-slate-300 dark:border-white/15 text-slate-500 dark:text-slate-300'
              }`}>
                {String.fromCharCode(65 + idx)}
              </span>
              <span className="text-sm text-slate-800 dark:text-slate-200">{option}</span>
            </div>
          );
        })}
      </div>
      <div className="border-t border-slate-200 dark:border-white/5 pt-6 flex justify-end">
        <Button 
          variant="primary" 
          onClick={onNext} 
          disabled={selectedAnswer === null}
        >
          {isLastQuestion ? 'Submit Lab Report' : 'Next Step'}
        </Button>
      </div>
    </div>
  );
};

export default QuizCard;
