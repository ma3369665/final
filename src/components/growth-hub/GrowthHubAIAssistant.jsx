import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Sparkles, Wand2, Target, FileText, Send } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';

export default function GrowthHubAIAssistant() {
  const { environment } = useStudyStore();
  const { activeMode, assignments, members, spaces } = useGrowthHubStore();
  const isDark = environment.isDarkMode;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, sender: 'ai', text: 'Hi! I am your Growth Hub AI. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');

  const workspaceActions = [
    { label: 'Summarize Assignments', icon: FileText },
    { label: 'Generate Study Plan', icon: Target },
  ];

  const advisorActions = [
    { label: 'Detect Struggling Students', icon: Wand2 },
    { label: 'Auto-Grade Submissions', icon: Sparkles },
  ];

  const actions = activeMode === 'workspace' ? workspaceActions : advisorActions;

  const handleSend = () => {
    if (!input.trim()) return;
    const newMsg = { id: Date.now(), sender: 'user', text: input };
    setMessages([...messages, newMsg]);
    setInput('');
    
    setTimeout(() => {
      let aiResponse = "I'm sorry, I don't understand that request right now.";
      const lowerInput = input.toLowerCase();
      
      if (activeMode === 'advisor') {
        if (lowerInput.includes('detect') || lowerInput.includes('struggling') || lowerInput.includes('at-risk')) {
          const advisorSpaces = spaces.filter(s => s.role === 'advisor').map(s => s.id);
          const atRisk = members.filter(m => advisorSpaces.includes(m.spaceId) && m.completionRate < 50);
          if (atRisk.length > 0) {
            aiResponse = `I found ${atRisk.length} struggling students across your managed spaces. They have completion rates below 50%.`;
          } else {
            aiResponse = "Great news! None of your students are currently struggling or at risk.";
          }
        } else if (lowerInput.includes('grade') || lowerInput.includes('review')) {
          const advisorSpaces = spaces.filter(s => s.role === 'advisor').map(s => s.id);
          const pendingCount = assignments.reduce((total, a) => {
            if (advisorSpaces.includes(a.spaceId) && a.submissions) {
              return total + a.submissions.filter(sub => sub.status === 'submitted').length;
            }
            if (advisorSpaces.includes(a.spaceId) && a.status === 'submitted') return total + 1;
            return total;
          }, 0);

          if (pendingCount > 0) {
            aiResponse = `You have ${pendingCount} submissions pending review. I recommend checking the 'Active Assignments' panel.`;
          } else {
            aiResponse = "You're all caught up! There are no submissions pending review.";
          }
        } else {
          aiResponse = "As an advisor, I can help you detect struggling students or check pending reviews.";
        }
      } else {
        if (lowerInput.includes('summarize') || lowerInput.includes('assignment')) {
          const pendingCount = assignments.filter(a => a.status === 'pending' || a.status === 'overdue').length;
          aiResponse = `You currently have ${pendingCount} pending or overdue assignments across all your spaces.`;
        } else if (lowerInput.includes('plan') || lowerInput.includes('study')) {
          const pending = assignments.filter(a => a.status === 'pending');
          if (pending.length > 0) {
             aiResponse = `I recommend starting with "${pending[0].title}". It's worth ${pending[0].xp} XP.`;
          } else {
             aiResponse = "You have no pending assignments! Enjoy your free time.";
          }
        } else {
          aiResponse = "As your Workspace AI, I can summarize your assignments or generate a study plan.";
        }
      }

      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'ai',
        text: aiResponse
      }]);
    }, 1000);
  };

  const handleActionClick = (action) => {
    setInput(`Please ${action.label.toLowerCase()}`);
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-emerald-500 text-white shadow-lg flex items-center justify-center z-40"
      >
        <Bot size={28} />
      </motion.button>

      {/* AI Panel Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className={`fixed bottom-24 right-6 w-96 h-[500px] flex flex-col rounded-2xl shadow-2xl border overflow-hidden z-50 ${
              isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'
            }`}
          >
            {/* Header */}
            <div className={`p-4 border-b flex items-center justify-between ${
              isDark ? 'border-white/10 bg-slate-800' : 'border-slate-200 bg-emerald-500 text-white'
            }`}>
              <div className="flex items-center gap-2">
                <Bot size={20} />
                <h3 className="font-bold">Growth Hub AI</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-black/10 rounded">
                <X size={18} />
              </button>
            </div>

            {/* Smart Actions */}
            <div className={`p-3 flex gap-2 overflow-x-auto border-b scrollbar-hide ${
              isDark ? 'border-white/5 bg-slate-900' : 'border-slate-100 bg-slate-50'
            }`}>
              {actions.map(action => (
                <button 
                  key={action.label}
                  onClick={() => handleActionClick(action)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold whitespace-nowrap transition-colors ${
                    isDark ? 'border-white/10 hover:bg-white/5 text-white' : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <action.icon size={12} className="text-emerald-500" />
                  {action.label}
                </button>
              ))}
            </div>

            {/* Chat Area */}
            <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4">
              {messages.map(msg => (
                <div key={msg.id} className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                  msg.sender === 'user' 
                    ? 'bg-emerald-500 text-white self-end rounded-tr-sm' 
                    : isDark ? 'bg-white/10 text-white self-start rounded-tl-sm' : 'bg-slate-100 text-slate-800 self-start rounded-tl-sm'
                }`}>
                  {msg.text}
                </div>
              ))}
            </div>

            {/* Input Area */}
            <div className={`p-3 border-t flex items-center gap-2 ${
              isDark ? 'border-white/10 bg-slate-900' : 'border-slate-200 bg-white'
            }`}>
              <input 
                type="text"
                placeholder="Ask the AI Assistant..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                className={`flex-1 px-4 py-2 rounded-xl text-sm outline-none border transition-colors ${
                  isDark ? 'bg-black/50 border-white/10 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 focus:border-emerald-500'
                }`}
              />
              <button 
                onClick={handleSend}
                className="p-2 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 transition-colors"
              >
                <Send size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
