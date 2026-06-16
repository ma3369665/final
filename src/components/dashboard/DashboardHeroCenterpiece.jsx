import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, Play, ChevronRight, Zap, Trophy, Sparkles, CheckCircle2, Crown, Flame } from 'lucide-react';
import { useGamificationStore, getStageForGrowth, getStageProgress, getGrowthToNextStage } from '../../store/useGamificationStore';
import { useStudyStore } from '../../store/useStudyStore';
import { MOOD_FILTERS } from '../../constants/petConstants';

export default function DashboardHeroCenterpiece() {
  const { pet, xp, streak, level, petName } = useGamificationStore();
  const { tasks, setMaximizedView, startFocusTimer } = useStudyStore();

  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTilt({
      x: (e.clientX - rect.left - rect.width / 2) / 10,
      y: (e.clientY - rect.top - rect.height / 2) / 10,
    });
  };
  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  const stageInfo = getStageForGrowth(pet.growth);
  const growthPercent = getStageProgress(pet.growth);
  const xpToNext = getGrowthToNextStage(pet.growth);
  const petMood = pet.mood || 'happy';

  // Determine Mission Status
  const incompleteTasks = tasks.filter(t => !t.completed && t.status !== 'done');
  const highPriority = incompleteTasks.find(t => t.priority === 'Urgent' || t.priority === 'High' || t.priority === 'high') || incompleteTasks[0];
  const currentObjective = highPriority?.title || 'No active missions. You are all caught up!';
  const xpReward = highPriority?.xp || 20;
  
  const totalTasks = tasks.length || 1; // avoid division by zero
  const completedCount = tasks.filter(t => t.completed || t.status === 'done').length;
  const dailyProgress = Math.round((completedCount / totalTasks) * 100);

  const petImageSrc = '/assets/pet/onboarding/fox-greeting.png';
  const moodFilter = MOOD_FILTERS?.[petMood] || 'saturate(100%)';

  return (
    <div className="w-full relative rounded-[2.5rem] overflow-hidden border border-white/10 bg-slate-900/40 backdrop-blur-3xl shadow-2xl p-8 lg:p-12 group">
      {/* Background Ambient Effects */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none group-hover:opacity-100 opacity-60 transition-opacity duration-1000" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none group-hover:opacity-100 opacity-60 transition-opacity duration-1000" />
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay" />

      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-12 lg:gap-8">
        
        {/* Left Side: Mission Control Center */}
        <div className="flex-1 flex flex-col w-full">
          <div className="flex items-center gap-3 mb-6">
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-widest rounded-lg border border-emerald-500/30 shadow-[0_0_15px_rgba(52,211,153,0.3)]">
              Daily Focus Mission
            </span>
            <span className="text-white/40 text-xs font-bold uppercase tracking-widest">
              Objective Active
            </span>
          </div>

          <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight mb-4 drop-shadow-xl">
            {currentObjective}
          </h1>

          <div className="flex flex-wrap items-center gap-6 mb-10">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shadow-inner">
                <Zap size={20} className="text-amber-400" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-white/50 uppercase font-bold tracking-widest">Reward</span>
                <span className="text-lg font-black text-amber-400">+{highPriority ? xpReward : 0} XP</span>
              </div>
            </div>

            <div className="w-px h-10 bg-white/10 hidden sm:block" />

            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shadow-inner">
                <Target size={20} className="text-blue-400" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-white/50 uppercase font-bold tracking-widest">Remaining</span>
                <span className="text-lg font-black text-blue-400">{incompleteTasks.length} Tasks</span>
              </div>
            </div>

            <div className="w-px h-10 bg-white/10 hidden sm:block" />

            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-inner">
                <CheckCircle2 size={20} className="text-emerald-400" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-white/50 uppercase font-bold tracking-widest">Progress</span>
                <span className="text-lg font-black text-emerald-400">{dailyProgress}%</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setMaximizedView('focus');
                startFocusTimer();
              }}
              className="group relative px-8 py-4 bg-white text-black hover:text-white hover:bg-transparent overflow-hidden rounded-2xl font-black text-sm uppercase tracking-widest transition-all duration-300 shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:shadow-[0_0_40px_rgba(52,211,153,0.4)]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
              <span className="flex items-center gap-2 relative z-10">
                <Play fill="currentColor" size={16} /> Continue Session
              </span>
            </button>
            <button 
              onClick={() => {
                document.getElementById('mission-control-overview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="px-6 py-4 rounded-2xl border border-white/10 text-white/70 hover:text-white hover:bg-white/5 font-bold text-sm transition-all flex items-center gap-2"
            >
              View All <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Right Side: Holographic Assistant */}
        <div 
          className="w-full lg:w-[450px] shrink-0 relative flex flex-col items-center"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Milestone Strip */}
          <div className="w-full flex justify-between items-center px-4 mb-4 relative z-20">
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/5 shadow-lg">
              <Flame size={14} className="text-orange-500" />
              <span className="text-xs font-bold text-white">{streak} Day Streak</span>
            </div>
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/5 shadow-lg">
              <Crown size={14} className="text-yellow-400" />
              <span className="text-xs font-bold text-white">Level {level}</span>
            </div>
          </div>

          <div 
            className="relative w-72 h-72 flex items-center justify-center"
            style={{ perspective: 1200 }}
          >
            {/* Holographic Base Glow */}
            <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/20 to-transparent rounded-full blur-[40px] mix-blend-screen pointer-events-none" />
            
            {/* 3D Base Platform */}
            <div 
              className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-48 h-12 bg-black/80 rounded-[100%] blur-[8px] animate-shadow-pulse pointer-events-none border border-emerald-500/20" 
              style={{ transform: `rotateX(70deg) translateZ(-40px)` }} 
            />

            {/* Circular XP Ring */}
            <div 
              className="absolute inset-0 pointer-events-none flex items-center justify-center scale-110" 
              style={{ transform: `rotateX(${-tilt.y}deg) rotateY(${tilt.x}deg)`, transformStyle: 'preserve-3d', transition: 'transform 0.1s ease-out' }}
            >
              <svg className="w-full h-full -rotate-90 opacity-80 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="46" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                <motion.circle 
                  cx="50" cy="50" r="46" fill="transparent" stroke="url(#emerald-gradient)" strokeWidth="2"
                  strokeDasharray={289} strokeDashoffset={289 - (289 * growthPercent) / 100}
                  strokeLinecap="round" transition={{ duration: 1.5, ease: "easeOut" }}
                />
                <defs>
                  <linearGradient id="emerald-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* Orbiting Particles */}
            <div className="absolute inset-0 animate-spin-slow pointer-events-none" style={{ animationDuration: '10s' }}>
              <div className="absolute top-4 left-1/2 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
            </div>
            <div className="absolute inset-0 animate-spin-slow-reverse pointer-events-none" style={{ animationDuration: '15s' }}>
              <div className="absolute bottom-8 right-8 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
            </div>

            {/* Mascot Character */}
            <div 
              className="w-full h-full flex items-center justify-center relative z-10 animate-float-character"
              style={{ transform: `rotateX(${-tilt.y * 1.5}deg) rotateY(${tilt.x * 1.5}deg)`, transformStyle: 'preserve-3d', transition: 'transform 0.1s ease-out' }}
            >
              <span className="relative flex items-center justify-center w-full h-full" style={{ transform: `translateZ(50px) scale(${stageInfo.scale || 1})` }}>
                <img 
                  src={petImageSrc} 
                  alt={petName} 
                  className="w-48 h-48 object-contain drop-shadow-[0_20px_20px_rgba(0,0,0,0.5)]"
                  style={{ filter: `contrast(1.05) saturate(1.1) ${moodFilter}` }} 
                />
              </span>
            </div>
          </div>

          {/* Motivational Text / Next Reward */}
          <div className="mt-6 flex flex-col items-center justify-center text-center relative z-20">
            <h3 className="text-white font-bold text-sm flex items-center gap-2 mb-1">
              <Sparkles size={14} className="text-emerald-400" />
              Assistant {petName}
            </h3>
            <p className="text-[11px] text-white/50 uppercase tracking-widest font-bold">
              You're <span className="text-emerald-400">{xpToNext} XP</span> away from Stage {stageInfo.stage + 1}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
