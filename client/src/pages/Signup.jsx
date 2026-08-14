import React from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import SignupForm from '../components/auth/SignupForm';

const Signup = () => {
  const handleSignupSubmit = (data) => {
    console.log('Signup submitted:', data);
    if (data.role === 'teacher') {
      window.location.href = '/teacher/dashboard';
    } else {
      window.location.href = '/student/dashboard';
    }
  };

  return (
    <div className="auth-page-layout">
      <Navbar />
      <div className="auth-wrapper">
        <SignupForm onSubmit={handleSignupSubmit} />
        <p className="auth-redirect">
          Already registered? <a href="/login">Sign In</a>
        </p>
      </div>
      <Footer />
    </div>
  );
};

export default Signup;
