import React, { useState } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import ExperimentCard from '../../components/student/ExperimentCard';

const Experiments = () => {
  const params = new URLSearchParams(window.location.search);
  const initialSubject = params.get('subject') || 'all';

  const [selectedSubject, setSelectedSubject] = useState(initialSubject);
  const [searchQuery, setSearchQuery] = useState('');

  const experimentsList = [
    { id: 'newton', title: "Newton's Second Law", subject: 'Physics', difficulty: 'Medium', status: 'Not Started', duration: '20 mins' },
    { id: 'titration', title: "Acid-Base Titration", subject: 'Chemistry', difficulty: 'Hard', status: 'Completed', duration: '30 mins' },
    { id: 'mitosis', title: "Cell Mitosis 3D", subject: 'Biology', difficulty: 'Easy', status: 'In Progress', duration: '15 mins' },
    { id: 'ohm', title: "Ohm's Law Circuit", subject: 'Physics', difficulty: 'Easy', status: 'Not Started', duration: '15 mins' },
    { id: 'photosynthesis', title: "Photosynthesis Rate", subject: 'Biology', difficulty: 'Medium', status: 'Completed', duration: '25 mins' }
  ];

  const filteredExperiments = experimentsList.filter(exp => {
    const matchesSubject = selectedSubject === 'all' || exp.subject.toLowerCase() === selectedSubject.toLowerCase();
    const matchesSearch = exp.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  const handleExperimentClick = (id) => {
    window.location.href = `/student/experiments/${id}`;
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="max-w-[1200px] w-[90%] mx-auto my-12 flex-1">
        <header className="mb-12 flex justify-between items-end flex-wrap gap-4">
          <div>
            <h2 className="text-3.5xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Virtual Labs Sandbox</h2>
            <div className="flex gap-4 flex-wrap w-full mt-6">
              <input 
                type="text" 
                placeholder="Search by experiment name..." 
                className="flex-[2] min-w-[250px] px-4 py-3 bg-slate-50/50 dark:bg-slate-950/60 border border-slate-200 dark:border-blue-500/15 rounded-lg text-slate-900 dark:text-slate-50 text-sm outline-none focus:border-blue-500 dark:focus:border-cyan-400 focus:ring-1 focus:ring-blue-500/20 dark:focus:ring-cyan-400/20" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select 
                className="flex-[1] min-w-[150px] px-4 py-3 bg-slate-50/50 dark:bg-slate-950/60 border border-slate-200 dark:border-blue-500/15 rounded-lg text-slate-500 dark:text-slate-400 text-sm outline-none focus:border-blue-500 dark:focus:border-cyan-400 focus:ring-1 focus:ring-blue-500/20 dark:focus:ring-cyan-400/20"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
              >
                <option value="all">All Subjects</option>
                <option value="physics">Physics</option>
                <option value="chemistry">Chemistry</option>
                <option value="biology">Biology</option>
              </select>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filteredExperiments.map((exp) => (
            <ExperimentCard 
              key={exp.id}
              title={exp.title}
              subject={exp.subject}
              difficulty={exp.difficulty}
              status={exp.status}
              duration={exp.duration}
              onClick={() => handleExperimentClick(exp.id)}
            />
          ))}
          {filteredExperiments.length === 0 && (
            <div className="col-span-full text-center p-12 bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] text-slate-500 dark:text-slate-400">
              <p>No interactive labs match your filters.</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Experiments;
