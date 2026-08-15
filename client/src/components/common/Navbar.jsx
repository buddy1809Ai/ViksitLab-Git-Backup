import React, { useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-4">
      <nav className="flex justify-between items-center w-full max-w-5xl px-5 py-2.5 rounded-full bg-gradient-to-r from-slate-100/80 via-slate-200/60 to-slate-100/50 dark:from-slate-900/80 dark:via-slate-800/50 dark:to-slate-900/40 backdrop-blur-2xl border border-white/30 dark:border-white/[0.08] shadow-[0_4px_30px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.1)] dark:shadow-[0_4px_30px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.03)] transition-all duration-300">
        {/* Brand */}
        <a href="/" className="no-underline flex items-center gap-2">
          <span className="font-display text-[1.35rem] font-bold tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-1.5">
            <span className="text-lg">🧪</span>
            Viksit<span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">Lab</span>
          </span>
        </a>

        {/* Mobile toggle */}
        <button
          className="md:hidden bg-transparent border-none cursor-pointer p-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span className={`block w-5 h-0.5 bg-slate-900 dark:bg-slate-50 relative transition-all duration-300
            before:content-[''] before:absolute before:left-0 before:w-5 before:h-0.5 before:bg-slate-900 dark:before:bg-slate-50 before:transition-all before:duration-300
            after:content-[''] after:absolute after:left-0 after:w-5 after:h-0.5 after:bg-slate-900 dark:after:bg-slate-50 after:transition-all after:duration-300
            ${menuOpen
              ? 'bg-transparent before:top-0 before:rotate-45 after:top-0 after:-rotate-45'
              : 'before:-top-[6px] after:top-[6px]'
            }`}
          />
        </button>

        {/* Desktop Menu */}
        <div className={`flex items-center gap-2
          max-md:fixed max-md:top-[72px] max-md:left-4 max-md:right-4 max-md:bg-slate-100/90 dark:max-md:bg-slate-900/90 max-md:backdrop-blur-2xl max-md:flex-col max-md:p-6 max-md:gap-5 max-md:rounded-2xl max-md:border max-md:border-white/20 dark:max-md:border-white/[0.08] max-md:transition-all max-md:duration-350 max-md:shadow-[0_12px_40px_rgba(0,0,0,0.15)] dark:max-md:shadow-[0_12px_40px_rgba(0,0,0,0.5)]
          ${menuOpen ? 'max-md:opacity-100 max-md:translate-y-0' : 'max-md:opacity-0 max-md:-translate-y-4 max-md:pointer-events-none'}`}
        >
          <ul className="flex items-center gap-1 list-none max-md:flex-col max-md:gap-1 max-md:w-full">
            <li>
              <a href="/" className="text-slate-800 dark:text-slate-200 no-underline font-medium text-[0.85rem] px-4 py-2 rounded-full transition-all duration-200 hover:bg-white/50 dark:hover:bg-white/[0.06] block">
                Home
              </a>
            </li>
            <li>
              <a href="#features" className="text-slate-500 dark:text-slate-400 no-underline font-medium text-[0.85rem] px-4 py-2 rounded-full transition-all duration-200 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-white/[0.06] block">
                Features
              </a>
            </li>
            <li>
              <a href="#how-it-works" className="text-slate-500 dark:text-slate-400 no-underline font-medium text-[0.85rem] px-4 py-2 rounded-full transition-all duration-200 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-white/[0.06] block">
                How It Works
              </a>
            </li>
            <li>
              <a href="/subjects" className="text-slate-500 dark:text-slate-400 no-underline font-medium text-[0.85rem] px-4 py-2 rounded-full transition-all duration-200 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-white/[0.06] block">
                Subjects
              </a>
            </li>
          </ul>

          <div className="flex items-center gap-2 max-md:flex-col max-md:w-full max-md:gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full cursor-pointer transition-all duration-200 hover:bg-white/50 dark:hover:bg-white/[0.06] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50 border-none bg-transparent"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={16} className="text-yellow-400" /> : <Moon size={16} className="text-slate-600" />}
            </button>
            
            <a href="/playground" className="font-semibold text-[0.82rem] py-1.5 px-5 rounded-full cursor-pointer no-underline transition-all duration-200 bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:shadow-[0_4px_15px_rgba(59,130,246,0.3)] hover:-translate-y-0.5 max-md:w-full max-md:text-center max-md:py-2.5">
              Playground
            </a>
            <a href="/login" className="font-medium text-[0.82rem] py-1.5 px-4 rounded-full cursor-pointer no-underline transition-all duration-200 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50 hover:bg-white/50 dark:hover:bg-white/[0.06] max-md:w-full max-md:text-center max-md:py-2.5">
              Log In
            </a>
            <a href="/signup" className="font-semibold text-[0.82rem] py-1.5 px-5 rounded-full cursor-pointer no-underline transition-all duration-200 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 border border-slate-900 dark:border-white max-md:w-full max-md:text-center max-md:py-2.5">
              Sign up
            </a>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
