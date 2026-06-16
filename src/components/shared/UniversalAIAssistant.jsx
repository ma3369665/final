import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, Bot, User, Brain, Activity, Clock, Layout } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGamificationStore } from '../../store/useGamificationStore';
import useCommunityStore from '../../store/useCommunityStore';

export default function UniversalAIAssistant() {
  const { isGlobalAIOpen, setGlobalAIOpen, tasks, focusMode } = useStudyStore();
  const { xp, level, productivityScore } = useGamificationStore();
  const { currentUser } = useCommunityStore();

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hello ${currentUser.name || 'there'}! I am your Universal Productivity Assistant. I can help you manage tasks, review your stats, or suggest what to do next.` }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const generateResponse = (userMsg) => {
    const lowerInput = userMsg.toLowerCase();
    let aiResponse = "I'm not quite sure how to help with that. Try asking me about your 'tasks', 'focus time', or 'productivity'.";

    // AI Context Logic
    if (lowerInput.includes('task') || lowerInput.includes('todo') || lowerInput.includes('what should i do')) {
      const urgent = tasks.filter(t => !t.completed && (t.priority === 'High' || t.priority === 'Urgent'));
      if (urgent.length > 0) {
        aiResponse = `You have ${urgent.length} urgent tasks pending, including: "${urgent[0].title}". I highly recommend tackling that first.`;
      } else {
        const pending = tasks.filter(t => !t.completed);
        if (pending.length > 0) {
          aiResponse = `You have ${pending.length} pending tasks. A good place to start is "${pending[0].title}".`;
        } else {
          aiResponse = "Your task list is completely clear! Great job! 🎉";
        }
      }
    } else if (lowerInput.includes('focus') || lowerInput.includes('study') || lowerInput.includes('time')) {
      const todayStr = new Date().toISOString().split('T')[0];
      const todayFocusMins = focusMode.history.filter(h => h.date && h.date.startsWith(todayStr) && h.type === 'work').reduce((acc, curr) => acc + curr.duration, 0) / 60;
      aiResponse = `You've accumulated ${Math.floor(todayFocusMins)} minutes of focus time today across ${focusMode.sessionsCompleted} sessions. Let me know if you want to start a new timer!`;
    } else if (lowerInput.includes('level') || lowerInput.includes('xp') || lowerInput.includes('progress') || lowerInput.includes('stat')) {
      aiResponse = `You are currently Level ${level} with ${xp} total XP. Your productivity score is sitting at ${productivityScore}%. Keep completing tasks and focus sessions to level up!`;
    } else if (lowerInput.includes('hi') || lowerInput.includes('hello')) {
      aiResponse = `Hello again! How can I help you optimize your day?`;
    }

    return aiResponse;
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessages = [...messages, { role: 'user', content: input.trim() }];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const response = generateResponse(newMessages[newMessages.length - 1].content);
      setMessages([...newMessages, { role: 'assistant', content: response }]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <AnimatePresence>
      {isGlobalAIOpen && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            onClick={() => setGlobalAIOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-2xl bg-slate-900 border border-white/10 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden relative z-10 flex flex-col h-[70vh]"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 relative">
              <div className="absolute top-0 left-1/4 w-32 h-32 bg-cyan-500/20 blur-3xl rounded-full pointer-events-none" />
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.3)]">
                  <Brain size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    Universal AI <span className="bg-cyan-500/20 text-cyan-400 text-[10px] px-2 py-0.5 rounded-full uppercase tracking-widest">Global Context</span>
                  </h2>
                  <p className="text-xs text-white/50">Your personal productivity co-pilot</p>
                </div>
              </div>
              <button 
                onClick={() => setGlobalAIOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors relative z-10"
              >
                <X size={20} />
              </button>
            </div>

            {/* Context Pills */}
            <div className="px-4 py-2 border-b border-white/5 bg-black/20 flex gap-2 overflow-x-auto scrollbar-hide">
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 rounded-full text-[10px] uppercase font-bold tracking-wider text-emerald-400 border border-emerald-400/20 whitespace-nowrap">
                <Layout size={10} /> {tasks.length} Total Tasks
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 rounded-full text-[10px] uppercase font-bold tracking-wider text-orange-400 border border-orange-400/20 whitespace-nowrap">
                <Activity size={10} /> Level {level}
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 rounded-full text-[10px] uppercase font-bold tracking-wider text-purple-400 border border-purple-400/20 whitespace-nowrap">
                <Clock size={10} /> {Math.floor(focusMode.history.reduce((a, b) => a + b.duration, 0) / 60)}m Focus Time
              </div>
            </div>

            {/* Chat Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-900/50 custom-scrollbar">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                    msg.role === 'user' ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-400' : 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400'
                  }`}>
                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                  </div>
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed border ${
                    msg.role === 'user' 
                      ? 'bg-indigo-500/10 border-indigo-500/20 text-white rounded-tr-sm' 
                      : 'bg-black/40 border-white/5 text-white/90 rounded-tl-sm'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-4 max-w-[85%]">
                  <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/50 text-cyan-400 flex items-center justify-center shrink-0">
                    <Bot size={14} />
                  </div>
                  <div className="p-4 rounded-2xl bg-black/40 border border-white/5 rounded-tl-sm flex items-center gap-2">
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-2 h-2 rounded-full bg-cyan-500/50" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 rounded-full bg-cyan-500/50" />
                    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-2 h-2 rounded-full bg-cyan-500/50" />
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-black/40 border-t border-white/10">
              <form onSubmit={handleSend} className="relative">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <Sparkles size={16} className="text-cyan-400" />
                </div>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask your Universal AI Assistant..."
                  className="w-full bg-slate-900 border border-white/10 rounded-full pl-12 pr-16 py-3.5 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder-white/30"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="absolute inset-y-1.5 right-1.5 aspect-square bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-500 text-black rounded-full flex items-center justify-center transition-colors"
                >
                  <Send size={16} className="ml-1" />
                </button>
              </form>
              <div className="text-center mt-3">
                <span className="text-[10px] text-white/30 font-medium tracking-wider uppercase">
                  Powered by Growgress Neural Engine
                </span>
              </div>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
