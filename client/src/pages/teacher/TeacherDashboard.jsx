import React from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import LabCard from '../../components/teacher/LabCard';
import StudentTable from '../../components/teacher/StudentTable';
import AnalyticsCard from '../../components/teacher/AnalyticsCard';

const TeacherDashboard = () => {
  const labs = [
    { title: "Newton's 2nd Law - Section A", activeStudents: 14, submissions: 12, avgScore: 84 },
    { title: "Acid-Base Titration - Section B", activeStudents: 8, submissions: 22, avgScore: 78 },
    { title: "Cell Division Lab - Section A", activeStudents: 0, submissions: 28, avgScore: 91 }
  ];

  const students = [
    { id: 1, name: "Sumair Izhaan", email: "sumair@student.edu", completedCount: 5, averageScore: 92, lastActive: "10 mins ago" },
    { id: 2, name: "Alice Cooper", email: "alice@student.edu", completedCount: 3, averageScore: 78, lastActive: "2 hours ago" },
    { id: 3, name: "Bob Harris", email: "bob@student.edu", completedCount: 4, averageScore: 86, lastActive: "Yesterday" }
  ];

  const classPerformanceData = [
    { label: "Physics", value: 85 },
    { label: "Chemistry", value: 76 },
    { label: "Biology", value: 89 }
  ];

  const summaryStats = [
    { label: "Enrolled Students", value: "32" },
    { label: "Active Today", value: "22" },
    { label: "Reports to Grade", value: "5" }
  ];

  const handleManageLab = (title) => {
    window.location.href = `/teacher/manage-labs?lab=${encodeURIComponent(title)}`;
  };

  const handleViewProgress = (studentId) => {
    alert(`Viewing learning history for student ID: ${studentId}`);
  };

  return (
    <div className="teacher-dashboard-layout">
      <Navbar />
      <div className="teacher-dashboard-container">
        <header className="teacher-dashboard-header">
          <h2>Teacher Dashboard</h2>
          <p>Analyze classroom activity, grading reports, and 3D simulation access metrics.</p>
        </header>

        <div className="analytics-grid">
          <AnalyticsCard title="Subject Performance Avg" type="bar" data={classPerformanceData} />
          <AnalyticsCard title="Active Statistics" type="stat" data={summaryStats} />
        </div>

        <section className="teacher-section">
          <h3>My Virtual Classrooms</h3>
          <div className="labs-grid">
            {labs.map((lab, idx) => (
              <LabCard 
                key={idx}
                title={lab.title}
                activeStudents={lab.activeStudents}
                submissions={lab.submissions}
                avgScore={lab.avgScore}
                onManage={() => handleManageLab(lab.title)}
              />
            ))}
          </div>
        </section>

        <section className="teacher-section card">
          <h3>Student Performance Registry</h3>
          <StudentTable students={students} onViewProgress={handleViewProgress} />
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default TeacherDashboard;
