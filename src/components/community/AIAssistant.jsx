import React, { useState } from 'react';
import { MessageSquare, X, Sparkles, Send, Minimize2, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [message, setMessage] = useState('');
  const [chats, setChats] = useState([
    { role: 'assistant', text: "Hi! I'm your Growgress AI assistant. How can I help you focus today?" }
  ]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    // Add user message
    const userMsg = message;
    setChats(prev => [...prev, { role: 'user', text: userMsg }]);
    setMessage('');

    // Simulate AI response based on keywords
    setTimeout(() => {
      let response = "I'm here to help you focus! You can ask me to 'summarize' your chat, give 'study tips', or help you 'focus'.";
      const lower = userMsg.toLowerCase();

      if (lower.includes('summarize')) {
        response = "Based on the recent chats, everyone is focusing hard on math and react. Taking a 5 minute break is recommended soon!";
      } else if (lower.includes('study tip') || lower.includes('advice')) {
        response = "Tip: Try the Pomodoro technique—25 minutes of deep focus followed by a 5-minute break. I can set a timer for you in a Focus Room!";
      } else if (lower.includes('hello') || lower.includes('hi')) {
        response = "Hi there! How can I assist your productivity today?";
      }

      setChats(prev => [...prev, { role: 'assistant', text: response }]);
    }, 1000);
  };

  if (!isOpen) {
    return (
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[var(--color-brand-primary)] rounded-full text-[#0e1115] shadow-[0_0_20px_rgba(32,212,137,0.4)] flex items-center justify-center hover:shadow-[0_0_30px_rgba(32,212,137,0.6)] transition-shadow z-50 group border border-[var(--color-brand-primary)]/50"
      >
        <Sparkles size={24} className="group-hover:animate-pulse" />
      </motion.button>
    );
  }

  // Render Chat Panel
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
          height: isMinimized ? 'auto' : '500px'
        }}
        exit={{ opacity: 0, scale: 0.9, y: 50 }}
        className="fixed bottom-6 right-6 w-[350px] max-w-[calc(100vw-32px)] glass-effect bg-[var(--color-brand-bg)]/90 rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.8)] border border-white/10 flex flex-col overflow-hidden z-50 origin-bottom-right"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[var(--color-brand-primary)] to-emerald-900 border-b border-[var(--color-brand-primary)]/20 px-4 py-3 flex items-center justify-between text-white shrink-0 shadow-[0_2px_10px_rgba(0,0,0,0.2)] z-10 relative">
          <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
          <div className="flex items-center gap-2 relative z-10">
            <Sparkles size={18} />
            <span className="font-semibold text-sm text-white">Growgress AI</span>
          </div>
          <div className="flex gap-2 relative z-10">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="text-white/80 hover:text-white transition-colors"
            >
              {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content (Hidden when minimized) */}
        {!isMinimized && (
          <>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 relative">
              <div className="absolute inset-0 pattern-dots opacity-5 pointer-events-none"></div>
              {chats.map((chat, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] text-sm rounded-2xl px-3.5 py-2.5 relative z-10 ${chat.role === 'user'
                    ? 'bg-[var(--color-brand-primary)] text-[#0e1115] self-end rounded-br-sm shadow-[0_0_10px_rgba(32,212,137,0.2)]'
                    : 'bg-white/10 border border-white/10 text-white self-start shadow-sm rounded-bl-sm glass-effect'
                    }`}
                >
                  {chat.text}
                </div>
              ))}
            </div>

            <div className="p-3 bg-white/5 border-t border-white/10 shrink-0 glass-effect">
              <form onSubmit={handleSend} className="relative flex items-center">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask for advice..."
                  className="w-full bg-black/20 border border-white/10 text-white placeholder-white/50 rounded-xl pl-3 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-primary)]"
                />
                <button
                  type="submit"
                  disabled={!message.trim()}
                  className="absolute right-1 p-1.5 text-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)]/10 rounded-lg disabled:opacity-30 transition-colors cursor-pointer"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </>
        )}
      </motion.div>
    </AnimatePresence>);
}
