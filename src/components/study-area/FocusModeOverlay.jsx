import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudyStore } from '../../store/useStudyStore';
import { Play, Pause, RotateCcw, Coffee, Brain, Volume2, VolumeX, CheckCircle, Check, X, ShieldAlert } from 'lucide-react';

const ambientTracks = [
  { id: 'lofi', name: 'Lofi Study Session', genre: 'Chill' },
  { id: 'rain', name: 'Rain & Thunderstorms', genre: 'Nature' },
  { id: 'synth', name: 'Synthwave Focus Loop', genre: 'Cyberpunk' },
  { id: 'forest', name: 'Morning Forest Birds', genre: 'Calm' }
];

export default function FocusModeOverlay() {
  const { 
    focusMode, 
    startFocusTimer, 
    pauseFocusTimer, 
    resetFocusTimer, 
    completeFocusSession,
    toggleFocusMode, 
    setCustomTimes,
    tasks, 
    toggleTaskCompletion 
  } = useStudyStore();

  const [activeTrack, setActiveTrack] = useState(ambientTracks[0]);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [breathingText, setBreathingText] = useState('Inhale');

  // Sync breathing guidance text
  useEffect(() => {
    if (!focusMode.isRunning) return;
    const interval = setInterval(() => {
      setBreathingText(prev => (prev === 'Inhale' ? 'Exhale' : 'Inhale'));
    }, 4000); // 4s inhale, 4s exhale
    return () => clearInterval(interval);
  }, [focusMode.isRunning]);

  const selectedTask = tasks.find(t => t.id === selectedTaskId);
  const activeTasks = tasks.filter(t => !t.completed);

  // Format MM:SS
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Circular progress calculations
  const totalDuration = focusMode.isBreak ? focusMode.customBreakTime : focusMode.customWorkTime;
  const progressPercent = (focusMode.timeLeft / totalDuration) * 100;
  const strokeDashoffset = 283 - (283 * progressPercent) / 100;

  return (
    <div className="fixed inset-0 z-[100] bg-[#050505] text-slate-200 overflow-hidden flex flex-col font-sans">
      {/* Background Orbs */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, -50, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            x: [0, -50, 0],
            y: [0, 50, 0]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px]" 
        />
      </div>

      {/* Header / Exit */}
      <div className="h-20 w-full px-12 flex items-center justify-between z-10 relative">
        <div className="flex items-center gap-2">
          <Brain className="text-emerald-400 animate-pulse" size={24} />
          <span className="font-extrabold text-sm uppercase tracking-widest text-white">Focus Space</span>
        </div>
        <button 
          onClick={toggleFocusMode}
          className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-full border border-white/10 transition-all font-bold text-xs flex items-center gap-2"
        >
          <X size={14} /> Exit Space
        </button>
      </div>

      {/* Main split dashboard layout */}
      <div className="flex-1 w-full max-w-6xl mx-auto px-8 flex flex-col md:flex-row items-center justify-between gap-12 z-10 relative min-h-0 pb-12">
        
        {/* Left pane: Audio & Task selector */}
        <div className="w-full md:w-[360px] flex flex-col gap-6 self-center md:self-auto justify-center">
          
          {/* Active focus task widget */}
          <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 backdrop-blur-2xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Focus Target</h3>
            {selectedTask ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-base font-bold text-white leading-snug">{selectedTask.title}</h4>
                    <span className="text-xs font-bold text-slate-500 mt-1 block uppercase">{selectedTask.tag || 'General'}</span>
                  </div>
                  <button 
                    onClick={() => {
                      toggleTaskCompletion(selectedTaskId);
                      setSelectedTaskId(null);
                    }}
                    className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-colors"
                  >
                    <Check size={16} />
                  </button>
                </div>
                <button 
                  onClick={() => setSelectedTaskId(null)}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 w-fit"
                >
                  Change Target
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-slate-400">Select a task to anchor your focus:</p>
                <div className="max-h-[140px] overflow-y-auto space-y-2 pr-1 scrollbar-hide">
                  {activeTasks.length > 0 ? (
                    activeTasks.map(t => (
                      <button 
                        key={t.id} 
                        onClick={() => setSelectedTaskId(t.id)}
                        className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/5 hover:border-emerald-500/30 hover:bg-white/10 transition-all text-xs font-semibold text-slate-200"
                      >
                        {t.title}
                      </button>
                    ))
                  ) : (
                    <div className="text-xs text-slate-500 italic py-2">No active tasks found in your list.</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Ambient Music Selector */}
          <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 backdrop-blur-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Ambient Soundtrack</h3>
              <button 
                onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isPlayingAudio ? 'bg-indigo-500 text-white animate-pulse' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                {isPlayingAudio ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
            </div>
            
            <div className="space-y-2">
              {ambientTracks.map(track => (
                <button 
                  key={track.id} 
                  onClick={() => {
                    setActiveTrack(track);
                    setIsPlayingAudio(true);
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                    activeTrack.id === track.id 
                      ? 'bg-indigo-500/10 border-indigo-500 text-white font-bold' 
                      : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="text-left">
                    <p className="text-xs font-semibold">{track.name}</p>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-0.5 block">{track.genre}</span>
                  </div>
                  {activeTrack.id === track.id && isPlayingAudio && (
                    <div className="flex items-end gap-0.5 h-3">
                      <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-0.5 bg-indigo-400" />
                      <motion.div animate={{ height: [6, 10, 6] }} transition={{ repeat: Infinity, duration: 0.4 }} className="w-0.5 bg-indigo-400" />
                      <motion.div animate={{ height: [8, 4, 8] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-0.5 bg-indigo-400" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Center/Right pane: The Giant Interactive Timer Circle & Breathing Guide */}
        <div className="flex-1 flex flex-col items-center justify-center gap-12">
          
          {/* Immersive Breathing Orb + Circular Countdown */}
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
            
            {/* The guided breathing orb */}
            <AnimatePresence>
              {focusMode.isRunning && (
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0.2 }}
                  animate={{ 
                    scale: breathingText === 'Inhale' ? [0.95, 1.25, 0.95] : [1.25, 0.95, 1.25],
                    opacity: [0.3, 0.5, 0.3],
                    boxShadow: breathingText === 'Inhale'
                      ? '0 0 60px 10px rgba(16, 185, 129, 0.2)' 
                      : '0 0 60px 10px rgba(99, 102, 241, 0.2)'
                  }}
                  transition={{ 
                    duration: 8, 
                    repeat: Infinity, 
                    ease: "easeInOut"
                  }}
                  className={`absolute inset-6 rounded-full blur-[10px] pointer-events-none transition-colors duration-1000 ${
                    breathingText === 'Inhale' ? 'bg-emerald-500/10' : 'bg-indigo-500/10'
                  }`}
                />
              )}
            </AnimatePresence>

            {/* Circular progress SVG */}
            <svg className="absolute w-full h-full -rotate-90">
              <circle 
                cx="50%" 
                cy="50%" 
                r="45%" 
                className="stroke-white/[0.03] fill-none stroke-[8]" 
              />
              <motion.circle 
                cx="50%" 
                cy="50%" 
                r="45%" 
                className={`fill-none stroke-[8] ${focusMode.isBreak ? 'stroke-indigo-500' : 'stroke-emerald-500'}`}
                strokeDasharray="283"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transition={{ duration: 0.5, ease: "linear" }}
              />
            </svg>

            {/* In-Circle text and timer */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 select-none">
              {focusMode.isBreak ? (
                <div className="flex items-center gap-1 text-xs font-bold tracking-widest text-indigo-400 uppercase">
                  <Coffee size={12} /> Break
                </div>
              ) : (
                <div className="flex items-center gap-1 text-xs font-bold tracking-widest text-emerald-400 uppercase">
                  <Brain size={12} /> Focus
                </div>
              )}
              
              <span className="text-6xl font-black text-white font-mono tracking-tighter drop-shadow-lg">
                {formatTime(focusMode.timeLeft)}
              </span>

              {focusMode.isRunning && (
                <motion.span 
                  key={breathingText}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1"
                >
                  {breathingText}
                </motion.span>
              )}
            </div>

          </div>

          {/* Custom Duration Picker (#15) */}
          {!focusMode.isRunning && (
            <div className="flex flex-col items-center gap-3 bg-white/[0.02] border border-white/10 rounded-2xl p-4 backdrop-blur-xl w-full max-w-md">
              <div className="flex items-center gap-6 w-full">
                <div className="flex-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2 text-center">Work</span>
                  <div className="flex gap-1.5">
                    {[15, 25, 45, 60].map(min => (
                      <button
                        key={min}
                        onClick={() => setCustomTimes(min, focusMode.customBreakTime / 60)}
                        className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                          focusMode.customWorkTime === min * 60
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-inner'
                            : 'bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {min}m
                      </button>
                    ))}
                  </div>
                </div>
                <div className="w-px h-10 bg-white/10" />
                <div className="flex-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2 text-center">Break</span>
                  <div className="flex gap-1.5">
                    {[5, 10, 15].map(min => (
                      <button
                        key={min}
                        onClick={() => setCustomTimes(focusMode.customWorkTime / 60, min)}
                        className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                          focusMode.customBreakTime === min * 60
                            ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shadow-inner'
                            : 'bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {min}m
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-4">
            <button 
              onClick={resetFocusTimer}
              className="w-12 h-12 rounded-full bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all"
              title="Reset Timer"
            >
              <RotateCcw size={18} />
            </button>

            <button 
              onClick={focusMode.isRunning ? pauseFocusTimer : startFocusTimer}
              className={`px-8 h-14 rounded-full font-bold tracking-wide text-sm flex items-center justify-center gap-3 transition-all shadow-xl ${
                focusMode.isRunning 
                  ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-amber-500/10' 
                  : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/25'
              }`}
            >
              {focusMode.isRunning ? (
                <>
                  <Pause size={16} fill="currentColor" /> Pause Focus
                </>
              ) : (
                <>
                  <Play size={16} fill="currentColor" /> Start Focus
                </>
              )}
            </button>

            <button 
              onClick={completeFocusSession}
              className="px-5 h-12 rounded-full bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all text-xs font-bold uppercase tracking-wider"
              title="Skip Session"
            >
              Skip
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
