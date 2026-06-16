import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Calendar,
  Clock,
  Flame,
  MapPin,
  Sparkles,
  Star,
  TrendingUp,
  Zap,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Event types                                                        */
/* ------------------------------------------------------------------ */

const EVENT_CONFIG = {
  xp: {
    label: 'XP earned',
    icon: Zap,
    accent: 'text-emerald-400',
    iconBg: 'bg-emerald-500/10 border-emerald-500/20',
    border: 'border-l-emerald-400/60',
    pill: 'bg-emerald-500/12 border-emerald-500/25 text-emerald-400',
    dot: 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.5)]',
    rail: 'from-emerald-400/50 via-emerald-400/20 to-transparent',
    milestone: false,
  },
  achievement: {
    label: 'Achievement',
    icon: Award,
    accent: 'text-amber-400',
    iconBg: 'bg-amber-500/10 border-amber-500/20',
    border: 'border-l-amber-400/70',
    pill: 'bg-amber-500/12 border-amber-500/25 text-amber-400',
    dot: 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.45)]',
    rail: 'from-amber-400/50 via-amber-400/20 to-transparent',
    milestone: true,
  },
  level: {
    label: 'Level up',
    icon: ArrowUpRight,
    accent: 'text-cyan-400',
    iconBg: 'bg-cyan-500/10 border-cyan-500/20',
    border: 'border-l-cyan-400/60',
    pill: 'bg-cyan-500/12 border-cyan-500/25 text-cyan-300',
    dot: 'bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.45)]',
    rail: 'from-cyan-400/50 via-cyan-400/20 to-transparent',
    milestone: true,
  },
  streak: {
    label: 'Streak',
    icon: Flame,
    accent: 'text-orange-400',
    iconBg: 'bg-orange-500/10 border-orange-500/20',
    border: 'border-l-orange-400/60',
    pill: 'bg-orange-500/12 border-orange-500/25 text-orange-400',
    dot: 'bg-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.4)]',
    rail: 'from-orange-400/50 via-orange-400/20 to-transparent',
    milestone: false,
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
    transition: { delay: i * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  }),
};

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

/* ------------------------------------------------------------------ */
/*  Formatters                                                         */
/* ------------------------------------------------------------------ */

function formatRelativeTime(timestamp) {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function formatFullDate(ts) {
  return new Date(ts).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/* ------------------------------------------------------------------ */
/*  Timeline event card                                                */
/* ------------------------------------------------------------------ */

function TimelineEvent({ event, index, isLatest, isLast }) {
  const cfg = EVENT_CONFIG[event.type] ?? EVENT_CONFIG.xp;
  const Icon = cfg.icon;

  return (
    <motion.li
      variants={fadeUp}
      custom={index}
      className="relative flex gap-4 sm:gap-5 list-none"
    >
      {/* Rail + node */}
      <motion.div className="flex flex-col items-center shrink-0 w-10 sm:w-11 pt-1">
        <motion.div
          className={`relative z-10 w-10 h-10 rounded-xl border flex items-center justify-center ${cfg.iconBg}`}
          whileHover={{ scale: 1.06 }}
          transition={{ type: 'spring', stiffness: 400, damping: 22 }}
        >
          <Icon size={18} className={cfg.accent} />
          {isLatest && (
            <span
              className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${cfg.dot} ring-2 ring-[#0a0c10]`}
              aria-hidden
            />
          )}
        </motion.div>
        {!isLast && (
          <motion.div
            className={`w-px flex-1 min-h-[28px] mt-2 bg-gradient-to-b ${cfg.rail}`}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.5, delay: 0.15 + index * 0.05, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'top' }}
            aria-hidden
          />
        )}
      </motion.div>

      {/* Event card */}
      <motion.article
        whileHover={{ y: -3 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className={`
          group flex-1 min-w-0 pb-6 sm:pb-8
          glass-premium hover-lift rounded-2xl p-5 sm:p-6
          border-l-[3px] ${cfg.border}
          ${cfg.milestone ? 'ring-1 ring-white/[0.06]' : ''}
          ${isLatest ? 'ring-1 ring-emerald-500/20' : ''}
        `}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.02] via-transparent to-cyan-500/[0.02] opacity-0 group-hover:opacity-100 pointer-events-none rounded-2xl transition-opacity duration-500" />

        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${cfg.pill}`}
              >
                {cfg.label}
              </span>
              {cfg.milestone && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-white/[0.04] border border-white/[0.08] text-white/50">
                  <Star size={10} className="text-amber-400/80" />
                  Milestone
                </span>
              )}
              {isLatest && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                  Latest
                </span>
              )}
            </div>
            <span className="text-[11px] font-semibold text-white/40 tabular-nums flex items-center gap-1 shrink-0">
              <Clock size={12} className="opacity-70" />
              {formatRelativeTime(event.timestamp)}
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-white tracking-tight leading-snug">
              {event.title}
            </h3>
            <p className="text-sm text-white/50 leading-relaxed mt-1.5">
              {event.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-white/[0.06] text-[11px] text-white/40 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={12} className="text-emerald-500/70" />
              {formatFullDate(event.timestamp)}
            </span>
            <span className="w-1 h-1 rounded-full bg-white/20 hidden sm:block" aria-hidden />
            <span className="inline-flex items-center gap-1.5">
              <Sparkles size={12} className="text-cyan-400/60" />
              {formatTime(event.timestamp)}
            </span>
          </div>
        </div>
      </motion.article>
    </motion.li>
  );
}

/* ------------------------------------------------------------------ */
/*  Overview stat                                                      */
/* ------------------------------------------------------------------ */

function OverviewStat({ label, value, icon: Icon, accent }) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <div className={`p-2 rounded-lg border shrink-0 ${accent.wrap}`}>
        <Icon size={16} className={accent.icon} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">{label}</p>
        <p className="text-lg font-bold text-white tabular-nums leading-tight">{value}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function Timeline({ data = [] }) {
  const events = useMemo(() => {
    return [...data].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [data]);

  const stats = useMemo(() => {
    const milestones = events.filter(
      (e) => EVENT_CONFIG[e.type]?.milestone ?? false
    ).length;
    const types = new Set(events.map((e) => e.type)).size;
    return { milestones, types };
  }, [events]);

  if (!data || data.length === 0) return null;

  return (
    <motion.div
      aria-label="Activity timeline"
      data-section="timeline"
      variants={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      className="w-full flex flex-col gap-6 sm:gap-8"
    >
      {/* Journey overview */}
      <motion.div
        variants={fadeUp}
        custom={0}
        className="glass-premium rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7"
      >
        <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center shrink-0">
              <MapPin size={20} className="text-cyan-400" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/40">
                Your journey
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1">
                Activity timeline
              </h3>
              <p className="text-sm text-white/45 mt-2 max-w-lg leading-relaxed">
                A chronological story of your focus wins, milestones, and growth moments.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6 flex-1 w-full">
            <OverviewStat
              label="Total events"
              value={events.length}
              icon={TrendingUp}
              accent={{
                wrap: 'bg-emerald-500/10 border-emerald-500/20',
                icon: 'text-emerald-400',
              }}
            />
            <OverviewStat
              label="Milestones"
              value={stats.milestones}
              icon={Star}
              accent={{
                wrap: 'bg-amber-500/10 border-amber-500/20',
                icon: 'text-amber-400',
              }}
            />
            <OverviewStat
              label="Event types"
              value={stats.types}
              icon={Sparkles}
              accent={{
                wrap: 'bg-cyan-500/10 border-cyan-500/20',
                icon: 'text-cyan-400',
              }}
            />
          </div>
        </div>
      </motion.div>

      {/* Timeline track */}
      <motion.div variants={fadeUp} custom={1} className="glass-premium rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-8">
        <div className="flex items-center justify-between gap-3 mb-6 sm:mb-8">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-40" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <p className="text-xs font-semibold text-white/50">Newest first</p>
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-white/35">
            {events.length} {events.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        <ol className="relative m-0 p-0">
          {events.map((evt, i) => (
            <TimelineEvent
              key={evt.id}
              event={evt}
              index={i + 1}
              isLatest={i === 0}
              isLast={i === events.length - 1}
            />
          ))}
        </ol>

        <div className="flex items-center justify-center gap-2 pt-4 mt-2 border-t border-white/[0.06]">
          <span className="w-2 h-2 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 opacity-60" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-white/30">
            Journey continues
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
