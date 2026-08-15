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
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="max-w-[1200px] w-[90%] mx-auto my-12 flex-1">
        <header className="mb-12 flex justify-between items-end flex-wrap gap-4">
          <div>
            <h2 className="text-3.5xl font-bold tracking-tight text-slate-50">Scientific Subjects</h2>
            <p className="text-slate-400 text-[1.05rem] mt-2">Choose a discipline to explore available virtual laboratories.</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
