import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Coins,
  Diamond,
  Gift,
  Lock,
  ShoppingBag,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

const CURRENCY_CONFIG = {
  coins: {
    label: 'Coins',
    icon: Coins,
    accent: 'text-amber-400',
    wrap: 'bg-amber-500/10 border-amber-500/20',
    gradient: 'from-amber-500 to-orange-500',
    bar: 'from-amber-600 to-orange-400',
    glow: 'shadow-[0_0_24px_rgba(251,191,36,0.15)]',
  },
  gems: {
    label: 'Gems',
    icon: Diamond,
    accent: 'text-cyan-400',
    wrap: 'bg-cyan-500/10 border-cyan-500/20',
    gradient: 'from-cyan-500 to-blue-500',
    bar: 'from-cyan-600 to-cyan-400',
    glow: 'shadow-[0_0_24px_rgba(34,211,238,0.15)]',
  },
};

const STATE_CONFIG = {
  unlocked: {
    label: 'Ready to redeem',
    pill: 'bg-emerald-500/12 border-emerald-500/25 text-emerald-400',
    icon: Sparkles,
  },
  in_progress: {
    label: 'In progress',
    pill: 'bg-cyan-500/12 border-cyan-500/25 text-cyan-300',
    icon: Target,
  },
  locked: {
    label: 'Locked',
    pill: 'bg-white/[0.04] border-white/[0.08] text-white/35',
    icon: Lock,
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
  visible: { opacity: 1, transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getBalance(currency, coins, gems) {
  return currency === 'coins' ? coins : gems;
}

function getRewardState(reward, coins, gems) {
  const balance = getBalance(reward.currency, coins, gems);
  const progress = Math.min(100, Math.round((balance / reward.cost) * 100));
  if (balance >= reward.cost) return { state: 'unlocked', progress: 100 };
  if (progress > 0) return { state: 'in_progress', progress };
  return { state: 'locked', progress: 0 };
}

function formatClaimedDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/* ------------------------------------------------------------------ */
/*  Currency wallet card                                               */
/* ------------------------------------------------------------------ */

function CurrencyWallet({ type, amount, index }) {
  const cfg = CURRENCY_CONFIG[type];
  const Icon = cfg.icon;

  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`glass-premium hover-lift rounded-2xl p-5 sm:p-6 relative overflow-hidden group ${cfg.glow}`}
    >
      <motion.div
        className={`absolute inset-0 bg-gradient-to-br ${cfg.gradient} opacity-[0.04] group-hover:opacity-[0.08] transition-opacity duration-500 pointer-events-none`}
        aria-hidden
      />
      <div className="relative z-10 flex items-center gap-4">
        <div className={`p-3 rounded-xl border ${cfg.wrap}`}>
          <Icon size={22} className={cfg.accent} />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-white/40">{cfg.label}</p>
          <p
            className={`text-2xl sm:text-3xl font-bold tabular-nums tracking-tight mt-1 bg-clip-text text-transparent bg-gradient-to-r ${cfg.gradient}`}
          >
            {amount.toLocaleString()}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Redeemable reward card                                             */
/* ------------------------------------------------------------------ */

function RewardCard({ reward, coins, gems, index }) {
  const cur = CURRENCY_CONFIG[reward.currency] ?? CURRENCY_CONFIG.coins;
  const CurIcon = cur.icon;
  const { state, progress } = getRewardState(reward, coins, gems);
  const stateCfg = STATE_CONFIG[state];
  const StateIcon = stateCfg.icon;
  const balance = getBalance(reward.currency, coins, gems);
  const remaining = Math.max(0, reward.cost - balance);

  return (
    <motion.article
      variants={fadeUp}
      custom={index}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`
        group relative flex flex-col h-full min-h-[220px]
        glass-premium hover-lift rounded-2xl p-5 sm:p-6 overflow-hidden
        border-l-[3px] ${state === 'unlocked' ? 'border-l-emerald-400/70' : state === 'in_progress' ? 'border-l-cyan-400/50' : 'border-l-white/10'}
        ${state === 'unlocked' ? 'ring-1 ring-emerald-500/15' : ''}
        ${state === 'locked' ? 'opacity-85' : ''}
      `}
    >
      <div
        className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.03] via-transparent to-cyan-500/[0.03] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        aria-hidden
      />

      <motion.div className="relative z-10 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className={`p-2.5 rounded-xl border ${cur.wrap}`}>
            <Gift size={20} className={cur.accent} />
          </div>
          <span
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border shrink-0 ${stateCfg.pill}`}
          >
            <StateIcon size={11} />
            {stateCfg.label}
          </span>
        </div>

        <h3 className="text-base font-bold text-white tracking-tight leading-snug mb-1">
          {reward.name}
        </h3>
        <p className="text-sm text-white/45 flex items-center gap-1.5 mb-4">
          <CurIcon size={14} className={cur.accent} />
          <span className="font-semibold text-white/70 tabular-nums">{reward.cost.toLocaleString()}</span>
          <span className="text-white/35">{reward.currency}</span>
        </p>

        {state === 'in_progress' && (
          <div className="mb-4 space-y-2">
            <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider">
              <span className="text-white/40">Progress</span>
              <span className={cur.accent}>{progress}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-black/35 border border-white/[0.06] overflow-hidden">
              <motion.div
                className={`h-full rounded-full bg-gradient-to-r ${cur.bar}`}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
              />
            </div>
            <p className="text-[11px] text-white/40">
              {remaining.toLocaleString()} more {reward.currency} to unlock
            </p>
          </div>
        )}

        {state === 'locked' && (
          <p className="text-[11px] text-white/35 mb-4 flex-1">
            Earn {reward.currency} through focus sessions and milestones to unlock this reward.
          </p>
        )}

        {state === 'unlocked' && (
          <p className="text-[11px] text-emerald-400/80 mb-4 flex-1 flex items-center gap-1.5">
            <Sparkles size={12} />
            You have enough balance to claim this reward.
          </p>
        )}

        <div className="mt-auto pt-4 border-t border-white/[0.06]">
          <motion.button
            type="button"
            whileHover={state === 'unlocked' ? { scale: 1.02 } : undefined}
            whileTap={state === 'unlocked' ? { scale: 0.98 } : undefined}
            disabled={state !== 'unlocked'}
            className={`
              w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300
              ${
                state === 'unlocked'
                  ? `bg-gradient-to-r ${cur.gradient} text-white shadow-lg hover:shadow-xl`
                  : 'bg-white/[0.04] border border-white/[0.08] text-white/30 cursor-not-allowed'
              }
            `}
          >
            {state === 'unlocked' ? 'Redeem now' : state === 'in_progress' ? 'Keep earning' : 'Locked'}
          </motion.button>
        </div>
      </motion.div>
    </motion.article>
  );
}

/* ------------------------------------------------------------------ */
/*  Claimed reward card                                                */
/* ------------------------------------------------------------------ */

function ClaimedRewardCard({ item, index }) {
  return (
    <motion.article
      variants={fadeUp}
      custom={index}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="group glass-premium hover-lift rounded-2xl p-5 border-l-[3px] border-l-emerald-400/70 ring-1 ring-emerald-500/10 relative overflow-hidden"
    >
      <div
        className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.06] via-transparent to-cyan-500/[0.04] pointer-events-none"
        aria-hidden
      />
      <div className="relative z-10 flex items-start gap-3">
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 shrink-0">
          <CheckCircle2 size={18} className="text-emerald-400" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/12 border border-emerald-500/25 text-emerald-400 mb-2">
            <Star size={10} />
            Earned
          </span>
          <h3 className="text-sm font-bold text-white leading-snug truncate">{item.name}</h3>
          <p className="text-[11px] text-white/40 mt-1.5">Claimed {formatClaimedDate(item.claimedAt)}</p>
        </div>
      </div>
    </motion.article>
  );
}

/* ------------------------------------------------------------------ */
/*  Section header                                                     */
/* ------------------------------------------------------------------ */

function SectionHeader({ title, description, count, icon: Icon }) {
  return (
    <motion.div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-4 sm:mb-5">
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] text-emerald-400 shrink-0">
            <Icon size={16} />
          </span>
        )}
        <div>
          <h3 className="text-sm font-bold text-white tracking-tight">{title}</h3>
          {description && <p className="text-xs text-white/40 mt-0.5 max-w-md">{description}</p>}
        </div>
      </div>
      {count != null && (
        <span className="text-[11px] font-semibold uppercase tracking-wider text-white/35 tabular-nums">
          {count} {count === 1 ? 'item' : 'items'}
        </span>
      )}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function Rewards({ data }) {
  if (!data) return null;

  const { coins = 0, gems = 0, redeemable = [], claimed = [] } = data;

  const redeemableStats = useMemo(() => {
    let ready = 0;
    let inProgress = 0;
    let locked = 0;
    redeemable.forEach((r) => {
      const { state } = getRewardState(r, coins, gems);
      if (state === 'unlocked') ready += 1;
      else if (state === 'in_progress') inProgress += 1;
      else locked += 1;
    });
    return { ready, inProgress, locked };
  }, [redeemable, coins, gems]);

  let cardIndex = 0;

  return (
    <motion.div
      aria-label="Rewards"
      data-section="rewards"
      variants={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      className="w-full flex flex-col gap-6 sm:gap-8"
    >
      {/* Overview */}
      <motion.div
        variants={fadeUp}
        custom={0}
        className="glass-premium rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7"
      >
        <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center shrink-0">
              <Trophy size={20} className="text-amber-400" />
            </div>
            <motion.div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/40">Reward vault</p>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1">
                Redeem your progress
              </h2>
              <p className="text-sm text-white/45 mt-2 max-w-lg leading-relaxed">
                Turn focus and milestones into themes, boosts, and companion upgrades.
              </p>
            </motion.div>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4 flex-1 w-full max-w-md lg:max-w-none lg:ml-auto">
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400/80">Ready</p>
              <p className="text-xl font-bold text-white tabular-nums mt-1">{redeemableStats.ready}</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-400/80">In progress</p>
              <p className="text-xl font-bold text-white tabular-nums mt-1">{redeemableStats.inProgress}</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/35">Locked</p>
              <p className="text-xl font-bold text-white tabular-nums mt-1">{redeemableStats.locked}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Wallet */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        <CurrencyWallet type="coins" amount={coins} index={1} />
        <CurrencyWallet type="gems" amount={gems} index={2} />
      </div>

      {/* Available rewards */}
      {redeemable.length > 0 && (
        <motion.div variants={fadeUp} custom={3}>
          <SectionHeader
            title="Available rewards"
            description="Rewards you can redeem or are working toward"
            count={redeemable.length}
            icon={ShoppingBag}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {redeemable.map((reward) => (
              <RewardCard
                key={reward.id}
                reward={reward}
                coins={coins}
                gems={gems}
                index={cardIndex++}
              />
            ))}
          </div>
        </motion.div>
      )}

      {/* Claimed / earned */}
      {claimed.length > 0 && (
        <motion.div variants={fadeUp} custom={4}>
          <SectionHeader
            title="Earned rewards"
            description="Items you've already claimed"
            count={claimed.length}
            icon={CheckCircle2}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {claimed.map((item) => (
              <ClaimedRewardCard key={item.id} item={item} index={cardIndex++} />
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
