import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, FileText, BrainCircuit, Target, Users, Settings, ChevronDown, Plus, Sparkles, Folder, File, Headphones, Clock, Share2, Flame, X } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

export default function StudyOSSidebar({ activeWorkspace, activeView, setActiveView }) {
  const { focusMode, customNotebooks, addCustomNotebook } = useStudyStore();
  const [expandedSections, setExpandedSections] = useState({
    notebooks: true,
    tools: true
  });

  // Modern Toast & Modal States
  const [toastMessage, setToastMessage] = useState(null);
  const [isCreateNotebookOpen, setIsCreateNotebookOpen] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const navItemClass = (viewId) => `
    flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer w-full
    ${activeView === viewId ? 'bg-white/10 text-white shadow-inner' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}
  `;

  return (
    <div className="w-[280px] h-full bg-[#050505] flex flex-col shrink-0 z-20 font-sans">
      
      {/* Workspace Header */}
      <div className="h-20 px-6 flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-sm font-bold text-white uppercase tracking-wider capitalize">{activeWorkspace}</h2>
          <p className="text-[11px] text-slate-500 font-medium">Free Plan</p>
        </div>
        <button 
          onClick={() => triggerToast('Workspace Settings panel coming soon!')}
          className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
        >
          <Settings size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide px-3 pb-6 flex flex-col gap-6">
        
        {/* Core Nav */}
        <div className="space-y-1">
          <button onClick={() => setActiveView('dashboard')} className={navItemClass('dashboard')}>
            <LayoutDashboard size={18} className={activeView === 'dashboard' ? 'text-indigo-400' : ''} />
            Dashboard
          </button>
          <button onClick={() => setActiveView('mission')} className={navItemClass('mission')}>
            <Target size={18} className={activeView === 'mission' ? 'text-emerald-400' : ''} />
            Mission Control
          </button>
          <button onClick={() => setActiveView('community')} className={navItemClass('community')}>
            <Users size={18} className={activeView === 'community' ? 'text-fuchsia-400' : ''} />
            Community & Teams
          </button>
          <button onClick={() => setActiveView('drive')} className={navItemClass('drive')}>
            <Folder size={18} className={activeView === 'drive' ? 'text-cyan-400' : ''} />
            Knowledge Drive
          </button>
        </div>

        {/* Notebooks (Notion Clone Section) */}
        <div>
          <div 
            onClick={() => toggleSection('notebooks')}
            className="flex items-center justify-between px-3 py-1 mb-1 cursor-pointer group"
          >
            <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider group-hover:text-slate-400 transition-colors">Notebooks</h3>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={(e) => { e.stopPropagation(); setIsCreateNotebookOpen(true); }}
                className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
          {expandedSections.notebooks && (
            <div className="space-y-0.5 ml-1">
              {customNotebooks.map(nb => {
                return (
                  <button key={nb.id} onClick={() => setActiveView(nb.id)} className={navItemClass(nb.id)}>
                    <span className="text-base shrink-0 w-5 h-5 flex items-center justify-center">
                      {typeof nb.icon === 'string' && (nb.icon.startsWith('data:image') || nb.icon.startsWith('http')) ? (
                        <img src={nb.icon} alt="" className="w-5 h-5 object-cover rounded" />
                      ) : (
                        nb.icon
                      )}
                    </span>
                    <span className="truncate">{nb.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Study Tools (AI Hub) */}
        <div>
          <div 
            onClick={() => toggleSection('tools')}
            className="flex items-center justify-between px-3 py-1 mb-1 cursor-pointer group"
          >
            <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider group-hover:text-slate-400 transition-colors">AI Study Tools</h3>
          </div>
          {expandedSections.tools && (
            <div className="space-y-0.5 ml-1">
              <button onClick={() => setActiveView('tools_audio')} className={navItemClass('tools_audio')}>
                <Headphones size={16} className="text-purple-400" />
                <span className="truncate">Audio Overviews</span>
              </button>
              <button onClick={() => setActiveView('tools_quiz')} className={navItemClass('tools_quiz')}>
                <BrainCircuit size={16} className="text-emerald-400" />
                <span className="truncate">Flashcards & Quizzes</span>
              </button>
              <button onClick={() => setActiveView('tools_mindmap')} className={navItemClass('tools_mindmap')}>
                <Share2 size={16} className="text-orange-400" />
                <span className="truncate">AI Mind Maps</span>
              </button>
              <button onClick={() => setActiveView('tools_tutor')} className={navItemClass('tools_tutor')}>
                <Sparkles size={16} className="text-fuchsia-400" />
                <span className="truncate">AI Tutor Room</span>
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Session Counter Footer */}
      <div className="px-4 py-4 border-t border-white/5 shrink-0">
        <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
          focusMode.isRunning ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-white/[0.02]'
        }`}>
          <div className="relative">
            <Flame size={18} className={focusMode.isRunning ? 'text-emerald-400' : 'text-slate-500'} />
            {focusMode.isRunning && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Sessions Today</span>
            <span className={`text-sm font-black ${focusMode.isRunning ? 'text-emerald-400' : 'text-white'}`}>
              {focusMode.sessionsCompleted} completed
            </span>
          </div>
        </div>
      </div>

      {/* Create New Notebook Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isCreateNotebookOpen && (
            <div className="fixed inset-0 z-[700] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <FileText size={20} className="text-indigo-400" /> Create New Notebook
                  </h3>
                  <button onClick={() => setIsCreateNotebookOpen(false)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-300">Notebook Name</label>
                  <input 
                    type="text" 
                    value={newNotebookName}
                    onChange={(e) => setNewNotebookName(e.target.value)}
                    placeholder="e.g., Organic Chemistry, Capstone Notes..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 transition-colors shadow-inner"
                    autoFocus
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
                  <button 
                    onClick={() => setIsCreateNotebookOpen(false)}
                    className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all text-xs"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={async () => {
                      if (newNotebookName.trim()) {
                        const newId = `notes_${Date.now()}`;
                        try {
                          const created = await addCustomNotebook({
                            id: newId,
                            label: newNotebookName.trim(),
                            icon: '📝',
                            coverImage: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&q=80&w=2000',
                            tags: [{ id: 't1', label: 'New Notes', color: 'emerald' }],
                            folderName: 'Workspace',
                            blocks: [
                              { id: Date.now() + '-1', type: 'h2', content: newNotebookName.trim() },
                              { id: Date.now() + '-2', type: 'text', content: '' }
                            ]
                          });
                          if (created && created.id) {
                            setActiveView(created.id);
                          } else {
                            setActiveView(newId);
                          }
                          setNewNotebookName('');
                          setIsCreateNotebookOpen(false);
                          triggerToast("New notebook created successfully!");
                        } catch (err) {
                          triggerToast("Failed to create notebook.");
                        }
                      }
                    }}
                    disabled={!newNotebookName.trim()}
                    className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all text-xs"
                  >
                    Create Notebook
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* Modern Toast Notification */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="fixed bottom-8 right-8 z-[800] bg-slate-900/95 backdrop-blur-xl border border-indigo-500/30 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 ring-1 ring-white/10"
            >
              <div className="w-8 h-8 bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 shadow-inner rounded-xl">
                <Sparkles size={16} />
              </div>
              <span className="text-xs font-bold text-white">{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

    </div>
  );
}
