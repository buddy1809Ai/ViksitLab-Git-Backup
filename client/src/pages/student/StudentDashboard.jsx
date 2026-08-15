import React from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import DashboardCard from '../../components/student/DashboardCard';
import RecommendationCard from '../../components/student/RecommendationCard';

const StudentDashboard = () => {
  const stats = [
    { title: 'Labs Completed', value: '12', icon: '🧪', description: 'Across all subjects', trend: { type: 'up', value: '+2 this week' } },
    { title: 'Average Score', value: '88%', icon: '📈', description: 'Across 10 quizzes', trend: { type: 'up', value: '+3% increase' } },
    { title: 'Simulation Time', value: '4.8 hrs', icon: '⏱️', description: 'Time spent in 3D sandbox', trend: { type: 'stable', value: 'Steady pace' } },
  ];

  const handleRecommendationStart = () => {
    window.location.href = '/student/experiments/newton';
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="max-w-[1200px] w-[90%] mx-auto my-12 flex-1">
        <header className="mb-12 flex justify-between items-end flex-wrap gap-4">
          <div>
            <h2 className="text-3.5xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Student Workspace</h2>
            <p className="text-slate-500 dark:text-slate-400 text-[1.05rem] mt-2">Track your experiments, virtual lab status, and recommended courses.</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {stats.map((stat, index) => (
            <DashboardCard 
              key={index}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              description={stat.description}
              trend={stat.trend}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-8 items-start">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-6">Primary Recommendation</h3>
            <RecommendationCard 
              title="Newton's Second Law"
              type="Physics Lab"
              reason="Based on your curriculum outline and quiz completion status."
              difficulty="Medium"
              onStart={handleRecommendationStart}
            />
          </div>
          <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)]">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-6">Recent Milestones</h3>
            <ul className="flex flex-col gap-6 list-none">
              <li className="flex gap-4 items-center">
                <span className="text-2xl w-11 h-11 rounded-full bg-slate-100 dark:bg-white/3 border border-slate-200 dark:border-white/5 flex items-center justify-center">✅</span>
                <div className="flex flex-col">
                  <strong className="text-[0.95rem] font-semibold text-slate-900 dark:text-slate-50">Acid-Base Titration</strong>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">Completed quiz with 90% score &bull; 1 day ago</span>
                </div>
              </li>
              <li className="flex gap-4 items-center">
                <span className="text-2xl w-11 h-11 rounded-full bg-slate-100 dark:bg-white/3 border border-slate-200 dark:border-white/5 flex items-center justify-center">🧪</span>
                <div className="flex flex-col">
                  <strong className="text-[0.95rem] font-semibold text-slate-900 dark:text-slate-50">Plant Cell Anatomy</strong>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">Analyzed 3D chloroplast model &bull; 3 days ago</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default StudentDashboard;
