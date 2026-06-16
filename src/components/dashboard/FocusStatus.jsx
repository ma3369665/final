import React from 'react';
import { useStudyStore } from '../../store/useStudyStore';
import { Play, Pause, Focus, Clock, BookOpen, ChevronRight, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function FocusStatus() {
  const { focusMode, startFocusTimer, pauseFocusTimer } = useStudyStore();
  const navigate = useNavigate();

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const dailyTarget = 120; // 2 hours
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySessions = focusMode.history.filter(h => h.date && h.date.startsWith(todayStr) && h.type === 'work');
  const currentFocusMinutes = Math.floor(todaySessions.reduce((acc, curr) => acc + curr.duration, 0) / 60);
  const pct = Math.min(100, Math.round((currentFocusMinutes / dailyTarget) * 100));

  // SVG ring math
  const ringR = 20;
  const ringCirc = 2 * Math.PI * ringR;

  return (
    <div className="w-full h-full glass-premium noise-overlay rounded-3xl p-6 flex flex-col relative overflow-hidden group/focus">
      {/* Ambient glows */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-cyan-500/8 blur-[100px] rounded-full pointer-events-none group-hover/focus:bg-cyan-500/12 transition-all duration-1000" />
      <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-emerald-500/5 blur-[80px] rounded-full pointer-events-none" />
      
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div>
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <Focus size={16} className="text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" /> Focus & Study Status
          </h3>
        </div>
        <button 
          onClick={() => navigate('/study')}
          className="text-[10px] uppercase tracking-widest font-bold text-cyan-400 hover:text-cyan-300 transition-all flex items-center gap-1 bg-cyan-400/10 hover:bg-cyan-400/20 px-3 py-1.5 rounded-full border border-cyan-400/20 hover:border-cyan-400/40 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)]"
        >
          Open Workspace <ChevronRight size={12} />
        </button>
      </div>

      <div className="flex-1 flex gap-6 relative z-10">
        {/* Timer UI */}
        <div className="flex flex-col items-center justify-center bg-black/40 border border-white/[0.07] hover:border-white/15 rounded-2xl p-6 flex-1 transition-all group/timer relative overflow-hidden">
          {/* Timer inner ambient */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-emerald-500/5 opacity-0 group-hover/timer:opacity-100 transition-opacity duration-700 pointer-events-none" />
          
          {/* Animated countdown */}
          <div className="text-5xl font-black font-mono tracking-tighter mb-2 relative z-10">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-cyan-200 to-cyan-400 drop-shadow-[0_0_20px_rgba(34,211,238,0.4)]">
              {formatTime(focusMode.timeLeft)}
            </span>
          </div>

          {/* Status indicator */}
          <div className="flex items-center gap-2 mb-5 relative z-10">
            <div className={`w-1.5 h-1.5 rounded-full ${focusMode.isRunning ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)] animate-pulse' : 'bg-white/20'}`} />
            <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">
              {focusMode.isRunning ? (focusMode.isBreak ? 'Recovery Mode' : 'Flow State Active') : 'System Idle'}
            </span>
          </div>

          <button 
            onClick={focusMode.isRunning ? pauseFocusTimer : startFocusTimer}
            className={`relative z-10 flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
              focusMode.isRunning 
                ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border border-amber-500/30 hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]' 
                : 'bg-gradient-to-r from-emerald-600 to-cyan-600 text-white hover:from-emerald-500 hover:to-cyan-500 shadow-[0_0_20px_rgba(52,211,153,0.3)] hover:shadow-[0_0_30px_rgba(52,211,153,0.5)] border border-emerald-500/30'
            }`}
          >
            {focusMode.isRunning ? <Pause size={16} /> : <Play size={16} />}
            {focusMode.isRunning ? 'Pause Session' : 'Engage Focus'}
          </button>
        </div>

        {/* Stats & History */}
        <div className="flex flex-col gap-4 flex-1">
          {/* Daily Target Ring */}
          <div className="bg-black/40 border border-white/[0.07] hover:border-white/15 rounded-2xl p-4 flex gap-4 items-center group/ring transition-all">
            <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 48 48">
                {/* Track */}
                <circle cx="24" cy="24" r={ringR} stroke="rgba(255,255,255,0.05)" strokeWidth="5" fill="none" />
                {/* Glow ring */}
                <circle cx="24" cy="24" r={ringR} stroke="rgba(34,211,238,0.08)" strokeWidth="8" fill="none" />
                {/* Animated progress */}
                <motion.circle
                  cx="24" cy="24" r={ringR}
                  stroke="url(#focusGrad)"
                  strokeWidth="5" fill="none" strokeLinecap="round"
                  initial={{ strokeDasharray: ringCirc, strokeDashoffset: ringCirc }}
                  animate={{ strokeDashoffset: ringCirc - (ringCirc * pct) / 100 }}
                  transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                  style={{ filter: 'drop-shadow(0 0 6px rgba(34,211,238,0.7))' }}
                />
                <defs>
                  <linearGradient id="focusGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
              </svg>
              <Clock size={14} className="text-cyan-400 absolute group-hover/ring:scale-110 transition-transform" />
            </div>
            <div>
              <p className="text-sm font-bold text-white group-hover/ring:text-cyan-200 transition-colors">Daily Focus Target</p>
              <p className="text-xs text-white/40 font-medium">
                <span className="text-cyan-400 font-bold">{currentFocusMinutes}m</span> / {dailyTarget}m — {pct}% complete
              </p>
            </div>
          </div>

          {/* Session History */}
          <div className="flex-1 bg-black/40 border border-white/[0.07] rounded-2xl p-4 overflow-y-auto thin-scroll">
            <h4 className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Zap size={10} className="text-yellow-400" /> Session History
            </h4>
            <div className="space-y-2">
              {focusMode.history.filter(h => h.type === 'work').slice(0, 5).length === 0 ? (
                <div className="text-xs text-white/20 italic text-center py-4">No sessions logged yet.</div>
              ) : (
                focusMode.history.filter(h => h.type === 'work').slice(0, 5).map((session, idx) => (
                  <motion.div 
                    key={idx} 
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.07 }}
                    className="flex items-center justify-between text-xs p-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 transition-all group/session"
                  >
                    <div className="flex items-center gap-2 text-white/60 group-hover/session:text-white transition-colors">
                      <BookOpen size={12} className="text-emerald-400 group-hover/session:scale-110 transition-transform" /> Focus Session
                    </div>
                    <span className="text-emerald-400 font-black">{Math.floor(session.duration / 60)}m</span>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

