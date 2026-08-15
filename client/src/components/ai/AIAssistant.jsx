import React, { useState } from 'react';
import { Send, Zap, Bot, Sparkles } from 'lucide-react';

const AIAssistant = () => {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'ai', text: 'Hello! I am your AI Lab Guide. Adjust the Applied Force (N) or Mass (kg) and click Start Simulation to observe Newton\'s 2nd Law in real-time!' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    setTimeout(() => {
      const aiResponse = { 
        id: Date.now() + 1, 
        sender: 'ai', 
        text: "💡 Physics Tip: Because a = F / m, doubling the Applied Force while keeping Mass constant will double the cart's acceleration!" 
      };
      setMessages(prev => [...prev, aiResponse]);
    }, 800);
  };

  return (
    <div className="bg-[#0b0e18]/85 backdrop-blur-2xl border border-white/[0.08] rounded-[24px] flex flex-col h-[380px] shadow-[0_15px_40px_rgba(0,0,0,0.4)] overflow-hidden">
      
      {/* Header */}
      <div className="p-4 border-b border-white/[0.06] flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-sm">
            <Bot size={15} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">ViksitAI Lab Guide</h4>
            <p className="text-[0.65rem] text-slate-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Online Assistant
            </p>
          </div>
        </div>
        <span className="text-[0.65rem] font-semibold text-cyan-300 bg-cyan-400/10 px-2.5 py-0.5 rounded-full border border-cyan-400/20">
          AI Tutor
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed ${
              msg.sender === 'ai'
                ? 'bg-[#121727]/90 text-slate-200 border border-white/[0.08] self-start rounded-bl-sm shadow-sm'
                : 'bg-blue-600 text-white self-end rounded-br-sm shadow-[0_4px_15px_rgba(37,99,235,0.3)]'
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* Input */}
      <form className="flex items-center gap-2 p-3 border-t border-white/[0.06] bg-white/[0.02]" onSubmit={handleSend}>
        <input 
          type="text" 
          placeholder="Ask a question or formula..." 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          className="flex-1 px-3.5 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-xs outline-none focus:border-cyan-400/50 transition-all placeholder:text-slate-500"
        />
        <button
          type="submit"
          className="w-8 h-8 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center border-none cursor-pointer shadow-sm transition-all shrink-0"
        >
          <Send size={13} />
        </button>
      </form>
    </div>
  );
};

export default AIAssistant;
