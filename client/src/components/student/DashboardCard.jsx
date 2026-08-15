import React from 'react';

const DashboardCard = ({ title, value, icon, description, trend }) => {
  return (
    <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)]">
      <div className="flex justify-between items-center mb-6">
        <span className="text-3xl">{icon}</span>
        {trend && (
          <span className={`text-[0.75rem] font-bold px-2.5 py-1 rounded-full ${
            trend.type === 'up' ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' : 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10'
          }`}>
            {trend.value}
          </span>
        )}
      </div>
      <div>
        <h3 className="text-4xl font-extrabold text-slate-900 dark:text-slate-50 mb-1">{value}</h3>
        <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">{title}</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
    </div>
  );
};

export default DashboardCard;
