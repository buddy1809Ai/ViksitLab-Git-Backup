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
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="w-[90%] max-w-[450px] mx-auto my-20">
        <SignupForm onSubmit={handleSignupSubmit} />
        <p className="text-center mt-6 text-slate-500 text-sm">
          Already registered? <a href="/login" className="text-primary-cyan font-semibold hover:underline">Sign In</a>
        </p>
      </div>
      <Footer />
    </div>
  );
};

export default Signup;
