import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-slate-50/50 dark:bg-slate-950/95 border-t border-slate-200/50 dark:border-white/[0.06] pt-16 px-[5%] pb-8 mt-auto transition-colors duration-300">
      {/* Grid */}
      <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-12 mb-12 max-md:grid-cols-2 max-md:gap-8 max-[480px]:grid-cols-1">
        {/* Brand Column */}
        <div>
          <span className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-1.5 mb-4">
            <span>🧪</span> Viksit<span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">Lab</span>
          </span>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6 max-w-xs">
            From Classroom to Virtual Lab — Transforming practical learning through AI &amp; immersive technology.
          </p>
          <div className="flex gap-3">
            {['𝕏', '⌘', 'in', '▶'].map((icon, i) => (
              <a
                key={i}
                href="#"
                className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 no-underline text-xs font-semibold transition-all duration-300 hover:bg-blue-500/10 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400"
              >
                {icon}
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-slate-900 dark:text-slate-50 text-[0.95rem] font-semibold mb-5">Quick Links</h4>
          <ul className="list-none flex flex-col gap-3">
            {[
              { label: 'Home', href: '/' },
              { label: 'Features', href: '#features' },
              { label: 'How It Works', href: '#how-it-works' },
              { label: 'Log In', href: '/login' },
              { label: 'Get Started', href: '/signup' },
            ].map((link) => (
              <li key={link.label}>
                <a href={link.href} className="text-slate-500 dark:text-slate-400 no-underline text-sm transition-colors duration-300 hover:text-blue-600 dark:hover:text-blue-400">{link.label}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Subjects */}
        <div>
          <h4 className="text-slate-900 dark:text-slate-50 text-[0.95rem] font-semibold mb-5">Subjects</h4>
          <ul className="list-none flex flex-col gap-3">
            {['Physics', 'Chemistry', 'Biology'].map((subj) => (
              <li key={subj}>
                <a href="/subjects" className="text-slate-500 dark:text-slate-400 no-underline text-sm transition-colors duration-300 hover:text-blue-600 dark:hover:text-blue-400">{subj}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h4 className="text-slate-900 dark:text-slate-50 text-[0.95rem] font-semibold mb-5">Legal</h4>
          <ul className="list-none flex flex-col gap-3">
            {[
              { label: 'Privacy Policy', href: '/privacy' },
              { label: 'Terms of Service', href: '/terms' },
              { label: 'Contact Support', href: '/contact' },
            ].map((link) => (
              <li key={link.label}>
                <a href={link.href} className="text-slate-500 dark:text-slate-400 no-underline text-sm transition-colors duration-300 hover:text-blue-600 dark:hover:text-blue-400">{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-slate-200/50 dark:border-white/[0.06] pt-6 flex justify-between items-center flex-wrap gap-4">
        <p className="text-slate-500 dark:text-slate-400 text-sm">&copy; {new Date().getFullYear()} ViksitLab. All rights reserved.</p>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Built with 💙 for Digital Education</p>
      </div>
    </footer>
  );
};

export default Footer;
