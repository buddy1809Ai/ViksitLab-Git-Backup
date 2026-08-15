import React from 'react';

const StudentTable = ({ students = [], onViewProgress }) => {
  return (
    <div className="w-full overflow-x-auto mt-2">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            <th className="p-4 text-[0.75rem] font-bold text-slate-500 uppercase tracking-wider border-b border-white/5">Student Name</th>
            <th className="p-4 text-[0.75rem] font-bold text-slate-500 uppercase tracking-wider border-b border-white/5">Email Address</th>
            <th className="p-4 text-[0.75rem] font-bold text-slate-500 uppercase tracking-wider border-b border-white/5">Completed Labs</th>
            <th className="p-4 text-[0.75rem] font-bold text-slate-500 uppercase tracking-wider border-b border-white/5">Avg. Score</th>
            <th className="p-4 text-[0.75rem] font-bold text-slate-500 uppercase tracking-wider border-b border-white/5">Last Active</th>
            <th className="p-4 text-[0.75rem] font-bold text-slate-500 uppercase tracking-wider border-b border-white/5">Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id} className="hover:bg-white/[0.01]">
              <td className="p-4 text-sm font-semibold text-slate-200 border-b border-white/5">{student.name}</td>
              <td className="p-4 text-sm text-slate-300 border-b border-white/5">{student.email}</td>
              <td className="p-4 text-sm text-slate-300 border-b border-white/5">{student.completedCount}</td>
              <td className="p-4 text-sm text-slate-300 border-b border-white/5">{student.averageScore}%</td>
              <td className="p-4 text-sm text-slate-300 border-b border-white/5">{student.lastActive}</td>
              <td className="p-4 text-sm border-b border-white/5">
                <button className="bg-transparent border-none text-cyan-400 font-semibold text-xs hover:text-cyan-300 cursor-pointer p-0" onClick={() => onViewProgress(student.id)}>
                  View Progress
                </button>
              </td>
            </tr>
          ))}
          {students.length === 0 && (
            <tr>
              <td colSpan="6" className="text-center text-slate-500 py-12">No student records found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default StudentTable;
