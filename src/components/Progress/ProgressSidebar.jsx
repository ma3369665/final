import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Bot,
  Clock,
  Gift,
  Heart,
  Sparkles,
  Trophy,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Section definitions                                                */
/* ------------------------------------------------------------------ */

const SECTIONS = [
  { id: 'hero', label: 'Hero', icon: Sparkles, desc: 'Overview & stats' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, desc: 'Performance data' },
  { id: 'ai', label: 'AI', icon: Bot, desc: 'Smart insights' },
  { id: 'pet', label: 'Pet Companion', icon: Heart, desc: 'Bond & evolve your pet' },
  { id: 'achievements', label: 'Achievements', icon: Trophy, desc: 'Earned badges' },
  { id: 'timeline', label: 'Timeline', icon: Clock, desc: 'Activity history' },
  { id: 'rewards', label: 'Rewards', icon: Gift, desc: 'Claim rewards' },
];

export { SECTIONS };

/* ------------------------------------------------------------------ */
/*  Component — matches CommunitySidebar style exactly                  */
/* ------------------------------------------------------------------ */

export default function ProgressSidebar({ activeSection, onSectionChange }) {
  return (
    <div className="w-full lg:w-72 lg:h-full flex flex-col gap-4 shrink-0 transition-all duration-300 min-h-0">
      <div 
        className="bg-[#0a0c10]/70 backdrop-blur-3xl border border-white/10 rounded-2xl lg:rounded-[32px] p-2 lg:p-5 flex flex-row lg:flex-col gap-2 shadow-[0_0_40px_rgba(0,0,0,0.3)] ring-1 ring-white/5 overflow-x-auto lg:overflow-y-auto custom-scrollbar relative lg:flex-1 lg:min-h-0"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style dangerouslySetInnerHTML={{__html: `\n          div::-webkit-scrollbar { display: none; }\n        `}} />
        <h2 className="hidden lg:block text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-2 px-2">Navigation</h2>

        {SECTIONS.map((section) => {
          const isActive = activeSection === section.id;
          const Icon = section.icon;

          return (
            <button
              key={section.id}
              onClick={() => onSectionChange(section.id)}
              title={`${section.label} - ${section.desc}`}
              className={`flex items-center gap-3 lg:gap-4 w-auto lg:w-full shrink-0 text-left p-3 lg:p-4 rounded-2xl transition-all relative group ${isActive ? 'text-white' : 'text-white/40 hover:text-white/80'}`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabProgress"
                  className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-cyan-500/5 border border-emerald-500/30 rounded-2xl shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]"
                />
              )}

              <div className={`relative z-10 p-2 rounded-xl transition-colors ${isActive ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-white/5 group-hover:bg-white/10'}`}>
                <Icon size={18} className={isActive ? "fill-current" : ""} />
              </div>

              <div className="flex flex-col relative z-10 min-w-0">
                <span className={`text-sm font-bold tracking-wide pr-2 lg:pr-0 truncate`}>
                  {section.label}
                </span>
                <span className="hidden lg:inline text-[10px] font-medium opacity-60 truncate">
                  {section.desc}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Progress indicator widget — matches Community "Live Pulse" position */}
      <div className="hidden lg:flex bg-[#0a0c10]/70 backdrop-blur-3xl border border-white/10 rounded-[32px] p-6 flex-1 flex-col shadow-[0_0_40px_rgba(0,0,0,0.3)] ring-1 ring-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[40px] pointer-events-none transition-opacity group-hover:opacity-50" />

        <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-6 relative z-10">Sections</h3>

        <div className="flex flex-col gap-2 relative z-10">
          {SECTIONS.map((section, i) => {
            const isActive = activeSection === section.id;
            const isPast = SECTIONS.findIndex((s) => s.id === activeSection) > i;

            return (
              <div key={section.id} className="flex items-center gap-3">
                <div className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]'
                    : isPast
                      ? 'bg-emerald-500/40'
                      : 'bg-white/10'
                }`} />
                <span className={`text-xs font-medium transition-colors duration-200 ${
                  isActive ? 'text-white' : 'text-white/30'
                }`}>
                  {section.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Progress bar */}
        <div className="mt-auto pt-4 relative z-10">
          <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 shadow-[0_0_8px_rgba(16,185,129,0.4)]"
              animate={{ width: `${((SECTIONS.findIndex((s) => s.id === activeSection) + 1) / SECTIONS.length) * 100}%` }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
          </div>
          <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest text-center mt-1.5">
            {SECTIONS.findIndex((s) => s.id === activeSection) + 1} / {SECTIONS.length}
          </p>
        </div>
      </div>
    </div>
  );
}
