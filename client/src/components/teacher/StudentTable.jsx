import React from 'react';

const StudentTable = ({ students = [], onViewProgress }) => {
  return (
    <div className="table-container">
      <table className="student-table">
        <thead>
          <tr>
            <th>Student Name</th>
            <th>Email Address</th>
            <th>Completed Labs</th>
            <th>Avg. Score</th>
            <th>Last Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td className="font-semibold">{student.name}</td>
              <td>{student.email}</td>
              <td>{student.completedCount}</td>
              <td>{student.averageScore}%</td>
              <td>{student.lastActive}</td>
              <td>
                <button className="btn btn-text btn-sm" onClick={() => onViewProgress(student.id)}>
                  View Progress
                </button>
              </td>
            </tr>
          ))}
          {students.length === 0 && (
            <tr>
              <td colSpan="6" className="table-empty">No student records found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default StudentTable;
