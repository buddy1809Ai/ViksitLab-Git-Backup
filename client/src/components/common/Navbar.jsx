import React from 'react';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="logo-text">Viksit<span className="highlight">Lab</span></span>
      </div>
      <ul className="navbar-links">
        <li><a href="/" className="nav-link">Home</a></li>
        <li><a href="/subjects" className="nav-link">Subjects</a></li>
        <li><a href="/progress" className="nav-link">My Progress</a></li>
        <li><a href="/login" className="btn btn-outline">Login</a></li>
      </ul>
    </nav>
  );
};

export default Navbar;
