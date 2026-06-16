import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Search, Home, Layout, Globe, Briefcase, Play, Plus, Sparkles, Moon, Sun, ArrowRight } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import useCommunityStore from '../../store/useCommunityStore';

export default function CommandPalette() {
  const { isCommandPaletteOpen, setCommandPaletteOpen, startFocusTimer, setTaskModalOpen, toggleDarkMode, environment, setGlobalAIOpen } = useStudyStore();
  const { setCurrentView } = useCommunityStore();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  const commands = [
    { id: 'nav-dash', title: 'Go to Dashboard', icon: Home, category: 'Navigation', action: () => navigate('/dashboard') },
    { id: 'nav-work', title: 'Go to Workspace', icon: Layout, category: 'Navigation', action: () => navigate('/study') },
    { id: 'nav-comm', title: 'Go to Community', icon: Globe, category: 'Navigation', action: () => { setCurrentView('Dashboard'); navigate('/community'); } },
    { id: 'nav-growth', title: 'Go to Growth Hub', icon: Briefcase, category: 'Navigation', action: () => navigate('/growth-hub') },
    
    { id: 'act-focus', title: 'Start Focus Timer', icon: Play, category: 'Productivity', action: () => { startFocusTimer(); navigate('/study'); } },
    { id: 'act-task', title: 'Add Global Task', icon: Plus, category: 'Productivity', action: () => setTaskModalOpen(true) },
    { id: 'act-ai', title: 'Ask Universal AI', icon: Sparkles, category: 'Productivity', action: () => setGlobalAIOpen(true) },
    
    { id: 'act-theme', title: `Toggle ${environment.isDarkMode ? 'Light' : 'Dark'} Mode`, icon: environment.isDarkMode ? Sun : Moon, category: 'System', action: () => toggleDarkMode() },
  ];

  const filteredCommands = query === '' 
    ? commands 
    : commands.filter(c => c.title.toLowerCase().includes(query.toLowerCase()) || c.category.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands.length > 0) {
        filteredCommands[selectedIndex].action();
        setCommandPaletteOpen(false);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setCommandPaletteOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-[500] flex items-start justify-center pt-[15vh] px-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setCommandPaletteOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="w-full max-w-2xl bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden relative z-10"
          >
            <div className="flex items-center px-4 border-b border-white/10 relative">
              <Search size={20} className="text-white/40 absolute left-4" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="What do you want to do?"
                className="w-full bg-transparent border-none text-white text-lg px-10 py-5 focus:outline-none focus:ring-0 placeholder-white/30"
              />
              <div className="absolute right-4 text-[10px] font-bold uppercase tracking-wider text-white/30 bg-white/5 px-2 py-1 rounded">
                ESC to close
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2">
              {filteredCommands.length === 0 ? (
                <div className="px-4 py-10 text-center text-white/40">
                  <p className="font-medium">No commands found for "{query}"</p>
                </div>
              ) : (
                filteredCommands.map((command, idx) => {
                  const Icon = command.icon;
                  const isSelected = idx === selectedIndex;
                  return (
                    <div
                      key={command.id}
                      onClick={() => { command.action(); setCommandPaletteOpen(false); }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-colors ${
                        isSelected ? 'bg-[var(--color-brand-primary)]/20 text-white' : 'text-white/70 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${isSelected ? 'bg-[var(--color-brand-primary)]/20 text-[var(--color-brand-primary)]' : 'bg-white/5'}`}>
                          <Icon size={16} />
                        </div>
                        <div className="flex flex-col">
                          <span className={`text-sm font-medium ${isSelected ? 'text-[var(--color-brand-primary)]' : ''}`}>{command.title}</span>
                          <span className="text-[10px] uppercase tracking-wider opacity-50 font-bold">{command.category}</span>
                        </div>
                      </div>
                      {isSelected && <ArrowRight size={16} className="text-[var(--color-brand-primary)] opacity-50" />}
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
