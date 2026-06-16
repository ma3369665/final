import React from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useGamificationStore } from '../../store/useGamificationStore';
import { Flame, Sparkles, TrendingUp } from 'lucide-react';

export default function WelcomeIdentity() {
  const { user } = useAuthStore();
  const { xp, level: currentLevel, streak, productivityScore } = useGamificationStore();

  const name = user?.name || 'Explorer';
  const profileImage = user?.profileImage || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix';
  
  const xpIntoLevel = xp % 1000;
  const xpProgressPct = Math.round((xpIntoLevel / 1000) * 100);

  const hr = new Date().getHours();
  const greeting = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="w-full h-full flex flex-col justify-between p-6 bg-slate-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl overflow-hidden relative group">
      {/* Background glow effects */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none transition-opacity group-hover:opacity-100 opacity-50" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-500/10 blur-[60px] rounded-full pointer-events-none transition-opacity group-hover:opacity-100 opacity-50" />

      {/* Top Section: Greeting & Profile */}
      <div className="flex items-start justify-between relative z-10">
        <div className="flex gap-4 items-center">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-emerald-500/30 p-1 bg-black/40 shrink-0">
            <img src={profileImage} alt="Profile" className="w-full h-full object-cover rounded-xl" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {greeting}, {name} <Sparkles size={20} className="inline-block text-emerald-400 ml-1 mb-1" />
            </h1>
            <p className="text-sm text-emerald-400/80 font-medium mt-1 flex items-center gap-1.5">
              <Flame size={14} className="text-orange-500" />
              You are on a {streak}-day focus streak. Keep it up!
            </p>
          </div>
        </div>

        {/* Productivity Score */}
        <div className="flex flex-col items-end">
          <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold mb-1">Productivity Score</span>
          <div className="flex items-center gap-2">
            <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              {productivityScore}%
            </span>
            <TrendingUp size={20} className="text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Bottom Section: Level & XP */}
      <div className="mt-6 relative z-10">
        <div className="flex justify-between items-end mb-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-wider rounded-md">
              Level {currentLevel}
            </span>
            <span className="text-xs text-white/50 font-medium">Professional Student</span>
          </div>
          <div className="text-xs font-bold text-white/70">
            {xpIntoLevel} <span className="text-white/30 font-medium">/ 1000 XP</span>
          </div>
        </div>
        <div className="w-full h-2.5 bg-black/40 rounded-full overflow-hidden border border-white/5 relative shadow-inner">
          <div 
            className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full relative"
            style={{ width: `${xpProgressPct}%` }}
          >
            <div className="absolute top-0 right-0 bottom-0 w-10 bg-gradient-to-r from-transparent to-white/30 blur-[2px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
