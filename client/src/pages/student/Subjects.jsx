import React from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import SubjectCard from '../../components/student/SubjectCard';

const Subjects = () => {
  const subjectsList = [
    { name: 'Physics', description: 'Explore forces, gravity, mechanics, and wave motion in 3D.', experimentCount: 5, icon: '⚛️' },
    { name: 'Chemistry', description: 'Simulate titrations, inspect atomic structures, and study chemical reactions.', experimentCount: 3, icon: '🧪' },
    { name: 'Biology', description: 'Inspect human organs, study genetics, and delve into plant molecular anatomy.', experimentCount: 4, icon: '🧬' }
  ];

  const handleSubjectClick = (subjectName) => {
    window.location.href = `/student/experiments?subject=${subjectName.toLowerCase()}`;
  };

  return (
    <div className="subjects-layout">
      <Navbar />
      <div className="subjects-container">
        <header className="subjects-header">
          <h2>Scientific Subjects</h2>
          <p>Choose a discipline to explore available virtual laboratories.</p>
        </header>

        <div className="subjects-grid">
          {subjectsList.map((subject, idx) => (
            <SubjectCard 
              key={idx}
              name={subject.name}
              description={subject.description}
              experimentCount={subject.experimentCount}
              icon={subject.icon}
              onClick={() => handleSubjectClick(subject.name)}
            />
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Subjects;
