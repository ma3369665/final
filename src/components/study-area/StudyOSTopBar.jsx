import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Sparkles, Timer, Focus, Target, Play, Pause, RotateCcw, User, Settings, LogOut, Menu } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

import { useStudyStore } from '../../store/useStudyStore';
import { useGamificationStore } from '../../store/useGamificationStore';
import useCommunityStore from '../../store/useCommunityStore';

export default function StudyOSTopBar({ isCopilotOpen, setIsCopilotOpen, setIsCommandPaletteOpen, activeView }) {
  const { focusMode, startFocusTimer, pauseFocusTimer, resetFocusTimer, toggleFocusMode, maximizedView, setMaximizedView } = useStudyStore();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  const xp = useGamificationStore(state => state.xp) || 0;
  const level = useGamificationStore(state => state.level) || Math.floor(xp / 1000) + 1;
  const currentUser = useCommunityStore(state => state.currentUser);
  
  const notificationsRef = useRef(null);
  const profileRef = useRef(null);

  // Click outside listener for dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-20 w-full flex items-center justify-between px-8 shrink-0 relative z-20">
      
      {/* Global Minimize / Maximize (3 Lines Hamburger Menu) */}
      <button 
        onClick={() => setMaximizedView(maximizedView ? null : (activeView || 'dashboard'))}
        className={`w-11 h-11 border rounded-2xl flex items-center justify-center transition-all shadow-lg shrink-0 mr-4 ${
          maximizedView 
            ? 'bg-fuchsia-500/20 border-fuchsia-500/35 text-fuchsia-400 ring-1 ring-fuchsia-500/20' 
            : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 text-slate-400 hover:text-white'
        }`}
        title={maximizedView ? "Minimize Workspace View (Show Sidebar)" : "Maximize Workspace View (Hide Sidebar)"}
      >
        <Menu size={18} />
      </button>

      {/* Search Bar (Command Palette Trigger) */}
      <div className="flex-1 max-w-md lg:max-w-xl min-w-[44px] md:min-w-[160px]">
        <div 
          onClick={() => setIsCommandPaletteOpen(true)}
          className="w-full h-11 bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 rounded-full flex items-center justify-center md:justify-start px-3 md:px-4 gap-2 md:gap-3 cursor-pointer transition-all shadow-inner group"
        >
          <Search size={16} className="text-slate-500 group-hover:text-slate-300 transition-colors shrink-0" />
          <span className="hidden md:inline flex-1 text-sm text-slate-500 font-medium group-hover:text-slate-300 transition-colors truncate whitespace-nowrap">Search notes, tasks, teams...</span>
          <div className="hidden lg:flex items-center gap-1 shrink-0">
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-black/40 text-slate-400 border border-white/10">⌘</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-black/40 text-slate-400 border border-white/10">K</span>
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 lg:gap-4 ml-2 md:ml-6 shrink-0">
        
        {/* Quick Tools */}
        <div className="flex items-center gap-1 md:gap-2 bg-white/5 border border-white/10 rounded-full p-1 shadow-inner">
          <button 
            onClick={toggleFocusMode}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors" 
            title="Focus Mode"
          >
            <Focus size={16} />
          </button>
          
          {/* Pomodoro Timer Toggle */}
          <div className="flex items-center bg-white/5 rounded-full pl-2 md:pl-3 pr-1 py-1 gap-1.5 md:gap-2">
            <span className={`font-mono text-xs md:text-sm font-bold tracking-widest ${focusMode.isRunning ? 'text-emerald-400' : 'text-slate-300'}`}>
              {formatTime(focusMode.timeLeft)}
            </span>
            <div className="flex items-center gap-1">
              <button 
                onClick={focusMode.isRunning ? pauseFocusTimer : startFocusTimer} 
                className={`w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors ${focusMode.isRunning ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:text-white'}`}
              >
                {focusMode.isRunning ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
              </button>
              <button onClick={resetFocusTimer} className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white transition-colors">
                <RotateCcw size={12} />
              </button>
            </div>
          </div>

          {/* Notifications */}
          <div className="relative ml-1" ref={notificationsRef}>
            <button 
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors relative ${isNotificationsOpen ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/10'}`} 
              title="Notifications"
            >
              <Bell size={16} />
              <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-fuchsia-500 rounded-full" />
            </button>

            <AnimatePresence>
              {isNotificationsOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="absolute top-12 right-0 w-80 bg-[#0a0c10]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
                >
                  <div className="p-4 border-b border-white/10 bg-white/[0.02]">
                    <h3 className="font-bold text-white text-sm">Notifications</h3>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto scrollbar-hide">
                    <div className="p-4 hover:bg-white/5 cursor-pointer border-b border-white/5 transition-colors">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center shrink-0"><Sparkles size={14} /></div>
                        <div>
                          <p className="text-sm text-slate-200">Your AI Mind Map for <span className="font-bold text-white">Biology 101</span> is ready.</p>
                          <span className="text-[10px] text-slate-500 font-medium">Just now</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 hover:bg-white/5 cursor-pointer border-b border-white/5 transition-colors">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0"><Target size={14} /></div>
                        <div>
                          <p className="text-sm text-slate-200">You achieved your daily task goal!</p>
                          <span className="text-[10px] text-slate-500 font-medium">2 hours ago</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-2 border-t border-white/10 bg-white/[0.02] text-center">
                    <button className="text-xs font-bold text-indigo-400 hover:text-indigo-300">Mark all as read</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Level / XP Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <div 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className={`h-11 border rounded-full flex items-center px-2 pr-4 gap-3 shadow-inner cursor-pointer transition-colors ${isProfileOpen ? 'bg-white/10 border-white/20' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-white shadow-lg shrink-0">
              <Target size={14} />
            </div>
            <div className="flex flex-col justify-center leading-none">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Level {level}</span>
              <span className="text-xs font-bold text-white mt-0.5">{xp.toLocaleString()} XP</span>
            </div>
          </div>

          <AnimatePresence>
            {isProfileOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="absolute top-14 right-0 w-64 bg-[#0a0c10]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 p-2"
              >
                <div className="p-3 mb-2 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 border-2 border-white/20 flex items-center justify-center shadow-lg shrink-0">
                    <span className="font-bold text-white text-sm">
                      {currentUser?.name ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'EX'}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{currentUser?.name || 'Explorer'}</h4>
                    <p className="text-[10px] text-slate-500">Pro Plan</p>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors">
                    <User size={14} className="text-slate-400" /> My Profile
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors">
                    <Settings size={14} className="text-slate-400" /> Preferences
                  </button>
                </div>
                
                <div className="mt-2 pt-2 border-t border-white/10">
                  <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                    <LogOut size={14} /> Log out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* AI Copilot Toggle */}
        <button 
          onClick={() => setIsCopilotOpen(!isCopilotOpen)}
          className={`h-11 px-5 rounded-full flex items-center gap-2 font-bold text-sm transition-all shadow-lg ${
            isCopilotOpen 
              ? 'bg-fuchsia-500 text-white shadow-fuchsia-500/25 scale-105' 
              : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Sparkles size={16} className={isCopilotOpen ? 'animate-pulse' : ''} />
          Copilot
        </button>

      </div>
    </div>
  );
}
