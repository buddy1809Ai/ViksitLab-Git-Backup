import React from 'react';

const Button = ({ children, onClick, type = 'button', className = '', variant = 'primary', disabled = false }) => {
  const baseStyle = "inline-flex items-center justify-center font-semibold text-[0.88rem] py-2.5 px-6 rounded-full cursor-pointer transition-all duration-200 select-none outline-none disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white hover:-translate-y-0.5 hover:shadow-[0_4px_15px_rgba(37,99,235,0.3)] border-none",
    secondary: "bg-transparent text-slate-800 dark:text-slate-50 border border-slate-300 dark:border-white/15 hover:border-slate-400 dark:hover:border-white/40 hover:bg-slate-50 dark:hover:bg-white/[0.04] hover:-translate-y-0.5",
    accent: "bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:-translate-y-0.5 hover:shadow-[0_4px_15px_rgba(37,99,235,0.3)] border-none",
  };

  return (
    <button
      type={type}
      className={`${baseStyle} ${variants[variant] || variants.primary} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;
