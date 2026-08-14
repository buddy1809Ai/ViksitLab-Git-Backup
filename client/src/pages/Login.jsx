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
    <div className="auth-page-layout">
      <Navbar />
      <div className="auth-wrapper">
        <LoginForm onSubmit={handleLoginSubmit} />
        <p className="auth-redirect">
          New to ViksitLab? <a href="/signup">Create an account</a>
        </p>
      </div>
      <Footer />
    </div>
  );
};

export default Login;
