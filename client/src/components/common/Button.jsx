import React from 'react';

const Button = ({ children, onClick, type = 'button', className = '', variant = 'primary', disabled = false }) => {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;
