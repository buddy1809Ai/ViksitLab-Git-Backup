import React from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import ShaderDemo_ATC from '../components/ui/atc-shader';
import FloatingScience from '../components/common/FloatingScience';
import MaskedHeading from '../components/MaskedHeading';

const Home = () => {

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* ── Hero Section ── */}
      <main className="relative min-h-screen overflow-hidden">
        {/* ATC Shader Background — fills entire hero */}
        <div className="absolute inset-0 z-0">
          <ShaderDemo_ATC />
        </div>

        {/* Opacity and gradient overlay for readability and contrast */}
        <div className="absolute inset-0 z-[1] bg-gradient-to-b from-slate-950/80 via-slate-950/65 to-slate-950/85 dark:from-slate-950/85 dark:via-slate-950/70 dark:to-slate-950/90 backdrop-blur-[3px]" />

        {/* Floating decorations */}
        <FloatingScience />

        <div className="relative z-10 max-w-[1100px] mx-auto pt-24 pb-20 px-8 text-center flex flex-col items-center justify-center min-h-screen">
          {/* Tagline Pill */}
          <div className="inline-flex items-center gap-2 bg-white/30 dark:bg-white/[0.06] backdrop-blur-md border border-white/30 dark:border-white/[0.1] py-1.5 px-4 rounded-full text-[0.82rem] font-semibold text-blue-600 dark:text-primary-cyan mb-7 uppercase tracking-wider shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
            <span className="w-1.5 h-1.5 bg-blue-500 dark:bg-primary-cyan rounded-full shadow-[0_0_8px_rgba(37,99,235,0.6)] animate-pulse" />
            AI-Powered Virtual Labs
          </div>

          {/* Masked Animated Title — Blue & Cyan Theme */}
          <div className="w-full max-w-4xl mx-auto flex flex-col items-center mb-6">
            <MaskedHeading
              text="From Classroom to"
              tag="h1"
              mediaType="image"
              src="https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1600&auto=format&fit=crop&q=80"
              reveal="rise"
              duration={1.0}
              align="center"
              weight={800}
              textScale={0.065}
              brightness={1.6}
              saturation={1.9}
              className="w-full font-display drop-shadow-[0_4px_25px_rgba(59,130,246,0.3)]"
            />
            <MaskedHeading
              text="Virtual Lab"
              tag="div"
              mediaType="image"
              src="https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1600&auto=format&fit=crop&q=80"
              reveal="rise"
              duration={1.2}
              align="center"
              weight={900}
              textScale={0.092}
              brightness={1.7}
              saturation={2.0}
              className="w-full font-display drop-shadow-[0_0_40px_rgba(56,189,248,0.8)] -mt-2"
            />
          </div>

          {/* Subtitle */}
          <p className="text-slate-550 dark:text-slate-400 text-lg max-w-xl mx-auto mb-8 leading-relaxed max-md:text-base">
            Transforming practical learning through interactive 3D simulations, AI guidance, and immersive AR — making quality science labs accessible to every student.
          </p>

          {/* Badges */}
          <div className="flex justify-center flex-wrap gap-3 mb-10">
            {['Digital Education', 'AI Learning', 'Virtual Labs', 'Equal Access'].map((badge) => (
              <span key={badge} className="inline-flex items-center gap-1.5 bg-white/60 dark:bg-white/[0.06] backdrop-blur-md border border-slate-200/60 dark:border-white/[0.1] py-1.5 px-3.5 rounded-full text-[0.82rem] text-slate-700 dark:text-slate-300">
                <span className="text-blue-500 dark:text-primary-cyan text-[0.7rem]">✦</span> {badge}
              </span>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex justify-center gap-4 flex-wrap">
            <button
              onClick={() => window.location.href = '/signup'}
              className="inline-flex items-center gap-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[0.95rem] py-3.5 px-8 rounded-full border-none cursor-pointer transition-all duration-250 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgba(37,99,235,0.4)] shadow-[0_4px_15px_rgba(37,99,235,0.25)]"
            >
              Start Exploring
              <span className="inline-flex items-center justify-center w-6 h-6 bg-white/20 text-white rounded-full font-bold text-sm">→</span>
            </button>
            <button
              onClick={() => window.location.href = '#how-it-works'}
              className="inline-flex items-center bg-white/70 dark:bg-white/10 backdrop-blur-md text-slate-900 dark:text-slate-50 font-medium text-[0.95rem] py-3.5 px-8 rounded-full border border-slate-200/60 dark:border-white/15 cursor-pointer transition-all duration-250 hover:border-slate-400 dark:hover:border-white/40 hover:bg-white/90 dark:hover:bg-white/[0.15] hover:-translate-y-0.5"
            >
              How It Works
            </button>
          </div>
        </div>
      </main>

      {/* ── Stats Strip ── */}
      <section className="border-y border-slate-200 dark:border-white/[0.06] py-10 px-[5%] bg-slate-50/50 dark:bg-white/[0.01]">
        <div className="flex justify-center items-center gap-12 max-w-3xl mx-auto flex-wrap max-sm:gap-8">
          {[
            { number: '100+', label: 'Experiments' },
            { number: '10K+', label: 'Students' },
            { number: '3', label: 'Subjects' },
            { number: 'AI', label: 'Powered', accent: true },
          ].map((stat, i, arr) => (
            <React.Fragment key={stat.label}>
              <div className="text-center">
                <span className={`block font-display text-[2.5rem] font-extrabold tracking-tight max-sm:text-[2rem] ${stat.accent ? 'text-blue-600 dark:text-primary-cyan' : 'text-slate-900 dark:text-slate-50'}`}>
                  {stat.number}
                </span>
                <span className="block text-[0.85rem] text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wider">
                  {stat.label}
                </span>
              </div>
              {i < arr.length - 1 && (
                <div className="w-px h-10 bg-slate-200 dark:bg-white/10 max-sm:hidden" />
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="max-w-[1100px] mx-auto py-24 px-8" id="features">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="inline-block bg-blue-500/5 dark:bg-primary-cyan/5 border border-blue-500/15 dark:border-primary-cyan/15 text-blue-600 dark:text-primary-cyan text-[0.78rem] font-semibold py-1.5 px-4 rounded-full uppercase tracking-wider mb-5">
            Features
          </span>
          <h2 className="font-display text-[2.5rem] font-extrabold tracking-tight mb-4 text-slate-900 dark:text-slate-50">
            Why Choose ViksitLab?
          </h2>
          <p className="text-slate-550 dark:text-slate-400 text-[1.05rem] max-w-[550px] mx-auto leading-relaxed">
            Everything you need to replace expensive physical laboratories with powerful virtual alternatives.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1">
          {[
            { icon: '🔬', title: 'Interactive 3D Simulations', desc: 'Manipulate variables, trigger reactions, and inspect models in real-time with physics-accurate rendering.' },
            { icon: '🕶️', title: 'Augmented Reality', desc: 'Overlay virtual lab apparatus onto your physical desk using WebXR — learn by doing in your own space.' },
            { icon: '🤖', title: 'AI-Assisted Guidance', desc: 'Get instant answers, step-by-step hints, and personalized explanations tailored to your experiment progress.' },
            { icon: '📊', title: 'Progress Tracking', desc: 'Monitor your learning journey with detailed analytics, quiz scores, and AI-generated improvement recommendations.' },
          ].map((feature) => (
            <div
              key={feature.title}
              className="group bg-white/50 dark:bg-white/[0.04] backdrop-blur-lg border border-white/40 dark:border-white/[0.08] rounded-2xl py-9 px-8 transition-all duration-350 relative overflow-hidden hover:bg-white/70 dark:hover:bg-white/[0.07] hover:border-blue-500/20 dark:hover:border-cyan-400/20 hover:-translate-y-1 shadow-[0_4px_24px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.2)] hover:shadow-[0_12px_40px_rgba(59,130,246,0.08)] dark:hover:shadow-[0_12px_40px_rgba(59,130,246,0.15)]"
            >
              {/* Top glow line */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-0 transition-opacity duration-350 group-hover:opacity-100" />
              <div className="w-13 h-13 flex items-center justify-center bg-blue-500/[0.06] dark:bg-cyan-400/[0.06] rounded-xl mb-5">
                <span className="text-[1.6rem]">{feature.icon}</span>
              </div>
              <h3 className="font-display text-[1.2rem] font-bold mb-3 text-slate-900 dark:text-slate-50">{feature.title}</h3>
              <p className="text-slate-550 dark:text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="max-w-[1100px] mx-auto py-24 px-8" id="how-it-works">
        {/* Header */}
        <div className="text-center mb-14">
          <span className="inline-block bg-blue-500/5 dark:bg-primary-cyan/5 border border-blue-500/15 dark:border-primary-cyan/15 text-blue-600 dark:text-primary-cyan text-[0.78rem] font-semibold py-1.5 px-4 rounded-full uppercase tracking-wider mb-5">
            Process
          </span>
          <h2 className="font-display text-[2.5rem] font-extrabold tracking-tight mb-4 text-slate-900 dark:text-slate-50">
            How It Works
          </h2>
          <p className="text-slate-550 dark:text-slate-400 text-[1.05rem] max-w-[550px] mx-auto leading-relaxed">
            Three simple steps to transform your learning experience.
          </p>
        </div>

        {/* Steps */}
        <div className="flex items-stretch justify-center max-md:flex-col max-md:items-center max-md:gap-4">
          {[
            { num: '01', title: 'Choose Your Subject', desc: 'Pick from Physics, Chemistry, or Biology and browse available experiments.' },
            { num: '02', title: 'Run the Experiment', desc: 'Interact with 3D simulations, adjust parameters, and observe results in real-time.' },
            { num: '03', title: 'Track Your Progress', desc: 'Complete quizzes, earn scores, and get AI recommendations for your next experiment.' },
          ].map((step, i, arr) => (
            <React.Fragment key={step.num}>
              <div className="group flex-1 max-w-xs bg-white/50 dark:bg-white/[0.04] backdrop-blur-lg border border-white/40 dark:border-white/[0.08] rounded-2xl py-10 px-8 text-center transition-all duration-350 hover:bg-white/70 dark:hover:bg-white/[0.07] hover:border-blue-500/20 dark:hover:border-blue-400/20 hover:-translate-y-1 shadow-[0_4px_24px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.2)] hover:shadow-[0_12px_40px_rgba(59,130,246,0.08)] dark:hover:shadow-[0_12px_40px_rgba(59,130,246,0.15)] max-md:max-w-full max-md:w-full">
                <div className="font-display text-5xl font-extrabold text-blue-500 dark:text-primary-cyan opacity-30 mb-4 tracking-tight transition-opacity duration-300 group-hover:opacity-70">
                  {step.num}
                </div>
                <h3 className="font-display text-[1.15rem] font-bold mb-3 text-slate-900 dark:text-slate-50">{step.title}</h3>
                <p className="text-slate-550 dark:text-slate-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
              {i < arr.length - 1 && (
                <div className="w-[60px] flex items-center justify-center relative max-md:w-px max-md:h-10">
                  <div className="w-full h-px bg-gradient-to-r from-slate-200/5 via-[rgba(59,130,246,0.2)] to-slate-200/5 dark:from-white/5 dark:via-[rgba(59,130,246,0.2)] dark:to-white/5 max-md:w-px max-md:h-full" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-16 px-[5%]">
        <div className="max-w-[900px] mx-auto bg-gradient-to-br from-blue-500/5 to-cyan-500/3 border border-blue-500/10 dark:border-primary-cyan/10 rounded-3xl py-16 px-12 text-center">
          <h2 className="font-display text-[2.25rem] font-extrabold tracking-tight mb-4 text-slate-900 dark:text-slate-50">
            Ready to step into the Virtual Lab?
          </h2>
          <p className="text-slate-550 dark:text-slate-400 text-[1.05rem] max-w-md mx-auto mb-8 leading-relaxed">
            Join thousands of students who are already transforming their practical learning experience.
          </p>
          <div className="flex justify-center">
            <button
              onClick={() => window.location.href = '/signup'}
              className="inline-flex items-center gap-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[0.95rem] py-3 px-7 rounded-full border-none cursor-pointer transition-all duration-250 hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgba(37,99,235,0.3)]"
            >
              Create Free Account
              <span className="inline-flex items-center justify-center w-6 h-6 bg-white/20 text-white rounded-full font-bold text-sm">→</span>
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
