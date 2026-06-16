import React from 'react';
import { motion } from 'framer-motion';
import {
  Flame,
  Zap,
  Target,
  Star,
  Calendar,
  ChevronDown,
  Bot,
  ArrowRight,
  Sparkles,
  Crown,
  TrendingUp,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Animations                                                         */
/* ------------------------------------------------------------------ */

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  }),
};

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

/* ------------------------------------------------------------------ */
/*  Mini charts                                                        */
/* ------------------------------------------------------------------ */

const LineChart = ({ color }) => (
  <svg width="100%" height="20" viewBox="0 0 100 24" preserveAspectRatio="none" className="mt-3 opacity-80">
    <motion.path
      d="M0,20 C10,15 20,22 30,12 C40,2 50,18 60,10 C70,2 80,15 100,5"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 1.2, ease: 'easeOut' }}
    />
  </svg>
);

const BarChart = ({ color }) => {
  const heights = [30, 45, 25, 60, 40, 75, 100];
  return (
    <motion.div className="flex items-end gap-1 h-5 mt-3">
      {heights.map((h, i) => (
        <motion.div
          key={i}
          className="flex-1 rounded-sm min-w-[3px] origin-bottom"
          style={{
            height: `${Math.max(4, h * 0.2)}px`,
            backgroundColor: color,
            opacity: 0.25 + (h / 100) * 0.55,
          }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.6, delay: i * 0.04, ease: 'easeOut' }}
        />
      ))}
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/*  Weekly ring                                                        */
/* ------------------------------------------------------------------ */

function MiniRing({ progress, day, colorClass, empty = false }) {
  const size = 44;
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = empty ? circumference : circumference - (progress / 100) * circumference;

  return (
    <motion.div
      className="flex flex-col items-center gap-1.5 shrink-0"
      whileHover={{ scale: 1.04 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
    >
      <span className="text-[10px] font-medium text-white/45 uppercase tracking-wide">{day}</span>
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="absolute inset-0 -rotate-90" width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={radius} stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} fill="none" />
          {!empty && (
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="currentColor"
              strokeWidth={stroke}
              fill="none"
              strokeLinecap="round"
              className={colorClass}
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
        </svg>
      </div>
      <span className="text-[10px] font-semibold text-white/60 tabular-nums">
        {empty ? '—' : `${progress}%`}
      </span>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Reusable stat card                                                 */
/* ------------------------------------------------------------------ */

function StatCard({ icon: Icon, label, value, hint, accent, chart, index }) {
  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="glass-premium hover-lift rounded-2xl p-5 sm:p-6 relative overflow-hidden group"
    >
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none ${accent.bg}`}
        aria-hidden
      />
      <div className="relative z-10 flex flex-col min-h-[120px]">
        <div className="flex items-start justify-between gap-3">
          <div className={`p-2.5 rounded-xl border ${accent.iconBorder} ${accent.iconBg}`}>
            <Icon size={18} className={accent.iconColor} />
          </div>
          <TrendingUp size={14} className="text-white/20 group-hover:text-white/35 transition-colors shrink-0" />
        </div>
        <div className="mt-4 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-white/40 mb-1">{label}</p>
          <p className="text-2xl sm:text-[1.65rem] font-bold text-white tracking-tight leading-none">{value}</p>
          {hint && <p className={`text-xs font-medium mt-2 ${accent.hintColor}`}>{hint}</p>}
        </div>
        {chart}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function ProgressHero({ data }) {
  if (!data) return null;

  const {
    displayName,
    level,
    title,
    rank = 'Gold III',
    streakDays = 14,
    totalXp,
    levelProgress,
    xpInLevel,
    xpForLevel = 1000,
    motivationalMessage,
  } = data;

  const progressPct =
    levelProgress ?? Math.round(((xpInLevel ?? 0) / xpForLevel) * 100);
  const xpRemaining = Math.max(0, xpForLevel - (xpInLevel ?? 0));
  const ringSize = 88;
  const ringStroke = 5;
  const ringRadius = (ringSize - ringStroke) / 2;
  const ringCircumference = 2 * Math.PI * ringRadius;

  const weeklyDays = [
    { day: 'Mon', progress: 80, color: 'text-emerald-400' },
    { day: 'Tue', progress: 100, color: 'text-cyan-400' },
    { day: 'Wed', progress: 60, color: 'text-emerald-500' },
    { day: 'Thu', progress: 90, color: 'text-cyan-300' },
    { day: 'Fri', progress: 40, color: 'text-emerald-300' },
    { day: 'Sat', progress: 20, color: 'text-white/50' },
    { day: 'Sun', progress: 0, empty: true },
  ];

  const aiFallback =
    "You're showing strong consistency. Your focus is improving and you're leveling up faster than most learners this week.";

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="visible"
      className="w-full flex flex-col gap-6 sm:gap-8"
    >
      {/* Hero welcome + level snapshot */}
      <motion.section
        variants={fadeUp}
        custom={0}
        className="glass-premium hover-lift rounded-3xl overflow-hidden relative group"
      >
        <div
          className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/8 blur-[100px] rounded-full pointer-events-none opacity-60 group-hover:opacity-90 transition-opacity duration-700"
          aria-hidden
        />
        <div
          className="absolute bottom-0 left-0 w-56 h-56 bg-cyan-500/6 blur-[80px] rounded-full pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
          aria-hidden
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <motion.div variants={fadeUp} custom={0} className="lg:col-span-7 flex flex-col gap-5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-emerald-300/90 bg-emerald-500/10 border border-emerald-500/20">
                <Sparkles size={12} className="text-emerald-400" />
                Keep growing
              </span>

              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-white tracking-tight leading-[1.15]">
                  {displayName ? (
                    <>
                      Welcome back,{' '}
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                        {displayName.split(' ')[0]}
                      </span>
                    </>
                  ) : (
                    <>
                      Your progress is your{' '}
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                        momentum
                      </span>
                    </>
                  )}
                </h2>
                <p className="text-sm sm:text-base text-white/55 leading-relaxed max-w-lg">
                  {title ? `${title} · ` : ''}
                  Stay consistent, earn XP, and level up with clarity—not clutter.
                </p>
              </div>

              {motivationalMessage && (
                <p className="text-sm text-white/45 leading-relaxed border-l-2 border-emerald-500/30 pl-4 max-w-lg">
                  {motivationalMessage}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm text-white/75">
                  <Flame size={14} className="text-orange-400 shrink-0" />
                  {streakDays}-day streak
                </span>
                <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm text-white/75">
                  <Sparkles size={14} className="text-amber-400 shrink-0" />
                  You&apos;re on track
                </span>
              </div>
            </motion.div>

            <motion.div variants={fadeUp} custom={1} className="lg:col-span-5">
              <motion.div
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.35 }}
                className="rounded-2xl bg-black/25 border border-white/[0.08] p-5 sm:p-6 backdrop-blur-xl"
              >
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-white/40 mb-1">Current level</p>
                    <p className="text-4xl sm:text-5xl font-bold text-white tabular-nums tracking-tight">{level}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      <Crown size={11} />
                      {rank}
                    </span>
                  </div>

                  <div className="relative shrink-0" style={{ width: ringSize, height: ringSize }}>
                    <svg className="absolute inset-0 -rotate-90" width={ringSize} height={ringSize}>
                      <circle
                        cx={ringSize / 2}
                        cy={ringSize / 2}
                        r={ringRadius}
                        stroke="rgba(255,255,255,0.06)"
                        strokeWidth={ringStroke}
                        fill="none"
                      />
                      <motion.circle
                        cx={ringSize / 2}
                        cy={ringSize / 2}
                        r={ringRadius}
                        stroke="url(#hero-ring-grad)"
                        strokeWidth={ringStroke}
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        initial={{ strokeDashoffset: ringCircumference }}
                        animate={{
                          strokeDashoffset: ringCircumference - (ringCircumference * progressPct) / 100,
                        }}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                      />
                      <defs>
                        <linearGradient id="hero-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#34d399" />
                          <stop offset="100%" stopColor="#22d3ee" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-sm font-bold text-white/90 tabular-nums">{progressPct}%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-white/50">Level progress</span>
                    <span className="text-white/80 tabular-nums">
                      <span className="text-emerald-400">{(xpInLevel ?? 0).toLocaleString()}</span>
                      <span className="text-white/30"> / {xpForLevel.toLocaleString()} XP</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-black/40 border border-white/[0.06] overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-cyan-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                    />
                  </div>
                  <p className="text-[11px] text-white/40">
                    {xpRemaining.toLocaleString()} XP until level {level + 1}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Quick stats */}
      <motion.div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5" variants={stagger}>
        <StatCard
          index={1}
          icon={Flame}
          label="Streak"
          value={
            <>
              {streakDays}{' '}
              <span className="text-base font-semibold text-white/40">days</span>
            </>
          }
          hint="Keep the chain alive"
          accent={{
            bg: 'bg-orange-500/[0.04]',
            iconBg: 'bg-orange-500/10',
            iconBorder: 'border-orange-500/20',
            iconColor: 'text-orange-400',
            hintColor: 'text-white/45',
          }}
          chart={<BarChart color="#f97316" />}
        />
        <StatCard
          index={2}
          icon={Zap}
          label="Total XP"
          value={(totalXp ?? 0).toLocaleString()}
          hint="+450 XP this week"
          accent={{
            bg: 'bg-emerald-500/[0.04]',
            iconBg: 'bg-emerald-500/10',
            iconBorder: 'border-emerald-500/20',
            iconColor: 'text-emerald-400',
            hintColor: 'text-emerald-400/80',
          }}
          chart={<LineChart color="#10b981" />}
        />
        <StatCard
          index={3}
          icon={Target}
          label="Focus score"
          value={
            <>
              {progressPct}{' '}
              <span className="text-base font-semibold text-white/40">%</span>
            </>
          }
          hint="Based on level momentum"
          accent={{
            bg: 'bg-cyan-500/[0.04]',
            iconBg: 'bg-cyan-500/10',
            iconBorder: 'border-cyan-500/20',
            iconColor: 'text-cyan-400',
            hintColor: 'text-white/45',
          }}
          chart={<LineChart color="#22d3ee" />}
        />
        <StatCard
          index={4}
          icon={Star}
          label="Achievements"
          value="18"
          hint="Badges unlocked"
          accent={{
            bg: 'bg-amber-500/[0.04]',
            iconBg: 'bg-amber-500/10',
            iconBorder: 'border-amber-500/20',
            iconColor: 'text-amber-400',
            hintColor: 'text-white/45',
          }}
          chart={<LineChart color="#fbbf24" />}
        />
      </motion.div>

      {/* Weekly + AI insight */}
      <motion.div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5" variants={stagger}>
        <motion.section
          variants={fadeUp}
          custom={5}
          className="xl:col-span-7 glass-premium hover-lift rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7"
        >
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 sm:mb-8">
            <div className="flex items-center gap-2.5">
              <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] text-emerald-400">
                <Calendar size={16} />
              </span>
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">Weekly progress</h3>
                <p className="text-xs text-white/40 mt-0.5">Daily completion rings</p>
              </div>
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/50 bg-white/[0.03] border border-white/[0.06] px-3 py-2 rounded-lg hover:bg-white/[0.06] hover:text-white/70 transition-colors duration-300 w-fit"
            >
              This week
              <ChevronDown size={14} />
            </button>
          </header>

          <div className="flex items-center justify-between gap-2 sm:gap-4 overflow-x-auto pb-1 -mx-1 px-1">
            {weeklyDays.map(({ day, progress, color, empty }) => (
              <MiniRing
                key={day}
                day={day}
                progress={progress}
                colorClass={color || ''}
                empty={empty}
              />
            ))}
          </div>
        </motion.section>

        <motion.section
          variants={fadeUp}
          custom={6}
          className="xl:col-span-5 glass-premium hover-lift rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7 flex flex-col"
        >
          <header className="flex items-center gap-2.5 mb-4">
            <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] text-cyan-400">
              <Bot size={16} />
            </span>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">AI coach insight</h3>
              <p className="text-xs text-white/40 mt-0.5">Personalized nudge</p>
            </div>
          </header>

          <p className="text-sm text-white/55 leading-relaxed flex-1 mb-6">
            {aiFallback}
          </p>

          <motion.button
            type="button"
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-2 self-start px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs font-semibold text-white/75 hover:bg-white/[0.07] hover:text-white transition-colors duration-300"
          >
            View full insight
            <ArrowRight size={14} />
          </motion.button>
        </motion.section>
      </motion.div>
    </motion.div>
  );
}
