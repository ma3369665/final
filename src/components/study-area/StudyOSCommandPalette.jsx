import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Command, FileText, Target, Users, Folder, Headphones, Network, BrainCircuit, LayoutDashboard, ChevronRight } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

export default function StudyOSCommandPalette({ isOpen, onClose, setActiveView }) {
  const [searchQuery, setSearchQuery] = useState('');
  const inputRef = useRef(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  // Handle global Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(true); // Assuming parent handles toggle correctly, or parent just forces open
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const { customNotebooks } = useStudyStore();

  const baseCommands = [
    { id: 'dashboard', title: 'Go to Dashboard', icon: <LayoutDashboard size={16} />, view: 'dashboard', category: 'Navigation' },
    { id: 'mission', title: 'Open Mission Control', icon: <Target size={16} />, view: 'mission', category: 'Navigation' },
    { id: 'community', title: 'View Community Teams', icon: <Users size={16} />, view: 'community', category: 'Navigation' },
    { id: 'drive', title: 'Browse Knowledge Drive', icon: <Folder size={16} />, view: 'drive', category: 'Navigation' },
    { id: 'tools_audio', title: 'Generate Audio Overview', icon: <Headphones size={16} />, view: 'tools_audio', category: 'AI Tools' },
    { id: 'tools_quiz', title: 'Practice Flashcards', icon: <BrainCircuit size={16} />, view: 'tools_quiz', category: 'AI Tools' },
    { id: 'tools_mindmap', title: 'Create Mind Map', icon: <Network size={16} />, view: 'tools_mindmap', category: 'AI Tools' },
  ];

  // Dynamically add notebooks
  const notebookCommands = customNotebooks.map(nb => ({
    id: `notebook_${nb.id}`,
    title: nb.title || 'Untitled Notebook',
    icon: <FileText size={16} />,
    view: `notebook_${nb.id}`,
    category: 'Notebooks',
    content: nb.content || ''
  }));

  const commands = [...baseCommands, ...notebookCommands];

  const filteredCommands = commands.filter(cmd => {
    const query = searchQuery.toLowerCase();
    const matchTitle = cmd.title.toLowerCase().includes(query);
    const matchCategory = cmd.category.toLowerCase().includes(query);
    const matchContent = cmd.content && cmd.content.toLowerCase().includes(query);
    return matchTitle || matchCategory || matchContent;
  });

  // Group by category
  const groupedCommands = filteredCommands.reduce((acc, cmd) => {
    if (!acc[cmd.category]) acc[cmd.category] = [];
    acc[cmd.category].push(cmd);
    return acc;
  }, {});

  const handleSelect = (view) => {
    setActiveView(view);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center pt-[15vh]"
            onClick={onClose}
          >
            {/* Palette */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-full max-w-2xl bg-[#0a0c10]/95 border border-white/10 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl"
              onClick={e => e.stopPropagation()}
            >
              
              {/* Search Input */}
              <div className="flex items-center px-4 py-4 border-b border-white/10 bg-white/[0.02]">
                <Search size={20} className="text-slate-400 mr-3" />
                <input 
                  ref={inputRef}
                  type="text" 
                  placeholder="Type a command or search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent border-none outline-none text-lg text-white placeholder-slate-500 font-medium"
                />
                <div className="flex items-center gap-1">
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/10 text-slate-400 border border-white/5">ESC</span>
                </div>
              </div>

              {/* Results */}
              <div className="max-h-[60vh] overflow-y-auto scrollbar-hide p-2">
                {Object.keys(groupedCommands).length === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-slate-500">
                    <Command size={32} className="mb-4 opacity-50" />
                    <p>No results found for "{searchQuery}"</p>
                  </div>
                ) : (
                  Object.entries(groupedCommands).map(([category, cmds]) => (
                    <div key={category} className="mb-4 last:mb-0">
                      <h3 className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{category}</h3>
                      {cmds.map((cmd) => (
                        <button
                          key={cmd.id}
                          onClick={() => handleSelect(cmd.view)}
                          className="w-full flex items-center justify-between px-3 py-3 rounded-xl hover:bg-white/10 transition-colors text-left group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="text-slate-400 group-hover:text-cyan-400 transition-colors">
                              {cmd.icon}
                            </div>
                            <span className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">
                              {cmd.title}
                            </span>
                          </div>
                          <ChevronRight size={14} className="text-slate-600 group-hover:text-slate-400 opacity-0 group-hover:opacity-100 transition-all" />
                        </button>
                      ))}
                    </div>
                  ))
                )}
              </div>
              
              {/* Footer */}
              <div className="px-4 py-3 bg-white/[0.02] border-t border-white/10 flex items-center justify-between text-xs text-slate-500 font-medium">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1"><kbd className="bg-white/10 px-1.5 py-0.5 rounded">↑</kbd> <kbd className="bg-white/10 px-1.5 py-0.5 rounded">↓</kbd> to navigate</span>
                  <span className="flex items-center gap-1"><kbd className="bg-white/10 px-1.5 py-0.5 rounded">↵</kbd> to select</span>
                </div>
                <span>Study OS Command Menu</span>
              </div>

            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
