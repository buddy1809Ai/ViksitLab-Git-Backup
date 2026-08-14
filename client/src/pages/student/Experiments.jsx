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
    <div className="experiments-layout">
      <Navbar />
      <div className="experiments-container">
        <header className="experiments-header">
          <h2>Virtual Labs Sandbox</h2>
          <div className="filters-row">
            <input 
              type="text" 
              placeholder="Search by experiment name..." 
              className="form-control search-input" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select 
              className="form-control filter-select"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option value="all">All Subjects</option>
              <option value="physics">Physics</option>
              <option value="chemistry">Chemistry</option>
              <option value="biology">Biology</option>
            </select>
          </div>
        </header>

        <div className="experiments-grid">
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
            <div className="no-results card">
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
