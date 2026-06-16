import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Calendar,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

const SOURCE_ICONS = {
  focus: Target,
  tasks: BookOpen,
  goals: Sparkles,
  community: Users,
};

const SOURCE_COLORS = {
  focus: 'from-emerald-500 to-emerald-400',
  tasks: 'from-cyan-500 to-cyan-400',
  goals: 'from-violet-500 to-purple-400',
  community: 'from-amber-500 to-orange-400',
};

const SOURCE_GLOWS = {
  focus: 'shadow-[0_0_15px_rgba(52,211,153,0.3)]',
  tasks: 'shadow-[0_0_15px_rgba(34,211,238,0.3)]',
  goals: 'shadow-[0_0_15px_rgba(139,92,246,0.3)]',
  community: 'shadow-[0_0_15px_rgba(245,158,11,0.3)]',
};

export default function XPSection({ data }) {
  if (!data) return null;

  const {
    current,
    level,
    levelProgress = 0,
    xpToNextLevel,
    weeklyGain,
    sources = [],
  } = data;

  const maxSource = Math.max(...sources.map((s) => s.amount), 1);

  return (
    <motion.section
      aria-label="XP section"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      data-section="xp"
      className="w-full relative rounded-[2rem] p-6 lg:p-8 overflow-hidden group"
    >
      {/* Aurora Background for inner component */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-emerald-500/15 transition-colors duration-700" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 blur-[80px] rounded-full pointer-events-none group-hover:bg-cyan-500/15 transition-colors duration-700" />

      <motion.div className="relative z-10 flex flex-col lg:flex-row gap-8 sm:gap-12 items-center">
        <motion.div className="flex-1 space-y-6 min-w-0 w-full">
          <motion.div className="flex flex-wrap items-end justify-between gap-6">
            <motion.div>
              <p className="text-[11px] uppercase tracking-[0.25em] font-black text-white/40 mb-2">
                Operator Level
              </p>
              <motion.div className="flex items-end gap-3">
                <motion.span
                  className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 via-emerald-200 to-cyan-400 leading-none tracking-tight drop-shadow-[0_0_15px_rgba(52,211,153,0.3)]"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                >
                  {level}
                </motion.span>
                <motion.div
                  className="pb-2"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  <span className="text-sm font-bold text-white flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-lg">
                    <Zap size={14} className="text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                    {current.toLocaleString()} <span className="text-white/40">Total XP</span>
                  </span>
                </motion.div>
              </motion.div>
            </motion.div>

            <motion.div
              whileHover={{ y: -2, scale: 1.02 }}
              className="px-5 py-4 rounded-2xl glass-premium border-emerald-500/30 hover:border-emerald-400/50 shadow-[0_4px_20px_rgba(52,211,153,0.15)] transition-all duration-300"
            >
              <p className="text-[10px] uppercase tracking-widest text-emerald-400 font-bold flex items-center gap-1.5 mb-1">
                <TrendingUp size={12} /> This Week
              </p>
              <p className="text-2xl font-black text-white">+{weeklyGain.toLocaleString()}</p>
            </motion.div>
          </motion.div>

          <motion.div className="space-y-3">
            <motion.div className="flex justify-between items-center text-[11px] uppercase tracking-widest font-black">
              <span className="text-white/50">Next Evolution</span>
              <span className="text-cyan-400">{levelProgress}%</span>
            </motion.div>

            <motion.div className="relative h-4 sm:h-4 rounded-full bg-black/50 border border-white/10 overflow-hidden shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)]">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-cyan-400"
                initial={{ width: 0 }}
                animate={{ width: `${levelProgress}%` }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'linear', repeatDelay: 0.8 }}
                />
              </motion.div>
            </motion.div>

            <motion.p
              className="text-xs text-white/50 font-medium flex items-center gap-1.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <Target size={12} className="text-cyan-400" />
              <span className="text-emerald-400 font-black">{xpToNextLevel.toLocaleString()} XP</span> remaining to level {level + 1}
            </motion.p>
          </motion.div>
        </motion.div>

        <motion.div className="lg:w-[45%] shrink-0 space-y-4 w-full">
          <motion.p className="text-[11px] uppercase tracking-widest font-black text-white/40 flex items-center gap-2">
            <Sparkles size={14} className="text-fuchsia-400" /> XP Trajectory
          </motion.p>
          <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {sources.map((source, index) => {
              const Icon = SOURCE_ICONS[source.id] ?? Target;
              const gradient = SOURCE_COLORS[source.id] ?? 'from-emerald-500 to-emerald-400';
              const glow = SOURCE_GLOWS[source.id] ?? 'shadow-[0_0_15px_rgba(52,211,153,0.3)]';
              const pct = Math.round((source.amount / maxSource) * 100);

              return (
                <motion.div
                  key={source.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + index * 0.08 }}
                  className="group relative p-4 rounded-2xl glass-premium hover:-translate-y-0.5 transition-all duration-300"
                >
                  <motion.div className="flex items-center justify-between gap-3 mb-3 relative z-10">
                    <motion.span className="flex items-center gap-3 text-sm font-bold text-white/80">
                      <motion.span className={`w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center transition-all duration-300 group-hover:${glow}`}>
                        <Icon size={16} className="text-white group-hover:scale-110 transition-transform" />
                      </motion.span>
                      {source.label}
                    </motion.span>
                    <span className="text-sm font-black text-white px-2 py-1 bg-white/5 rounded-lg border border-white/10">+{source.amount}</span>
                  </motion.div>
                  <motion.div className="h-1.5 rounded-full bg-black/50 overflow-hidden relative z-10">
                    <motion.div
                      className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: 0.3 + index * 0.1, ease: 'easeOut' }}
                    />
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}
