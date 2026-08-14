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
    <div className="progress-page-layout">
      <Navbar />
      <div className="progress-page-container">
        <header className="progress-header-section">
          <h2>Academic Progress</h2>
          <p>Verify your performance metrics, session history, and completed labs.</p>
        </header>

        <div className="progress-cards-grid">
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

        <div className="progress-achievements card">
          <h3>Earned Accolades</h3>
          <div className="badges-list">
            <div className="badge-item">
              <span className="badge-icon">🎖️</span>
              <div className="badge-info">
                <h4>Kinematics Pioneer</h4>
                <p>Scored 100% on the Newton's Laws Lab Assessment.</p>
              </div>
            </div>
            <div className="badge-item">
              <span className="badge-icon">🧪</span>
              <div className="badge-info">
                <h4>Safe Chemist</h4>
                <p>Completed Acid-Base Titration without virtual accidents.</p>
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
