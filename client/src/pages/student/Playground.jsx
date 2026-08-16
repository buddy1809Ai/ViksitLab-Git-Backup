import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import SideRays from '../../components/SideRays';
import { Starfield } from '../../components/ui/starfield';
import Card from '../../components/ui/course-design-cards';
import BentoGrid01 from '../../components/ui/bento-grid-01';
import {
  FlaskConical, MessageCircle, Trophy, Medal, User, Settings,
  Search, Send, ChevronRight, Beaker, Atom, Microscope, Flame,
  Star, Zap, Target, BookOpen, Clock, TrendingUp, Sun, Moon,
  Home, Plus, BarChart3, Award, Sparkles, Crown, Shield, ExternalLink,
  ChevronUp, CheckCircle, Calendar, Edit3
} from 'lucide-react';

// Mock data for Course Design Cards
const recentExperiments = [
  {
    id: 'newton',
    colorClass: 'blue',
    date: '2 hours ago',
    name: "Newton's Second Law",
    title: "Newton's Second Law",
    subject: 'Physics',
    description: 'Force, Mass and Acceleration Simulation',
    score: 92,
    progressPercent: '92%',
    progressValue: '92%',
    status: 'completed',
    countdownText: 'Score: 92%',
    imgSrc1: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
    imgSrc2: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=60',
  },
  {
    id: 'titration',
    colorClass: 'green',
    date: '1 day ago',
    name: 'Acid-Base Titration',
    title: 'Acid-Base Titration',
    subject: 'Chemistry',
    description: 'Equivalence Point & pH Titration Curve',
    score: 87,
    progressPercent: '87%',
    progressValue: '87%',
    status: 'completed',
    countdownText: 'Score: 87%',
    imgSrc1: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60',
    imgSrc2: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=60',
  },
  {
    id: 'mitosis',
    colorClass: 'orange',
    date: '3 days ago',
    name: 'Cell Division - Mitosis',
    title: 'Cell Division - Mitosis',
    subject: 'Biology',
    description: '3D Chromosome Separation Stages',
    score: null,
    progressPercent: '45%',
    progressValue: '45%',
    status: 'in-progress',
    countdownText: 'In Progress',
    imgSrc1: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=60',
  },
  {
    id: 'ohm',
    colorClass: 'blue',
    date: '5 days ago',
    name: "Ohm's Law Circuit",
    title: "Ohm's Law Circuit",
    subject: 'Physics',
    description: 'Voltage vs Current Resistance Grid',
    score: 95,
    progressPercent: '95%',
    progressValue: '95%',
    status: 'completed',
    countdownText: 'Score: 95%',
    imgSrc1: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=60',
    imgSrc2: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100&auto=format&fit=crop&q=60',
  },
];

const availableExperiments = [
  {
    id: 'photosynthesis',
    colorClass: 'green',
    date: 'Biology Lab',
    name: 'Photosynthesis Rate',
    title: 'Photosynthesis Rate',
    subject: 'Biology',
    description: 'Light Intensity & CO2 Oxygen Output',
    difficulty: 'Intermediate',
    progressPercent: '0%',
    progressValue: '0%',
    countdownText: '⏱️ 20 mins',
    imgSrc1: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
  },
  {
    id: 'titration',
    colorClass: 'red',
    date: 'Chemistry Lab',
    name: 'Acid-Base Titration',
    title: 'Acid-Base Titration',
    subject: 'Chemistry',
    description: 'Equivalence Point & Molarity Analysis',
    difficulty: 'Advanced',
    progressPercent: '0%',
    progressValue: '0%',
    countdownText: '⏱️ 35 mins',
    imgSrc1: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=60',
  },
  {
    id: 'mitosis',
    colorClass: 'green',
    date: 'Biology Lab',
    name: 'Cell Division - Mitosis',
    title: 'Cell Division - Mitosis',
    subject: 'Biology',
    description: 'Prophase, Metaphase, Anaphase, Telophase',
    difficulty: 'Beginner',
    progressPercent: '0%',
    progressValue: '0%',
    countdownText: '⏱️ 15 mins',
    imgSrc1: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60',
  },
  {
    id: 'ohm',
    colorClass: 'blue',
    date: 'Physics Lab',
    name: "Ohm's Law Circuit",
    title: "Ohm's Law Circuit",
    subject: 'Physics',
    description: 'Voltage vs Current Resistance Grid',
    difficulty: 'Beginner',
    progressPercent: '0%',
    progressValue: '0%',
    countdownText: '⏱️ 15 mins',
    imgSrc1: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=60',
  },
  {
    id: 'respiratory',
    colorClass: 'green',
    date: 'Biology Lab',
    name: 'Respiratory Gas Exchange',
    title: 'Human Respiratory Simulator',
    subject: 'Biology',
    description: 'Alveolar O₂/CO₂ Diffusion & Fick\'s Law',
    difficulty: 'Intermediate',
    progressPercent: '0%',
    progressValue: '0%',
    countdownText: '⏱️ 25 mins',
    imgSrc1: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
  },
];

// Leaderboard Top 3 & Full Data
const topPodium = [
  { rank: 2, name: 'Priya Sharma', score: 2720, avatar: '👩‍🔬', medal: '🥈', accuracy: '96%', color: 'from-slate-300 to-slate-500', border: 'border-slate-300/40', height: 'h-40' },
  { rank: 1, name: 'Arjun Patel', score: 2840, avatar: '👨‍🎓', medal: '👑', accuracy: '98%', color: 'from-amber-400 to-yellow-500', border: 'border-amber-400/60', height: 'h-48', isFirst: true },
  { rank: 3, name: 'Rahul Singh', score: 2650, avatar: '🧑‍💻', medal: '🥉', accuracy: '92%', color: 'from-amber-700 to-yellow-800', border: 'border-amber-600/40', height: 'h-36' },
];

const remainingLeaderboard = [
  { rank: 4, name: 'Himesh Gaikwad (You)', score: 2480, avatar: '👤', accuracy: '94%', streak: '5 days', isUser: true, labs: 18 },
  { rank: 5, name: 'Ananya Gupta', score: 2390, avatar: '👩‍💼', accuracy: '91%', streak: '4 days', labs: 16 },
  { rank: 6, name: 'Devansh Roy', score: 2280, avatar: '👨‍🔬', accuracy: '89%', streak: '3 days', labs: 15 },
  { rank: 7, name: 'Kavya Nair', score: 2150, avatar: '👩‍🔬', accuracy: '88%', streak: '6 days', labs: 14 },
];

const achievements = [
  { title: 'First Experiment', desc: 'Complete your first experiment', icon: FlaskConical, earned: true },
  { title: 'Perfect Score', desc: 'Score 100% on any quiz', icon: Star, earned: true },
  { title: 'Speed Demon', desc: 'Complete an experiment in under 10 min', icon: Zap, earned: true },
  { title: 'Streak Master', desc: '7-day experiment streak', icon: Flame, earned: false, progress: '5/7' },
  { title: 'Subject Expert', desc: 'Complete all Physics experiments', icon: Atom, earned: false, progress: '8/12' },
  { title: 'Top 10', desc: 'Reach top 10 on leaderboard', icon: Trophy, earned: false, progress: '#4' },
];

const chatMessages = [
  { role: 'assistant', text: 'Hello! I\'m your virtual lab assistant. Ask me anything about your experiments, scientific formulas, or interactive 3D simulations.' },
];

const Playground = ({ tab = 'chat' }) => {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState(tab);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState(chatMessages);
  const [leaderboardFilter, setLeaderboardFilter] = useState('month'); // 'week' | 'month' | 'all'

  useEffect(() => {
    if (tab) setActiveTab(tab);
  }, [tab]);

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    const newPath = newTab === 'chat' ? '/playground/chat' : `/playground/${newTab}`;
    window.history.pushState(null, '', newPath);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages([...messages, { role: 'user', text: chatInput }]);
    setChatInput('');
    // Simulate AI response
    setTimeout(() => {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: 'That\'s a great question! Let me help you understand this concept. The key principle here involves understanding the relationship between the variables in the experiment. Would you like me to explain further or provide a visual diagram?'
      }]);
    }, 800);
  };

  const sidebarItems = [
    { id: 'chat', label: 'AI Assistant', icon: MessageCircle },
    { id: 'experiments', label: 'Experiments', icon: FlaskConical },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'achievements', label: 'Achievements', icon: Medal },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="relative flex h-screen bg-[#07090e] text-slate-100 transition-colors duration-300 overflow-hidden select-none">
      
      {/* ─── SideRays Ambient Light Effect ─── */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <SideRays
          origin="top-right"
          speed={1.8}
          rayColor1="#3b82f6"
          rayColor2="#93c5fd"
          intensity={1.8}
          spread={2.2}
          opacity={0.85}
        />
      </div>

      {/* ─── Frosted Glass Sidebar ─── */}
      <aside className={`relative z-30 flex flex-col h-full bg-[#0a0d14]/85 backdrop-blur-2xl border-r border-white/[0.06] shadow-[2px_0_20px_rgba(0,0,0,0.3)] transition-all duration-300 ${sidebarOpen ? 'w-[250px]' : 'w-[72px]'} max-md:fixed max-md:z-40 max-md:h-full ${sidebarOpen ? 'max-md:w-[250px]' : 'max-md:w-0 max-md:overflow-hidden'}`}>
        
        {/* Sidebar header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.05]">
          {sidebarOpen && (
            <a href="/" className="no-underline flex items-center gap-2">
              <span className="font-display text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                <span className="text-lg">🧪</span>
                Viksit<span className="text-blue-400">Lab</span>
              </span>
            </a>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors text-slate-400 hover:text-white border-none bg-transparent cursor-pointer"
          >
            <ChevronRight size={16} className={`transition-transform duration-300 ${sidebarOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* New Chat button */}
        <div className="px-3 pt-3 pb-1">
          <button
            onClick={() => { handleTabChange('chat'); setMessages(chatMessages); }}
            className={`flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer border-none ${sidebarOpen ? '' : 'justify-center'} bg-blue-600 hover:bg-blue-500 text-white shadow-sm hover:shadow-[0_4px_15px_rgba(37,99,235,0.3)]`}
          >
            <Plus size={15} className="shrink-0" />
            {sidebarOpen && 'New Chat'}
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-2 flex flex-col gap-0.5">
          {sidebarItems.map(item => (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id)}
              className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer border ${sidebarOpen ? '' : 'justify-center'}
                ${activeTab === item.id
                  ? 'bg-blue-500/15 border-blue-500/30 text-blue-400 font-semibold'
                  : 'bg-transparent border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                }`}
            >
              <item.icon size={16} className="shrink-0" />
              {sidebarOpen && item.label}
            </button>
          ))}

          {/* Recent experiments in sidebar */}
          {sidebarOpen && (
            <div className="mt-5 pt-3 border-t border-white/[0.05]">
              <p className="text-[0.65rem] uppercase font-semibold tracking-wider text-slate-500 px-3 mb-1.5">
                Recent
              </p>
              {recentExperiments.slice(0, 4).map(exp => (
                <button
                  key={exp.id}
                  onClick={() => handleTabChange('experiments')}
                  className="flex items-center gap-2 w-full px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border-none transition-all cursor-pointer bg-transparent truncate text-left"
                >
                  <FlaskConical size={13} className="shrink-0 text-slate-500" />
                  <span className="truncate">{exp.name}</span>
                </button>
              ))}
            </div>
          )}
        </nav>

        {/* Sidebar footer */}
        <div className="px-3 py-2.5 border-t border-white/[0.06] flex items-center gap-2 bg-transparent">
          <button
            onClick={() => handleTabChange('profile')}
            className={`flex items-center gap-2 flex-1 px-2 py-1.5 rounded-xl text-xs transition-all cursor-pointer border-none bg-transparent text-slate-300 hover:bg-white/[0.04] ${sidebarOpen ? '' : 'justify-center'}`}
          >
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-[0.7rem] font-bold shrink-0">
              H
            </div>
            {sidebarOpen && (
              <div className="text-left truncate">
                <p className="text-xs font-medium text-white truncate">Himesh Gaikwad</p>
                <p className="text-[0.65rem] text-slate-400">Pro</p>
              </div>
            )}
          </button>
          {sidebarOpen && (
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-lg hover:bg-white/[0.06] text-slate-400 hover:text-amber-300 border-none bg-transparent cursor-pointer transition-all"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          )}
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ─── Main Content ─── */}
      <main className="relative z-10 flex-1 flex flex-col min-h-0 overflow-hidden bg-transparent">

        {/* Top Bar */}
        <header className="flex items-center justify-between px-6 py-3 border-b border-white/[0.06] bg-[#090d14]/40 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-1.5 rounded-lg hover:bg-white/[0.06] border-none bg-transparent text-slate-300 cursor-pointer">
              <ChevronRight size={16} />
            </button>
            <h2 className="text-sm font-semibold text-white capitalize tracking-wide">
              {activeTab === 'chat' ? 'AI Lab Assistant' : activeTab}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <a href="/" className="p-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] text-slate-400 hover:text-white transition-all">
              <Home size={15} />
            </a>
            <button onClick={() => handleTabChange('profile')} className="p-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] text-slate-400 hover:text-white transition-all cursor-pointer">
              <Settings size={15} />
            </button>
          </div>
        </header>

        {/* Content area */}
        <div className="flex-1 overflow-y-auto relative">

          {/* ══════ AI Chat Tab ══════ */}
          {activeTab === 'chat' && (
            <div className="relative flex flex-col h-full overflow-hidden">
              {/* Starfield Particles Background — Blue Theme */}
              <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-90">
                <Starfield
                  starCount={22000}
                  waveFrequency={20}
                  starEscapeWidth={255}
                  voidWidth={100}
                  starColor={theme === 'dark' ? { r: 96, g: 165, b: 250 } : { r: 37, g: 99, b: 235 }}
                  maxOpacity={255}
                  rotationSpeed={0.0005}
                  waveSpeed={0.01}
                />
              </div>

              {/* Messages */}
              <div className="relative z-10 flex-1 overflow-y-auto px-6 py-8">
                {messages.length <= 1 && (
                  <div className="text-center pt-16 pb-8">
                    <h1 className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight mb-2.5">
                      Hi Himesh, what's on your mind?
                    </h1>
                    <p className="text-slate-400 text-xs md:text-sm max-w-md mx-auto">
                      Ask anything about your virtual lab experiments, calculations, or concepts.
                    </p>

                    {/* Minimal Suggestion Pills */}
                    <div className="flex flex-wrap justify-center gap-2 mt-7 max-w-lg mx-auto">
                      {[
                        'Explain Newton\'s Third Law',
                        'What is pH & Titration?',
                        'Help with projectile motion',
                        'Explain mitosis 3D'
                      ].map(q => (
                        <button
                          key={q}
                          onClick={() => { setChatInput(q); }}
                          className="px-3.5 py-2 rounded-full text-xs font-normal bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] hover:border-blue-400/30 text-slate-300 hover:text-white transition-all duration-200 cursor-pointer"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Conversation bubbles */}
                <div className="max-w-2xl mx-auto flex flex-col gap-4 mt-4">
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                      {msg.role === 'assistant' && (
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                          <Zap size={14} className="text-white" />
                        </div>
                      )}
                      <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-xs md:text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white rounded-br-md'
                          : 'bg-[#10141f]/80 backdrop-blur-xl text-slate-200 border border-white/[0.08] rounded-bl-md'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chat Input Dock */}
              <div className="relative z-10 px-6 pb-6 pt-2">
                <form
                  onSubmit={handleSendMessage}
                  className="max-w-2xl mx-auto flex items-center gap-2.5 bg-[#0e121c]/90 backdrop-blur-2xl border border-white/[0.1] rounded-full px-4 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.5)] focus-within:border-blue-500/40 transition-all duration-200"
                >
                  <button
                    type="button"
                    className="w-7 h-7 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer shrink-0"
                  >
                    <Plus size={14} />
                  </button>

                  <input
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Ask your doubt..."
                    className="flex-1 bg-transparent border-none outline-none text-xs md:text-sm text-white placeholder:text-slate-500 py-1"
                  />

                  <div className="flex items-center gap-2">
                    <span className="text-[0.7rem] text-slate-400 font-medium px-2 py-0.5 rounded-full bg-white/[0.04]">
                      Flash
                    </span>
                    <button
                      type="submit"
                      className="w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center border-none cursor-pointer shadow-sm transition-all"
                    >
                      <Send size={13} />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ══════ Experiments Tab (Course Design Cards) ══════ */}
          {activeTab === 'experiments' && (
            <div className="p-6 max-w-6xl mx-auto">
              {/* Search */}
              <div className="flex items-center gap-3 bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] rounded-xl px-4 py-3 mb-8">
                <Search size={16} className="text-slate-400" />
                <input
                  placeholder="Search experiments..."
                  className="flex-1 bg-transparent border-none outline-none text-xs md:text-sm text-white placeholder:text-slate-500"
                />
              </div>

              {/* Performed experiments */}
              <section className="mb-12">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Clock size={16} className="text-blue-400" /> Performed Experiments
                  </h3>
                  <span className="text-xs text-slate-400 font-medium">
                    {recentExperiments.length} Completed
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {recentExperiments.map(exp => (
                    <Card
                      key={exp.id}
                      data={exp}
                      onClick={() => window.location.href = `/student/simulation?id=${exp.id}`}
                    />
                  ))}
                </div>
              </section>

              {/* Available experiments */}
              <section>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <BookOpen size={16} className="text-cyan-400" /> Available Experiments
                  </h3>
                  <span className="text-xs text-slate-400 font-medium">
                    {availableExperiments.length} Available
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {availableExperiments.map(exp => (
                    <Card
                      key={exp.id}
                      data={exp}
                      onClick={() => window.location.href = `/student/simulation?id=${exp.id}`}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* ══════ Leaderboard Tab (Enhanced 3D Podium & Glass Rows) ══════ */}
          {activeTab === 'leaderboard' && (
            <div className="p-8 max-w-4xl mx-auto">
              
              {/* Leaderboard Header & Timeframe Pills */}
              <div className="text-center mb-10">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center mx-auto mb-3 shadow-[0_0_25px_rgba(245,158,11,0.4)]">
                  <Trophy size={28} className="text-slate-950" />
                </div>
                <h2 className="text-3xl font-extrabold text-white tracking-tight">Academic Leaderboard</h2>
                <p className="text-xs md:text-sm text-slate-400 mt-1">Top experimenters and virtual lab problem solvers</p>

                {/* Filter Pills */}
                <div className="inline-flex items-center gap-1.5 p-1 bg-[#0f1422]/90 backdrop-blur-xl border border-white/[0.08] rounded-full mt-6 shadow-inner">
                  {[
                    { id: 'week', label: '🔥 Weekly Sprint' },
                    { id: 'month', label: '⚡ This Month' },
                    { id: 'all', label: '🏆 All-Time' }
                  ].map(tabItem => (
                    <button
                      key={tabItem.id}
                      onClick={() => setLeaderboardFilter(tabItem.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border-none ${
                        leaderboardFilter === tabItem.id
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      {tabItem.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* ─── Top 3 Podium Hero ─── */}
              <div className="grid grid-cols-3 gap-4 items-end max-w-2xl mx-auto mb-10 pt-6">
                {topPodium.map(p => (
                  <div key={p.rank} className="flex flex-col items-center">
                    
                    {/* Crown / Avatar */}
                    <div className="relative mb-2 flex flex-col items-center">
                      <span className="text-xl mb-1">{p.medal}</span>
                      <div className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br ${p.color} p-0.5 shadow-[0_0_20px_rgba(0,0,0,0.5)]`}>
                        <div className="w-full h-full bg-[#0a0d16] rounded-2xl flex items-center justify-center text-2xl">
                          {p.avatar}
                        </div>
                      </div>
                      <span className={`absolute -bottom-2.5 px-2 py-0.5 rounded-full text-[0.65rem] font-extrabold uppercase bg-gradient-to-r ${p.color} text-slate-950 shadow-md`}>
                        Rank #{p.rank}
                      </span>
                    </div>

                    <p className="text-xs md:text-sm font-bold text-white text-center mt-3 truncate w-full">
                      {p.name}
                    </p>
                    <p className="text-xs font-mono font-semibold text-cyan-300">
                      {p.score.toLocaleString()} XP
                    </p>

                    {/* Pedestal Block */}
                    <div className={`w-full ${p.height} bg-gradient-to-b from-[#11172a]/90 to-[#0c101c]/95 backdrop-blur-2xl border ${p.border} rounded-t-2xl mt-3 flex flex-col items-center justify-center shadow-[0_10px_30px_rgba(0,0,0,0.5)]`}>
                      <span className="text-2xl md:text-3xl font-extrabold text-white/40">
                        #{p.rank}
                      </span>
                      <span className="text-[0.65rem] text-slate-400 mt-1">
                        {p.accuracy} Accuracy
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* ─── Remaining Ranks (4+) ─── */}
              <div className="flex flex-col gap-3 max-w-2xl mx-auto mb-10">
                {remainingLeaderboard.map(entry => (
                  <div
                    key={entry.rank}
                    className={`flex items-center gap-4 p-4 rounded-2xl border backdrop-blur-2xl transition-all duration-300 ${
                      entry.isUser
                        ? 'bg-gradient-to-r from-blue-600/20 via-cyan-500/15 to-blue-600/10 border-cyan-400/40 shadow-[0_0_25px_rgba(56,189,248,0.25)]'
                        : 'bg-[#0b0e18]/80 border-white/[0.08] hover:border-white/[0.15] hover:bg-[#0f1422]'
                    }`}
                  >
                    <span className="font-mono font-bold text-sm text-slate-400 w-6 text-center">
                      #{entry.rank}
                    </span>
                    
                    <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-base shrink-0">
                      {entry.avatar}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className={`text-xs md:text-sm font-bold truncate ${entry.isUser ? 'text-cyan-300' : 'text-white'}`}>
                        {entry.name}
                      </p>
                      <div className="flex items-center gap-3 text-[0.65rem] text-slate-400 mt-0.5">
                        <span>🧪 {entry.labs} Labs Completed</span>
                        <span>🎯 {entry.accuracy}</span>
                        <span>🔥 {entry.streak}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-sm md:text-base font-extrabold text-white font-mono">{entry.score.toLocaleString()}</p>
                      <p className="text-[0.6rem] text-cyan-400 uppercase font-semibold">XP Points</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* ─── Bottom Your Progress Stats ─── */}
              <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
                <div className="p-4 rounded-2xl bg-[#0b0e18]/80 backdrop-blur-2xl border border-white/[0.08] flex flex-col items-center text-center">
                  <BarChart3 size={18} className="text-blue-400 mb-1" />
                  <p className="text-xl font-extrabold text-white">#4</p>
                  <p className="text-[0.65rem] text-slate-400 uppercase tracking-wider mt-0.5">Current Standing</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#0b0e18]/80 backdrop-blur-2xl border border-white/[0.08] flex flex-col items-center text-center">
                  <TrendingUp size={18} className="text-cyan-400 mb-1" />
                  <p className="text-xl font-extrabold text-white">2,480</p>
                  <p className="text-[0.65rem] text-slate-400 uppercase tracking-wider mt-0.5">Total XP Earned</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#0b0e18]/80 backdrop-blur-2xl border border-white/[0.08] flex flex-col items-center text-center">
                  <ChevronUp size={18} className="text-emerald-400 mb-1" />
                  <p className="text-xl font-extrabold text-emerald-400">170 XP</p>
                  <p className="text-[0.65rem] text-slate-400 uppercase tracking-wider mt-0.5">Needed for Podium</p>
                </div>
              </div>

            </div>
          )}

          {/* ══════ Achievements Tab ══════ */}
          {activeTab === 'achievements' && (
            <div className="p-8 max-w-3xl mx-auto">
              <div className="text-center mb-8">
                <Award size={36} className="text-blue-400 mx-auto mb-2" />
                <h3 className="text-2xl font-bold text-white">Achievements</h3>
                <p className="text-xs text-slate-400 mt-1">{achievements.filter(a => a.earned).length}/{achievements.length} unlocked</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {achievements.map(a => (
                  <div
                    key={a.title}
                    className={`flex items-center gap-3.5 p-4 rounded-xl border backdrop-blur-xl transition-all ${
                      a.earned
                        ? 'bg-white/[0.04] border-emerald-500/25'
                        : 'bg-white/[0.02] border-white/[0.05] opacity-60'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      a.earned ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/[0.04] text-slate-500'
                    }`}>
                      <a.icon size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs md:text-sm font-semibold text-white flex items-center gap-1.5">
                        {a.title}
                        {a.earned && <span className="text-emerald-400 text-xs">✓</span>}
                      </p>
                      <p className="text-[0.7rem] text-slate-400 mt-0.5">{a.desc}</p>
                    </div>
                    {!a.earned && a.progress && (
                      <span className="text-[0.7rem] font-medium text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">
                        {a.progress}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ══════ Profile Tab (Redesigned with Telemetry & Subject Mastery) ══════ */}
          {activeTab === 'profile' && (
            <div className="p-8 max-w-4xl mx-auto">
              
              {/* ── Profile Hero Header Card ── */}
              <div className="p-6 md:p-8 rounded-[28px] bg-gradient-to-br from-[#0e1424]/90 via-[#0a0d18]/90 to-[#07090e]/95 backdrop-blur-2xl border border-white/[0.1] shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
                
                <div className="flex items-center gap-5 flex-1">
                  {/* Large Avatar */}
                  <div className="relative">
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-br from-blue-600 via-cyan-400 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold shadow-[0_0_30px_rgba(37,99,235,0.5)] border-2 border-white/20">
                      H
                    </div>
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#07090e] shadow-sm animate-pulse" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-xl md:text-2xl font-extrabold text-white">Himesh Gaikwad</h2>
                      <span className="px-2.5 py-0.5 rounded-full text-[0.65rem] font-extrabold uppercase bg-cyan-400/10 text-cyan-300 border border-cyan-400/25">
                        Pro Scholar
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 font-mono">ID: VK-2026-881 · Class 12 Science</p>
                    <p className="text-xs text-slate-500 mt-0.5">St. Xavier's Academic · Virtual Lab Active</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-4 py-2 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs font-semibold text-slate-300">
                    🏆 Rank #4 in Chamber
                  </span>
                  <button
                    onClick={() => alert('Profile settings updated!')}
                    className="p-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white transition-all cursor-pointer border-none shadow-sm"
                  >
                    <Edit3 size={16} />
                  </button>
                </div>
              </div>

              {/* ── 4 Core Stat Pillars ── */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="p-5 rounded-2xl bg-[#0b0e18]/85 backdrop-blur-2xl border border-white/[0.08] flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-2">
                    <FlaskConical size={20} />
                  </div>
                  <p className="text-2xl font-extrabold text-white">18 / 30</p>
                  <p className="text-[0.65rem] text-slate-400 uppercase font-semibold mt-0.5">Labs Completed</p>
                  <span className="text-[0.65rem] text-emerald-400 mt-1 font-medium">+3 this week</span>
                </div>

                <div className="p-5 rounded-2xl bg-[#0b0e18]/85 backdrop-blur-2xl border border-white/[0.08] flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-2">
                    <TrendingUp size={20} />
                  </div>
                  <p className="text-2xl font-extrabold text-white">88.4%</p>
                  <p className="text-[0.65rem] text-slate-400 uppercase font-semibold mt-0.5">Average Accuracy</p>
                  <span className="text-[0.65rem] text-cyan-400 mt-1 font-medium">Top Decile</span>
                </div>

                <div className="p-5 rounded-2xl bg-[#0b0e18]/85 backdrop-blur-2xl border border-white/[0.08] flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-2">
                    <Star size={20} />
                  </div>
                  <p className="text-2xl font-extrabold text-white">2,480</p>
                  <p className="text-[0.65rem] text-slate-400 uppercase font-semibold mt-0.5">Total XP Points</p>
                  <span className="text-[0.65rem] text-amber-400 mt-1 font-medium">Level 14 Scholar</span>
                </div>

                <div className="p-5 rounded-2xl bg-[#0b0e18]/85 backdrop-blur-2xl border border-white/[0.08] flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-2">
                    <Flame size={20} />
                  </div>
                  <p className="text-2xl font-extrabold text-white">5 Days</p>
                  <p className="text-[0.65rem] text-slate-400 uppercase font-semibold mt-0.5">Current Streak</p>
                  <span className="text-[0.65rem] text-rose-400 mt-1 font-medium">🔥 Active Streak</span>
                </div>
              </div>

              {/* ── Subject Mastery Cards ── */}
              <section className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <BookOpen size={18} className="text-cyan-400" />
                    Subject Mastery & Chamber Progress
                  </h3>
                  <span className="text-xs text-slate-400">Overall: 60% Complete</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { subject: 'Physics Chamber', icon: Atom, completed: 8, total: 12, percent: '67%', score: '92% Avg', color: 'text-blue-400', progress: 'bg-blue-500', border: 'border-blue-500/20' },
                    { subject: 'Chemistry Lab', icon: Beaker, completed: 5, total: 10, percent: '50%', score: '85% Avg', color: 'text-purple-400', progress: 'bg-purple-500', border: 'border-purple-500/20' },
                    { subject: 'Biology Sandbox', icon: Microscope, completed: 5, total: 8, percent: '62%', score: '78% Avg', color: 'text-emerald-400', progress: 'bg-emerald-500', border: 'border-emerald-500/20' },
                  ].map(sub => (
                    <div key={sub.subject} className={`p-5 rounded-2xl bg-[#0b0e18]/85 backdrop-blur-2xl border ${sub.border} flex flex-col justify-between gap-4`}>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2.5">
                          <sub.icon size={18} className={sub.color} />
                          <span className="text-sm font-bold text-white">{sub.subject}</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-white">{sub.percent}</span>
                      </div>

                      <div>
                        <div className="flex justify-between text-[0.7rem] text-slate-400 mb-1.5 font-medium">
                          <span>{sub.completed} of {sub.total} experiments</span>
                          <span className="text-cyan-300 font-semibold">{sub.score}</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#171e30] overflow-hidden">
                          <div className={`h-full rounded-full ${sub.progress} transition-all duration-500`} style={{ width: sub.percent }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* ── Recent Lab History Feed ── */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Clock size={18} className="text-blue-400" />
                    Recent Activity Timeline
                  </h3>
                  <span className="text-xs text-slate-400">Last 5 records</span>
                </div>

                <div className="flex flex-col gap-2.5">
                  {recentExperiments.map(exp => (
                    <div
                      key={exp.id}
                      onClick={() => window.location.href = `/student/simulation?id=${exp.id}`}
                      className="p-4 rounded-2xl bg-[#0b0e18]/85 backdrop-blur-2xl border border-white/[0.08] hover:border-blue-400/30 transition-all flex items-center justify-between gap-4 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/25 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform shrink-0">
                          <FlaskConical size={18} />
                        </div>
                        <div className="min-w-0 truncate">
                          <p className="text-sm font-bold text-white truncate group-hover:text-blue-400 transition-colors">
                            {exp.name}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {exp.subject} · {exp.date} · {exp.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {exp.score !== null ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                            {exp.score}% Score
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/25">
                            In Progress
                          </span>
                        )}
                        <ExternalLink size={14} className="text-slate-500 group-hover:text-white transition-colors" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* ── Platform & Innovation Capability (Bento Matrix) ── */}
              <section className="mt-8 border-t border-white/[0.08] pt-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Sparkles size={18} className="text-cyan-400" />
                    Chamber Engine Capabilities
                  </h3>
                  <span className="text-xs text-slate-400">Interactive Bento Matrix</span>
                </div>
                <div className="rounded-[28px] overflow-hidden border border-white/[0.08] bg-[#07090e]/80 shadow-[0_15px_40px_rgba(0,0,0,0.5)]">
                  <BentoGrid01 />
                </div>
              </section>

            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default Playground;
