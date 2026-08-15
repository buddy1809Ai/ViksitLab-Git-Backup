import React, { useState } from 'react';
import Button from '../common/Button';

const SignupForm = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit({ name, email, password, role });
  };

  return (
    <form className="bg-white/80 dark:bg-slate-900/65 border border-slate-200 dark:border-blue-500/15 backdrop-blur-xl rounded-[20px] p-10 shadow-[0_8px_32px_0_rgba(59,130,246,0.04)] dark:shadow-[0_8px_32px_0_rgba(59,130,246,0.08)]" onSubmit={handleSubmit}>
      <h2 className="text-2xl font-bold mb-2 text-slate-900 dark:text-slate-50">Create Account</h2>
      <p className="text-slate-500 dark:text-slate-400 text-[0.95rem] mb-10">Join the ViksitLab learning experience</p>

      <div className="mb-7">
        <label htmlFor="name" className="block text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Full Name</label>
        <input 
          type="text" 
          id="name" 
          className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950/60 border border-slate-200 dark:border-blue-500/15 rounded-lg text-slate-900 dark:text-slate-50 text-sm outline-none transition-all duration-200 focus:border-blue-500 dark:focus:border-cyan-400 focus:ring-1 focus:ring-blue-500/20 dark:focus:ring-cyan-400/20"
          placeholder="Sumair Izhaan" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          required 
        />
      </div>
      
      <div className="mb-7">
        <label htmlFor="email" className="block text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Email Address</label>
        <input 
          type="email" 
          id="email" 
          className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950/60 border border-slate-200 dark:border-blue-500/15 rounded-lg text-slate-900 dark:text-slate-50 text-sm outline-none transition-all duration-200 focus:border-blue-500 dark:focus:border-cyan-400 focus:ring-1 focus:ring-blue-500/20 dark:focus:ring-cyan-400/20"
          placeholder="student@viksitlab.edu" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required 
        />
      </div>
      
      <div className="mb-7">
        <label htmlFor="password" className="block text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Password</label>
        <input 
          type="password" 
          id="password" 
          className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950/60 border border-slate-200 dark:border-blue-500/15 rounded-lg text-slate-900 dark:text-slate-50 text-sm outline-none transition-all duration-200 focus:border-blue-500 dark:focus:border-cyan-400 focus:ring-1 focus:ring-blue-500/20 dark:focus:ring-cyan-400/20"
          placeholder="••••••••" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required 
        />
      </div>

      <div className="mb-7">
        <label htmlFor="role" className="block text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Select Role</label>
        <select 
          id="role" 
          className="w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-950/60 border border-slate-200 dark:border-blue-500/15 rounded-lg text-slate-500 dark:text-slate-400 text-sm outline-none transition-all duration-200 focus:border-blue-500 dark:focus:border-cyan-400 focus:ring-1 focus:ring-blue-500/20 dark:focus:ring-cyan-400/20"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>
      </div>

      <Button type="submit" variant="primary" className="w-full">
        Create Account
      </Button>
    </form>
  );
};

export default SignupForm;
