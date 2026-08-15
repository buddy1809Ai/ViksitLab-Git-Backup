import React, { useState } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { CheckCircle2, ArrowRight, Sparkles, HelpCircle, Layers } from 'lucide-react';

const Quiz = () => {
  const params = new URLSearchParams(window.location.search);
  const labId = params.get('id') || 'newton';

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // map of question index -> selected option index
  const [isTransitioning, setIsTransitioning] = useState(false);

  const questionsList = [
    {
      id: 0,
      question: "If the net force acting on a cart is doubled while its mass is kept constant, what happens to its acceleration?",
      options: [
        "It is halved.",
        "It remains the same.",
        "It is doubled.",
        "It is quadrupled."
      ],
      correctIdx: 2,
      category: "Newton's 2nd Law Concept"
    },
    {
      id: 1,
      question: "What is the acceleration of a 2.0 kg cart when subjected to a constant net force of 8.0 N?",
      options: [
        "0.25 m/s²",
        "4.0 m/s²",
        "16.0 m/s²",
        "10.0 m/s²"
      ],
      correctIdx: 1,
      category: "Quantitative Calculation (F = ma)"
    },
    {
      id: 2,
      question: "In the absence of friction, what force is required to keep a cart moving at a constant speed?",
      options: [
        "A force equal to its weight.",
        "Zero force.",
        "A force proportional to its velocity.",
        "A constant force greater than gravity."
      ],
      correctIdx: 1,
      category: "Newton's 1st Law Inertia"
    }
  ];

  const handleSelectAnswer = (qIdx, optIdx) => {
    setSelectedAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleNext = () => {
    if (selectedAnswers[currentIdx] === undefined) return;

    if (currentIdx + 1 < questionsList.length) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIdx(prev => prev + 1);
        setIsTransitioning(false);
      }, 250);
    } else {
      // Calculate final score
      let correct = 0;
      questionsList.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.correctIdx) {
          correct += 1;
        }
      });
      const finalScore = Math.round((correct / questionsList.length) * 100);
      window.location.href = `/student/result?score=${finalScore}&correct=${correct}&total=${questionsList.length}&id=${labId}`;
    }
  };

  const isLastQuestion = currentIdx + 1 === questionsList.length;
  const currentSelected = selectedAnswers[currentIdx];

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 selection:bg-blue-500 selection:text-white">
      <Navbar />

      {/* Main Container with generous top navbar clearance */}
      <main className="max-w-[1200px] w-[90%] mx-auto pt-28 pb-20 flex-1 flex flex-col items-center">
        
        {/* Header */}
        <header className="mb-10 text-center max-w-xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-400/20 text-cyan-300 mb-3 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
            <Sparkles size={13} />
            Assessment Chamber · 3D Depth Stack
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            Lab Assessment: Newton's Laws
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-2">
            Verify your theoretical hypotheses and simulation findings.
          </p>

          {/* Progress Indicators */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {questionsList.map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentIdx
                    ? 'w-10 bg-cyan-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]'
                    : idx < currentIdx
                    ? 'w-4 bg-blue-600'
                    : 'w-4 bg-white/10'
                }`}
              />
            ))}
          </div>
        </header>

        {/* ─── 3D Depth Card Carousel Stage ─── */}
        <div className="relative w-full max-w-[700px] min-h-[500px] flex items-center justify-center [perspective:1400px]">
          
          {questionsList.map((q, idx) => {
            const depthDiff = idx - currentIdx;
            
            // Only render current and upcoming cards within 2 levels of depth
            if (depthDiff < 0 || depthDiff > 2) return null;

            // Calculate 3D Depth Transform Styles
            const tz = -depthDiff * 80;
            const ty = depthDiff * 18;
            const rx = depthDiff * 4;
            const scale = 1 - depthDiff * 0.06;
            const opacity = depthDiff === 0 ? 1 : (depthDiff === 1 ? 0.5 : 0.2);
            const zIndex = 30 - depthDiff * 10;
            const pointerEvents = depthDiff === 0 ? 'auto' : 'none';

            return (
              <div
                key={q.id}
                style={{
                  transform: `translate3d(0, ${ty}px, ${tz}px) rotateX(${rx}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                  pointerEvents,
                  transition: 'all 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
                className={`absolute inset-x-0 bg-[#0c101d]/90 backdrop-blur-3xl border border-white/[0.12] rounded-[32px] p-8 md:p-10 shadow-[0_25px_60px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.15)] flex flex-col justify-between select-none ${
                  isTransitioning && depthDiff === 0 ? 'opacity-0 scale-95' : ''
                }`}
              >
                {/* Card Top Pill */}
                <div className="flex justify-between items-center mb-6">
                  <span className="text-[0.72rem] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-300">
                    Question {idx + 1} of {questionsList.length}
                  </span>
                  <span className="text-xs font-semibold text-cyan-400 font-mono">
                    {q.category}
                  </span>
                </div>

                {/* Question Text */}
                <h3 className="text-lg md:text-xl font-bold text-white leading-relaxed mb-8 drop-shadow-sm">
                  {q.question}
                </h3>

                {/* Options List */}
                <div className="flex flex-col gap-3 mb-8">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = selectedAnswers[idx] === oIdx;
                    return (
                      <div
                        key={oIdx}
                        onClick={() => handleSelectAnswer(idx, oIdx)}
                        className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600/20 border-cyan-400/60 shadow-[0_0_20px_rgba(56,189,248,0.25),inset_0_1px_0_rgba(255,255,255,0.2)]'
                            : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.12]'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-xl font-display font-bold text-xs flex items-center justify-center shrink-0 transition-all ${
                            isSelected
                              ? 'bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.8)]'
                              : 'bg-white/[0.06] text-slate-400 border border-white/[0.08]'
                          }`}
                        >
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span className={`text-sm ${isSelected ? 'text-white font-semibold' : 'text-slate-300'}`}>
                          {opt}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Card Action Footer */}
                <div className="pt-5 border-t border-white/[0.08] flex justify-between items-center">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <HelpCircle size={14} className="text-slate-400" />
                    <span>Select an option to proceed</span>
                  </div>

                  <button
                    onClick={handleNext}
                    disabled={currentSelected === undefined}
                    className={`inline-flex items-center gap-2 py-3 px-6 rounded-full text-xs md:text-sm font-semibold transition-all duration-200 cursor-pointer border-none shadow-md ${
                      currentSelected !== undefined
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-[0_4px_20px_rgba(37,99,235,0.4)] hover:-translate-y-0.5'
                        : 'bg-white/[0.05] text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {isLastQuestion ? 'Submit Lab Report' : 'Next Step'}
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Quiz;
