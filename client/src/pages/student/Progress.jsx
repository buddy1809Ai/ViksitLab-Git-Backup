import React from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import ProgressCard from '../../components/student/ProgressCard';

const Progress = () => {
  const progressList = [
    { subject: 'Physics', completed: 3, total: 5, percentage: 60, recentScore: 85 },
    { subject: 'Chemistry', completed: 1, total: 3, percentage: 33, recentScore: 90 },
    { subject: 'Biology', completed: 2, total: 4, percentage: 50, recentScore: 75 }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="max-w-[1200px] w-[90%] mx-auto my-12 flex-1">
        <header className="mb-12 flex justify-between items-end flex-wrap gap-4">
          <div>
            <h2 className="text-3.5xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Academic Progress</h2>
            <p className="text-slate-500 dark:text-slate-400 text-[1.05rem] mt-2">Verify your performance metrics, session history, and completed labs.</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {progressList.map((prog, index) => (
            <ProgressCard 
              key={index}
              subject={prog.subject}
              completed={prog.completed}
              total={prog.total}
              percentage={prog.percentage}
              recentScore={prog.recentScore}
            />
          ))}
        </div>

        <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col gap-6">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50">Earned Accolades</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center gap-4 bg-slate-50/50 dark:bg-white/3 border border-slate-200 dark:border-white/5 p-4 rounded-xl">
              <span className="text-3xl">🎖️</span>
              <div className="flex flex-col">
                <h4 className="text-[0.95rem] font-semibold text-slate-900 dark:text-slate-50">Kinematics Pioneer</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Scored 100% on the Newton's Laws Lab Assessment.</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-slate-50/50 dark:bg-white/3 border border-slate-200 dark:border-white/5 p-4 rounded-xl">
              <span className="text-3xl">🧪</span>
              <div className="flex flex-col">
                <h4 className="text-[0.95rem] font-semibold text-slate-900 dark:text-slate-50">Safe Chemist</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Completed Acid-Base Titration without virtual accidents.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Progress;
