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
    <div className="dashboard-layout">
      <Navbar />
      <div className="dashboard-container">
        <header className="dashboard-header-section">
          <h2>Student Workspace</h2>
          <p>Track your experiments, virtual lab status, and recommended courses.</p>
        </header>

        <div className="stats-grid">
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

        <div className="dashboard-content-split">
          <div className="recommendations-section">
            <h3>Primary Recommendation</h3>
            <RecommendationCard 
              title="Newton's Second Law"
              type="Physics Lab"
              reason="Based on your curriculum outline and quiz completion status."
              difficulty="Medium"
              onStart={handleRecommendationStart}
            />
          </div>
          <div className="recent-activity-section card">
            <h3>Recent Milestones</h3>
            <ul className="activity-list">
              <li>
                <span className="activity-icon">✅</span>
                <div className="activity-info">
                  <strong>Acid-Base Titration</strong>
                  <span>Completed quiz with 90% score &bull; 1 day ago</span>
                </div>
              </li>
              <li>
                <span className="activity-icon">🧪</span>
                <div className="activity-info">
                  <strong>Plant Cell Anatomy</strong>
                  <span>Analyzed 3D chloroplast model &bull; 3 days ago</span>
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
