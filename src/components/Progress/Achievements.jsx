import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Diamond,
  Lock,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Rarity accents (subtle, theme-aligned)                             */
/* ------------------------------------------------------------------ */

const RARITY_CONFIG = {
  common: {
    label: 'Common',
    accent: 'border-l-slate-400/50',
    iconBg: 'bg-white/[0.06] border-white/10',
    iconColor: 'text-slate-300',
    badge: 'text-slate-400 bg-slate-500/10 border-slate-400/20',
    ring: '#94a3b8',
    icon: Star,
  },
  rare: {
    label: 'Rare',
    accent: 'border-l-cyan-400/60',
    iconBg: 'bg-cyan-500/10 border-cyan-500/20',
    iconColor: 'text-cyan-400',
    badge: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    ring: '#22d3ee',
    icon: Award,
  },
  epic: {
    label: 'Epic',
    accent: 'border-l-emerald-400/60',
    iconBg: 'bg-emerald-500/10 border-emerald-500/20',
    iconColor: 'text-emerald-400',
    badge: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    ring: '#34d399',
    icon: Diamond,
  },
  legendary: {
    label: 'Legendary',
    accent: 'border-l-amber-400/70',
    iconBg: 'bg-amber-500/10 border-amber-500/20',
    iconColor: 'text-amber-400',
    badge: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    ring: '#fbbf24',
    icon: Crown,
  },
};

const STATE_CONFIG = {
  unlocked: {
    label: 'Earned',
    pill: 'bg-emerald-500/12 border-emerald-500/25 text-emerald-400',
    card: 'glass-premium hover-lift',
    dimmed: false,
  },
  in_progress: {
    label: 'In progress',
    pill: 'bg-cyan-500/12 border-cyan-500/25 text-cyan-300',
    card: 'glass-premium hover-lift ring-1 ring-cyan-500/15',
    dimmed: false,
  },
  locked: {
    label: 'Locked',
    pill: 'bg-white/[0.04] border-white/[0.08] text-white/35',
    card: 'bg-white/[0.02] border border-white/[0.06] backdrop-blur-xl',
    dimmed: true,
  },
};

/* ------------------------------------------------------------------ */
/*  Animations                                                         */
/* ------------------------------------------------------------------ */

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  }),
};

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05, delayChildren: 0.06 } },
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getAchievementState(ach) {
  if (ach.unlocked) return 'unlocked';
  if (ach.progress != null && ach.progress > 0) return 'in_progress';
  return 'locked';
}

function formatUnlockedDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/* ------------------------------------------------------------------ */
/*  Progress ring (in-progress cards)                                  */
/* ------------------------------------------------------------------ */

function ProgressRing({ value = 0, size = 48, stroke = 3.5, color = '#22d3ee' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;

  return (
    <motion.div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
        />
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
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white/80 tabular-nums">
        {value}%
      </span>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Section header                                                     */
/* ------------------------------------------------------------------ */

function SectionHeader({ title, description, count }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-4 sm:mb-5">
      <div>
        <h3 className="text-sm font-bold text-white tracking-tight">{title}</h3>
        {description && (
          <p className="text-xs text-white/40 mt-0.5 max-w-md">{description}</p>
        )}
      </div>
      {count != null && (
        <span className="text-[11px] font-semibold uppercase tracking-wider text-white/35 tabular-nums">
          {count} badge{count !== 1 ? 's' : ''}
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Achievement card                                                   */
/* ------------------------------------------------------------------ */

function AchievementCard({ achievement: ach, state, index }) {
  const rarity = RARITY_CONFIG[ach.rarity] ?? RARITY_CONFIG.common;
  const stateCfg = STATE_CONFIG[state];
  const RarityIcon = rarity.icon;
  const isLocked = state === 'locked';
  const isInProgress = state === 'in_progress';

  return (
    <motion.article
      variants={fadeUp}
      custom={index}
      whileHover={isLocked ? { y: -2 } : { y: -4 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`
        group relative rounded-2xl p-5 sm:p-6 overflow-hidden
        border-l-[3px] ${rarity.accent}
        ${stateCfg.card}
        ${stateCfg.dimmed ? 'opacity-80 hover:opacity-90' : ''}
        transition-opacity duration-300
      `}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.03] via-transparent to-cyan-500/[0.03] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        aria-hidden
      />

      <div className="relative z-10 flex flex-col h-full min-h-[148px]">
        {/* Top row: icon + status */}
        <div className="flex items-start justify-between gap-3 mb-4">
          {isInProgress ? (
            <ProgressRing value={ach.progress} color={rarity.ring} />
          ) : (
            <div
              className={`
                w-12 h-12 rounded-xl flex items-center justify-center border shrink-0
                ${isLocked ? 'bg-white/[0.03] border-white/[0.08]' : rarity.iconBg}
              `}
            >
              {isLocked ? (
                <Lock size={20} className="text-white/25" />
              ) : (
                <RarityIcon size={22} className={rarity.iconColor} />
              )}
            </div>
          )}

          <span
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border shrink-0 ${stateCfg.pill}`}
          >
            {state === 'unlocked' && <CheckCircle2 size={11} />}
            {state === 'in_progress' && <Target size={11} />}
            {state === 'locked' && <Lock size={11} />}
            {stateCfg.label}
          </span>
        </div>

        {/* Rarity + title */}
        <div className="flex-1 space-y-1.5">
          <span
            className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${rarity.badge} ${isLocked ? 'opacity-50' : ''}`}
          >
            {rarity.label}
          </span>
          <h4
            className={`text-base font-bold leading-snug tracking-tight ${
              isLocked ? 'text-white/45' : 'text-white'
            }`}
          >
            {ach.title}
          </h4>
          <p
            className={`text-sm leading-relaxed ${
              isLocked ? 'text-white/30' : 'text-white/50'
            }`}
          >
            {ach.description}
          </p>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-white/[0.06]">
          {state === 'unlocked' && ach.unlockedAt && (
            <p className="text-[11px] text-white/40 font-medium flex items-center gap-1.5">
              <Clock size={12} className="text-emerald-500/70 shrink-0" />
              Earned {formatUnlockedDate(ach.unlockedAt)}
            </p>
          )}

          {isInProgress && (
            <motion.div className="space-y-2">
              <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider">
                <span className="text-white/40">Progress</span>
                <span className={rarity.iconColor}>{ach.progress}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-black/30 border border-white/[0.06] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-cyan-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${ach.progress}%` }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
                />
              </div>
            </motion.div>
          )}

          {isLocked && (
            <p className="text-[11px] text-white/30 font-medium">
              Complete the requirement to unlock this badge
            </p>
          )}
        </div>
      </div>
    </motion.article>
  );
}

/* ------------------------------------------------------------------ */
/*  Summary stat                                                       */
/* ------------------------------------------------------------------ */

function SummaryStat({ label, value, sub, icon: Icon, accent }) {
  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.35 }}
      className="glass-premium rounded-2xl p-4 sm:p-5 flex items-center gap-4"
    >
      <div className={`p-2.5 rounded-xl border shrink-0 ${accent.iconWrap}`}>
        <Icon size={18} className={accent.icon} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-white/40">{label}</p>
        <p className="text-2xl font-bold text-white tabular-nums leading-tight mt-0.5">{value}</p>
        {sub && <p className="text-xs text-white/40 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function Achievements({ data = [] }) {
  if (!data || data.length === 0) return null;

  const grouped = useMemo(() => {
    const unlocked = [];
    const inProgress = [];
    const locked = [];

    data.forEach((ach) => {
      const state = getAchievementState(ach);
      if (state === 'unlocked') unlocked.push(ach);
      else if (state === 'in_progress') inProgress.push(ach);
      else locked.push(ach);
    });

    return { unlocked, inProgress, locked };
  }, [data]);

  const { unlocked, inProgress, locked } = grouped;
  const completionPct = Math.round((unlocked.length / data.length) * 100);

  let cardIndex = 0;

  return (
    <motion.div
      aria-label="Achievements"
      data-section="achievements"
      variants={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      className="w-full flex flex-col gap-6 sm:gap-8"
    >
      {/* Overview */}
      <motion.div variants={fadeUp} custom={0} className="glass-premium rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7">
        <motion.div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
              <Trophy size={20} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/40">
                Collection progress
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
                {unlocked.length}
                <span className="text-lg text-white/35 font-semibold"> / {data.length}</span>
                <span className="text-base text-white/40 font-medium ml-2">earned</span>
              </p>
            </div>
          </div>

          <div className="flex-1 w-full space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-white/45">Overall completion</span>
              <span className="text-emerald-400 font-semibold tabular-nums">{completionPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-black/35 border border-white/[0.06] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-cyan-500"
                initial={{ width: 0 }}
                animate={{ width: `${completionPct}%` }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
              />
            </div>
            <p className="text-[11px] text-white/35 flex items-center gap-1.5">
              <Sparkles size={12} className="text-amber-400/80" />
              {inProgress.length > 0
                ? `${inProgress.length} badge${inProgress.length !== 1 ? 's' : ''} in progress`
                : 'Keep going to unlock more badges'}
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <SummaryStat
          label="Earned"
          value={unlocked.length}
          sub="Unlocked badges"
          icon={CheckCircle2}
          accent={{
            iconWrap: 'bg-emerald-500/10 border-emerald-500/20',
            icon: 'text-emerald-400',
          }}
        />
        <SummaryStat
          label="In progress"
          value={inProgress.length}
          sub="Active goals"
          icon={Target}
          accent={{
            iconWrap: 'bg-cyan-500/10 border-cyan-500/20',
            icon: 'text-cyan-400',
          }}
        />
        <SummaryStat
          label="Locked"
          value={locked.length}
          sub="Not started yet"
          icon={Lock}
          accent={{
            iconWrap: 'bg-white/[0.04] border-white/[0.08]',
            icon: 'text-white/40',
          }}
        />
      </div>

      {/* Earned */}
      {unlocked.length > 0 && (
        <motion.div variants={fadeUp}>
          <SectionHeader
            title="Earned badges"
            description="Achievements you've already unlocked"
            count={unlocked.length}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {unlocked.map((ach) => (
              <AchievementCard
                key={ach.id}
                achievement={ach}
                state="unlocked"
                index={cardIndex++}
              />
            ))}
          </div>
        </motion.div>
      )}

      {/* In progress */}
      {inProgress.length > 0 && (
        <motion.div variants={fadeUp}>
          <SectionHeader
            title="In progress"
            description="You're close — keep building momentum"
            count={inProgress.length}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {inProgress.map((ach) => (
              <AchievementCard
                key={ach.id}
                achievement={ach}
                state="in_progress"
                index={cardIndex++}
              />
            ))}
          </div>
        </motion.div>
      )}

      {/* Locked */}
      {locked.length > 0 && (
        <motion.div variants={fadeUp}>
          <SectionHeader
            title="Locked"
            description="Complete milestones to reveal these badges"
            count={locked.length}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {locked.map((ach) => (
              <AchievementCard
                key={ach.id}
                achievement={ach}
                state="locked"
                index={cardIndex++}
              />
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
