import React, { useState } from 'react';
import Button from '../common/Button';

const AIAssistant = () => {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'ai', text: 'Hello! I am your ViksitLab AI Assistant. Ask me anything about your current experiment.' }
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
        text: "Tip: For Newton's second law, make sure to keep mass constant while changing force to observe direct proportionality." 
      };
      setMessages(prev => [...prev, aiResponse]);
    }, 1000);
  };

  return (
    <div className="ai-assistant">
      <div className="ai-assistant-header">
        <h4>🤖 ViksitAI Lab Guide</h4>
      </div>
      <div className="ai-assistant-messages">
        {messages.map(msg => (
          <div key={msg.id} className={`message message-${msg.sender}`}>
            <span className="message-sender">{msg.sender === 'ai' ? 'ViksitAI' : 'You'}</span>
            <p className="message-text">{msg.text}</p>
          </div>
        ))}
      </div>
      <form className="ai-assistant-input-row" onSubmit={handleSend}>
        <input 
          type="text" 
          placeholder="Ask about formula, hypothesis..." 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          className="form-control"
        />
        <Button type="submit" variant="primary">Send</Button>
      </form>
    </div>
  );
};

export default AIAssistant;
