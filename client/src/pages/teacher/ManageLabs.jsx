import React, { useState } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Button from '../../components/common/Button';

const ManageLabs = () => {
  const params = new URLSearchParams(window.location.search);
  const labTitle = params.get('lab') || "Newton's 2nd Law - Section A";

  const [minForce, setMinForce] = useState(0.5);
  const [maxForce, setMaxForce] = useState(10.0);
  const [allowedModels, setAllowedModels] = useState({
    physics: true,
    chemistry: false,
    biology: false
  });

  const handleSaveSettings = (e) => {
    e.preventDefault();
    alert(`Settings saved for "${labTitle}"! Force limits: ${minForce}N to ${maxForce}N.`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="max-w-[1200px] w-[90%] mx-auto my-12 flex-1">
        <header className="mb-12 flex justify-between items-center flex-wrap gap-4">
          <h2 className="text-3.5xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Manage Lab: {labTitle}</h2>
          <Button variant="secondary" onClick={() => window.location.href = '/teacher/dashboard'}>
            &larr; Return to Dashboard
          </Button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_2fr] gap-8 items-start">
          <form className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col gap-5" onSubmit={handleSaveSettings}>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-1">Simulation Constraints</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-2">Restrict variables and specify limits that students can configure during the live 3D session.</p>

            <div className="mb-5">
              <label className="block text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Min Force Parameter (N)</label>
              <input 
                type="number" 
                step="0.1" 
                className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950/60 border border-slate-200 dark:border-blue-500/15 rounded-lg text-slate-900 dark:text-slate-50 text-sm outline-none focus:border-blue-500 dark:focus:border-cyan-400 focus:ring-1 focus:ring-blue-500/20 dark:focus:ring-cyan-400/20"
                value={minForce} 
                onChange={(e) => setMinForce(parseFloat(e.target.value))} 
              />
            </div>

            <div className="mb-5">
              <label className="block text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Max Force Parameter (N)</label>
              <input 
                type="number" 
                step="0.1" 
                className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950/60 border border-slate-200 dark:border-blue-500/15 rounded-lg text-slate-900 dark:text-slate-50 text-sm outline-none focus:border-blue-500 dark:focus:border-cyan-400 focus:ring-1 focus:ring-blue-500/20 dark:focus:ring-cyan-400/20"
                value={maxForce} 
                onChange={(e) => setMaxForce(parseFloat(e.target.value))} 
              />
            </div>

            <div className="flex flex-col gap-3">
              <label className="block text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Apparatus Visibility</label>
              <div className="flex items-center gap-3">
                <input 
                  type="checkbox" 
                  id="physics" 
                  checked={allowedModels.physics} 
                  className="w-4 h-4 rounded border-slate-300 dark:border-cyan-500/15 bg-white dark:bg-slate-950 accent-primary-cyan cursor-pointer"
                  onChange={(e) => setAllowedModels({...allowedModels, physics: e.target.checked})} 
                />
                <label htmlFor="physics" className="text-sm text-slate-700 dark:text-slate-300 font-medium cursor-pointer">Newtonian Cart (Physics)</label>
              </div>
              <div className="flex items-center gap-3">
                <input 
                  type="checkbox" 
                  id="chemistry" 
                  checked={allowedModels.chemistry} 
                  className="w-4 h-4 rounded border-slate-300 dark:border-cyan-500/15 bg-white dark:bg-slate-950 accent-primary-cyan cursor-pointer"
                  onChange={(e) => setAllowedModels({...allowedModels, chemistry: e.target.checked})} 
                />
                <label htmlFor="chemistry" className="text-sm text-slate-700 dark:text-slate-300 font-medium cursor-pointer">Buret / Indicator (Chemistry)</label>
              </div>
            </div>

            <Button type="submit" variant="primary" className="mt-4">
              Save Simulation Profile
            </Button>
          </form>

          <div className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)] flex flex-col gap-5">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-1">Recent Submissions</h3>
            <ul className="flex flex-col gap-4 list-none">
              <li className="flex justify-between items-center bg-slate-50/50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.04] p-4 rounded-xl gap-4">
                <div className="flex flex-col gap-1">
                  <strong className="text-[0.95rem] font-semibold text-slate-900 dark:text-slate-50">Sumair Izhaan</strong>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Completed 10 mins ago &bull; Score: 92%</span>
                </div>
                <Button variant="secondary" className="px-4 py-1.5 text-xs">Review Report</Button>
              </li>
              <li className="flex justify-between items-center bg-slate-50/50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.04] p-4 rounded-xl gap-4">
                <div className="flex flex-col gap-1">
                  <strong className="text-[0.95rem] font-semibold text-slate-900 dark:text-slate-50">Alice Cooper</strong>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Completed 1 hour ago &bull; Score: 78%</span>
                </div>
                <Button variant="secondary" className="px-4 py-1.5 text-xs">Review Report</Button>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ManageLabs;
