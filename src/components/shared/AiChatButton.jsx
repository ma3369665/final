import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Bot, GraduationCap, Edit3, X } from 'lucide-react';
import AiChatPanel from './AiChatPanel';

export default function AiChatButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  
  // Active Agent State
  const [activeAgent, setActiveAgent] = useState({
    id: 'assistant',
    name: 'General Assistant',
    endpoint: '/ai/chat'
  });

  const handleOpenAgent = (id, name, endpoint) => {
    setActiveAgent({ id, name, endpoint });
    setIsOpen(true);
    setShowOptions(false);
  };

  const options = [
    { id: 'assistant', name: 'Assistant', icon: Bot, endpoint: '/ai/chat', color: 'text-violet-400', bg: 'bg-violet-500/20' },
    { id: 'tutor', name: 'Tutor', icon: GraduationCap, endpoint: '/ai/tutor', color: 'text-blue-400', bg: 'bg-blue-500/20' },
    { id: 'content', name: 'Content Gen', icon: Edit3, endpoint: '/ai/content/generate', color: 'text-emerald-400', bg: 'bg-emerald-500/20' }
  ];

  return (
    <>
      <div className="fixed bottom-6 left-6 z-[60] flex flex-col items-start gap-3">
        {/* Options Menu */}
        <AnimatePresence>
          {showOptions && !isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="flex flex-col gap-2 mb-2"
            >
              {options.map((opt, i) => (
                <motion.button
                  key={opt.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => handleOpenAgent(opt.id, opt.name, opt.endpoint)}
                  className="flex items-center gap-3 bg-slate-900/90 backdrop-blur-md border border-white/10 pr-4 pl-2 py-2 rounded-full hover:bg-white/10 transition-colors shadow-lg group"
                >
                  <div className={`w-8 h-8 rounded-full ${opt.bg} flex items-center justify-center shrink-0`}>
                    <opt.icon size={14} className={opt.color} />
                  </div>
                  <span className="text-xs font-bold text-white/90 group-hover:text-white">{opt.name}</span>
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Floating Button */}
        {!isOpen && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowOptions(!showOptions)}
            className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 p-[1px] shadow-[0_0_30px_rgba(139,92,246,0.5)] relative group overflow-visible"
          >
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 rounded-full transition-opacity" />
            <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 to-cyan-500/20" />
              {showOptions ? (
                <X size={24} className="text-white relative z-10" />
              ) : (
                <Sparkles size={24} className="text-white relative z-10 animate-pulse" />
              )}
            </div>
          </motion.button>
        )}
      </div>

      <AiChatPanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        agentId={activeAgent.id}
        agentName={activeAgent.name}
        endpoint={activeAgent.endpoint}
      />
    </>
  );
}
