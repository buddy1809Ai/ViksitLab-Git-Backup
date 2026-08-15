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
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="max-w-[1200px] w-[90%] mx-auto my-12 flex-1">
        <header className="mb-12 flex justify-between items-end flex-wrap gap-4">
          <div>
            <h2 className="text-3.5xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Teacher Dashboard</h2>
            <p className="text-slate-500 dark:text-slate-400 text-[1.05rem] mt-2">Analyze classroom activity, grading reports, and 3D simulation access metrics.</p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1.5fr] gap-8 mb-12">
          <AnalyticsCard title="Subject Performance Avg" type="bar" data={classPerformanceData} />
          <AnalyticsCard title="Active Statistics" type="stat" data={summaryStats} />
        </div>

        <section className="mb-14">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-6">My Virtual Classrooms</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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

        <section className="mb-14 bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)]">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-6">Student Performance Registry</h3>
          <StudentTable students={students} onViewProgress={handleViewProgress} />
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default TeacherDashboard;
