import React, { useState, useEffect } from 'react';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Signup from '../pages/Signup';
import StudentDashboard from '../pages/student/StudentDashboard';
import Subjects from '../pages/student/Subjects';
import Experiments from '../pages/student/Experiments';
import ExperimentDetails from '../pages/student/ExperimentDetails';
import Simulation from '../pages/student/Simulation';
import Quiz from '../pages/student/Quiz';
import Result from '../pages/student/Result';
import Progress from '../pages/student/Progress';
import TeacherDashboard from '../pages/teacher/TeacherDashboard';
import ManageLabs from '../pages/teacher/ManageLabs';
import Playground from '../pages/student/Playground';

const AppRoutes = () => {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  if (currentPath === '/' || currentPath === '') {
    return <Home />;
  }
  if (currentPath === '/login') {
    return <Login />;
  }
  if (currentPath === '/signup') {
    return <Signup />;
  }
  if (currentPath === '/student/dashboard' || currentPath === '/dashboard') {
    return <StudentDashboard />;
  }
  if (currentPath === '/subjects') {
    return <Subjects />;
  }
  if (currentPath === '/student/experiments' || currentPath === '/experiments') {
    return <Experiments />;
  }
  if (currentPath.startsWith('/student/experiments/')) {
    return <ExperimentDetails />;
  }
  if (currentPath === '/student/simulation' || currentPath === '/simulation') {
    return <Simulation />;
  }
  if (currentPath === '/student/quiz' || currentPath === '/quiz') {
    return <Quiz />;
  }
  if (currentPath === '/student/result' || currentPath === '/result') {
    return <Result />;
  }
  if (currentPath === '/progress') {
    return <Progress />;
  }
  if (currentPath === '/teacher/dashboard') {
    return <TeacherDashboard />;
  }
  if (currentPath === '/teacher/manage-labs') {
    return <ManageLabs />;
  }

  // ── Playground & Direct Section Routes ──
  if (currentPath === '/playground' || currentPath === '/playground/chat' || currentPath === '/chat' || currentPath === '/ai-chat') {
    return <Playground tab="chat" />;
  }
  if (currentPath === '/playground/experiments') {
    return <Playground tab="experiments" />;
  }
  if (currentPath === '/playground/leaderboard' || currentPath === '/leaderboard') {
    return <Playground tab="leaderboard" />;
  }
  if (currentPath === '/playground/achievements' || currentPath === '/achievements') {
    return <Playground tab="achievements" />;
  }
  if (currentPath === '/playground/profile' || currentPath === '/profile') {
    return <Playground tab="profile" />;
  }

  return (
    <div className="error-page" style={{ padding: '6rem 2rem', textAlign: 'center' }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>404 - Chamber Missing</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        The virtual lab chamber you requested could not be located in our system.
      </p>
      <a href="/" className="btn btn-primary" style={{ textDecoration: 'none', display: 'inline-block' }}>
        Return to Safety
      </a>
    </div>
  );
};

export default AppRoutes;
