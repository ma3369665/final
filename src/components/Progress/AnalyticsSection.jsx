import React from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  TrendingUp,
  Zap,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Animation variants                                                 */
/* ------------------------------------------------------------------ */

const fadeUp = {
  hidden: { opacity: 0, y: 24, filter: 'blur(8px)', scale: 0.98 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    scale: 1,
    transition: { delay: i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  }),
};

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

/* ------------------------------------------------------------------ */
/*  Radial progress ring (SVG)                                         */
/* ------------------------------------------------------------------ */

function RadialRing({ value = 0, size = 120, stroke = 8, color = '#34d399' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;

  return (
    <svg width={size} height={size} className="rotate-[-90deg]">
      {/* Background track */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.05)"
        strokeWidth={stroke}
      />
      {/* Progress ring */}
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
        style={{ filter: `drop-shadow(0 0 12px ${color}66)` }}
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Fluid Sparkline (SVG)                                              */
/* ------------------------------------------------------------------ */

function FluidSparkline({ points = [], color = '#22d3ee', height = 100, width = 400 }) {
  if (points.length < 2) return null;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const step = width / (points.length - 1);

  // Smooth curve generation
  const d = points.reduce((acc, v, i, a) => {
    const x = i * step;
    const y = height - ((v - min) / range) * (height - 10) - 5;
    
    if (i === 0) return `M ${x},${y}`;
    
    // Create bezier curve for smoothing
    const prevX = (i - 1) * step;
    const prevY = height - ((a[i - 1] - min) / range) * (height - 10) - 5;
    const cx1 = prevX + (x - prevX) * 0.5;
    const cy1 = prevY;
    const cx2 = prevX + (x - prevX) * 0.5;
    const cy2 = y;
    
    return `${acc} C ${cx1},${cy1} ${cx2},${cy2} ${x},${y}`;
  }, '');

  const areaD = `${d} L ${width},${height} L 0,${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height="100%"
      className="overflow-visible preserve-3d"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={`spark-fill-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`spark-stroke-${color.replace('#', '')}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity="0.6" />
          <stop offset="50%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor={color} stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <motion.path
        d={areaD}
        fill={`url(#spark-fill-${color.replace('#', '')})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.6 }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke={`url(#spark-stroke-${color.replace('#', '')})`}
        strokeWidth={3}
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        style={{ filter: `drop-shadow(0 0 8px ${color}88)` }}
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Bento Card Wrapper                                                 */
/* ------------------------------------------------------------------ */

function BentoCard({ children, className = '', glowColor = 'from-emerald-500/10 to-cyan-500/10', index = 0, noPadding = false }) {
  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      className={`group relative rounded-[2rem] sm:rounded-[2.5rem] bg-[#0c0c0e]/80 border border-white/5 hover:border-white/10 hover:bg-[#101014]/90 transition-all duration-700 shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:shadow-[0_16px_48px_rgba(0,0,0,0.6)] backdrop-blur-2xl overflow-hidden ${className}`}
    >
      <motion.div
        className={`absolute inset-0 bg-gradient-to-br ${glowColor} opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none mix-blend-screen`}
        aria-hidden
      />
      <div className="absolute inset-0 bg-noise opacity-[0.02] pointer-events-none" />
      <div className={`relative z-10 h-full flex flex-col ${noPadding ? '' : 'p-6 sm:p-8'}`}>
        {children}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function AnalyticsSection({ data }) {
  if (!data) return null;

  const {
    focusMinutesThisWeek = 0,
    tasksCompletedThisWeek = 0,
    studyHoursThisMonth = 0,
    productivityScore = 0,
    weeklyFocus = [],
  } = data;

  const maxMinutes = Math.max(...weeklyFocus.map((d) => d.minutes), 1);
  const focusPoints = weeklyFocus.map((d) => d.minutes);

  // Derived stats
  const avgDaily = weeklyFocus.length
    ? Math.round(weeklyFocus.reduce((a, d) => a + d.minutes, 0) / weeklyFocus.length)
    : 0;
  const taskGoal = 35;
  const taskPct = Math.min(Math.round((tasksCompletedThisWeek / taskGoal) * 100), 100);

  return (
    <motion.section
      aria-label="Analytics"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.8 }}
      data-section="analytics"
      className="w-full relative"
    >
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[3rem]">
        <motion.div
          className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] mix-blend-screen"
          animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.1, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 sm:gap-6"
      >
        {/* ── Top Left: Productivity Score Ring (col-span-4) ── */}
        <BentoCard className="lg:col-span-4 flex flex-col items-center justify-center text-center" glowColor="from-emerald-500/20 to-transparent" index={0}>
          <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40 mb-6 flex items-center justify-center gap-2">
            <Flame size={12} className="text-emerald-400" /> Productivity Score
          </p>
          
          <div className="relative flex items-center justify-center group/ring cursor-default">
            <RadialRing value={productivityScore} size={160} stroke={12} color="#34d399" />
            <motion.div 
              className="absolute inset-0 flex flex-col items-center justify-center"
              whileHover={{ scale: 1.05 }}
            >
              <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-emerald-100 to-emerald-400 drop-shadow-lg tracking-tight">
                {productivityScore}
              </span>
              <span className="text-emerald-400/80 text-xs font-bold uppercase tracking-widest mt-1">Score</span>
            </motion.div>
          </div>
          
          <div className="mt-8 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
            <p className="text-xs text-emerald-300 font-medium">
              {productivityScore >= 80 ? 'Peak performance state 🔥' : 'Keep pushing your limits!'}
            </p>
          </div>
        </BentoCard>

        {/* ── Top Right: Focus Trend Sparkline (col-span-8) ── */}
        <BentoCard className="lg:col-span-8 overflow-hidden" glowColor="from-cyan-500/20 to-blue-500/10" index={1} noPadding>
          <div className="p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start z-20 relative pointer-events-none">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-cyan-400 mb-2 flex items-center gap-2">
                <Activity size={12} /> Focus Trend
              </p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-none">
                  {Math.round(focusMinutesThisWeek / 60)}<span className="text-2xl sm:text-3xl text-white/50 font-bold ml-1">h</span>
                  <span className="text-4xl sm:text-5xl text-white ml-2">{focusMinutesThisWeek % 60}</span><span className="text-2xl sm:text-3xl text-white/50 font-bold ml-1">m</span>
                </h3>
              </div>
              <p className="text-xs text-cyan-400/80 font-bold mt-3 flex items-center gap-1.5 bg-cyan-500/10 w-fit px-3 py-1.5 rounded-lg border border-cyan-500/20">
                <TrendingUp size={14} /> +18% vs last week
              </p>
            </div>
            
            <div className="hidden sm:flex flex-col items-end text-right">
              <span className="text-[10px] uppercase tracking-widest font-bold text-white/30">Avg Daily Focus</span>
              <span className="text-2xl font-black text-white">{avgDaily} <span className="text-sm text-white/50">min</span></span>
            </div>
          </div>
          
          <div className="absolute bottom-0 left-0 right-0 h-2/3 md:h-3/4 z-10 pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity duration-700">
            <FluidSparkline points={focusPoints} color="#22d3ee" width={800} height={200} />
          </div>

          <div className="absolute bottom-4 left-6 right-6 z-20 flex justify-between">
            {weeklyFocus.map((d) => (
              <span key={d.day} className="text-[10px] font-bold text-white/40 group-hover:text-cyan-200 transition-colors">
                {d.day}
              </span>
            ))}
          </div>
        </BentoCard>

        {/* ── Bottom Left: Distribution Bar Chart (col-span-8) ── */}
        <BentoCard className="lg:col-span-8 flex flex-col" glowColor="from-emerald-500/10 to-teal-500/10" index={2}>
          <div className="flex items-center justify-between mb-8">
            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/45 flex items-center gap-2">
              <BarChart3 size={12} className="text-emerald-400" /> Focus Distribution
            </p>
          </div>

          <div className="flex-1 flex items-end justify-between gap-2 sm:gap-4 h-[180px] relative z-10">
            {/* Background grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-full h-px bg-white/20" />
              ))}
            </div>

            {weeklyFocus.map((d, i) => {
              const pct = (d.minutes / maxMinutes) * 100;
              return (
                <motion.div
                  key={d.day}
                  className="flex flex-col items-center flex-1 gap-3 group/bar h-full justify-end relative z-10 cursor-crosshair"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                >
                  {/* Floating tooltip simulation */}
                  <motion.div
                    className="absolute -top-10 bg-[#1a1d24] border border-white/10 px-3 py-1.5 rounded-xl shadow-2xl opacity-0 group-hover/bar:opacity-100 group-hover/bar:-translate-y-2 transition-all pointer-events-none z-50 whitespace-nowrap"
                  >
                    <span className="text-xs font-black text-emerald-400">{d.minutes}</span>
                    <span className="text-[10px] text-white/60 ml-1 font-bold">min</span>
                  </motion.div>

                  {/* 3D Glass Bar */}
                  <div className="w-full sm:w-12 md:w-16 relative rounded-t-xl overflow-hidden bg-white/[0.03] flex items-end border-x border-t border-white/[0.02] group-hover/bar:bg-white/[0.08] transition-colors h-full">
                    <motion.div
                      className="w-full rounded-t-xl bg-gradient-to-t from-emerald-600/80 via-emerald-400/90 to-cyan-300 relative overflow-hidden"
                      initial={{ height: 0 }}
                      animate={{ height: `${pct}%` }}
                      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.3 + i * 0.08 }}
                    >
                      <div className="absolute inset-x-0 top-0 h-1 bg-white/40" />
                      <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-white/20 to-transparent" />
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-t from-transparent via-white/30 to-transparent"
                        animate={{ y: ['100%', '-100%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear', repeatDelay: 2 + i * 0.2 }}
                      />
                    </motion.div>
                  </div>

                  <span className="text-[10px] font-bold text-white/40 group-hover/bar:text-white transition-colors uppercase tracking-widest">
                    {d.day.substring(0,3)}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </BentoCard>

        {/* ── Bottom Right: Tasks & Study Stack (col-span-4) ── */}
        <div className="lg:col-span-4 flex flex-col gap-5 sm:gap-6">
          {/* Task Goal Widget */}
          <BentoCard className="flex-1 flex flex-row items-center gap-6" glowColor="from-violet-500/20 to-fuchsia-500/10" index={3}>
            <div className="relative shrink-0">
              <RadialRing value={taskPct} size={84} stroke={6} color="#8b5cf6" />
              <div className="absolute inset-0 flex items-center justify-center rotate-90">
                <CheckCircle2 size={24} className="text-violet-400" />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40 mb-1">
                Tasks Done
              </p>
              <h4 className="text-3xl font-black text-white tracking-tight leading-none mb-1">
                {tasksCompletedThisWeek}<span className="text-lg text-white/30 ml-1">/ {taskGoal}</span>
              </h4>
              <p className="text-xs font-bold text-violet-400">
                {taskPct}% completion
              </p>
            </div>
          </BentoCard>

          {/* Study Hours Widget */}
          <BentoCard className="flex-1 flex flex-row items-center gap-6" glowColor="from-cyan-500/20 to-blue-500/10" index={4}>
            <div className="w-20 h-20 shrink-0 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex flex-col items-center justify-center shadow-[0_0_30px_rgba(34,211,238,0.15)] relative overflow-hidden group/icon">
              <motion.div 
                className="absolute inset-0 bg-gradient-to-t from-cyan-500/20 to-transparent"
                initial={{ y: '100%' }}
                whileHover={{ y: 0 }}
                transition={{ duration: 0.3 }}
              />
              <BookOpen size={28} className="text-cyan-400 relative z-10 group-hover/icon:scale-110 transition-transform" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40 mb-1">
                Study Hours
              </p>
              <h4 className="text-3xl font-black text-white tracking-tight leading-none mb-1">
                {studyHoursThisMonth}<span className="text-lg text-white/30 ml-1">hrs</span>
              </h4>
              <p className="text-xs font-bold text-cyan-400">
                Logged this month
              </p>
            </div>
          </BentoCard>
        </div>

      </motion.div>
    </motion.section>
  );
}
