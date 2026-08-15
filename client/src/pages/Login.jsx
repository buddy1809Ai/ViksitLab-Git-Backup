import React from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import LoginForm from '../components/auth/LoginForm';

const Login = () => {
  const handleLoginSubmit = (data) => {
    console.log('Login submitted:', data);
    // Simulate redirection based on student role
    window.location.href = '/student/dashboard';
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="w-[90%] max-w-[450px] mx-auto my-20">
        <LoginForm onSubmit={handleLoginSubmit} />
        <p className="text-center mt-6 text-slate-500 text-sm">
          New to ViksitLab? <a href="/signup" className="text-primary-cyan font-semibold hover:underline">Create an account</a>
        </p>
      </div>
      <Footer />
    </div>
  );
};

export default Login;
