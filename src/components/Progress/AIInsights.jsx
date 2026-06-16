import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../../api/client.js';
import {
  AlertTriangle,
  ArrowRight,
  Battery,
  BatteryWarning,
  Brain,
  ChevronDown,
  Flame,
  Lightbulb,
  Rocket,
  Shield,
  Sparkles,
  Target,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  Zap,
  Cpu,
  RotateCcw
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Extended mock data (kept internal — no other files edited)          */
/* ------------------------------------------------------------------ */

const iconMap = {
  Target, TrendingUp, Rocket, Battery, AlertTriangle
};

/* ------------------------------------------------------------------ */
/*  Config maps                                                        */
/* ------------------------------------------------------------------ */

const INSIGHT_TYPE_CONFIG = {
  tip: {
    icon: Lightbulb,
    accent: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/25',
    glow: 'from-cyan-400/10',
    label: 'Tip',
  },
  warning: {
    icon: AlertTriangle,
    accent: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/25',
    glow: 'from-amber-400/10',
    label: 'Warning',
  },
  celebration: {
    icon: Sparkles,
    accent: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/25',
    glow: 'from-emerald-400/10',
    label: 'Win',
  },
};

const PRIORITY_CONFIG = {
  high: { color: 'text-rose-400', bg: 'bg-rose-500/15', border: 'border-rose-500/30' },
  medium: { color: 'text-amber-400', bg: 'bg-amber-500/15', border: 'border-amber-500/30' },
  low: { color: 'text-cyan-400', bg: 'bg-cyan-500/15', border: 'border-cyan-500/30' },
};

const BURNOUT_LEVEL_CONFIG = {
  low: { color: 'text-emerald-400', gradient: 'from-emerald-500 to-emerald-400', icon: Shield },
  moderate: { color: 'text-amber-400', gradient: 'from-amber-500 to-orange-400', icon: BatteryWarning },
  high: { color: 'text-rose-400', gradient: 'from-rose-500 to-red-400', icon: Flame },
};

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
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function FloatingParticles({ color = 'bg-violet-400' }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none mix-blend-screen opacity-50">
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className={`absolute w-1 h-1 rounded-full ${color} blur-[1px]`}
          animate={{
            y: [0, -60],
            x: Math.sin(i) * 20,
            opacity: [0, 0.8, 0],
            scale: [0, 1.5, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 3,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: "linear",
          }}
          style={{
            left: `${15 + Math.random() * 70}%`,
            bottom: `${10 + Math.random() * 20}%`,
          }}
        />
      ))}
    </div>
  );
}

function SectionLabel({ icon: Icon, label, accent = 'text-white/45' }) {
  return (
    <p className={`text-[10px] uppercase tracking-[0.2em] font-bold ${accent} flex items-center gap-2 mb-4`}>
      <Icon size={12} /> {label}
    </p>
  );
}

function MiniBar({ value, max = 100, gradient = 'from-emerald-500 to-emerald-400', delay = 0 }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="h-1.5 rounded-full bg-white/[0.04] border border-white/5 overflow-hidden shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)]">
      <motion.div
        className={`h-full rounded-full bg-gradient-to-r ${gradient} relative`}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay }}
      >
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear', repeatDelay: 1 }}
        />
      </motion.div>
    </div>
  );
}

function BentoCard({ children, className = '', glowColor = 'from-violet-500/10 to-cyan-500/10', index = 0, noPadding = false }) {
  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      className={`group relative rounded-[2rem] sm:rounded-[2.5rem] glass-premium noise-overlay hover-lift glow-border transition-all duration-700 overflow-hidden ${className}`}
    >
      <motion.div
        className={`absolute inset-0 bg-gradient-to-br ${glowColor} opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none mix-blend-screen`}
        aria-hidden
      />
      {/* Animated gradient border simulation */}
      <div className="absolute inset-0 rounded-[2rem] sm:rounded-[2.5rem] border border-transparent bg-gradient-to-br from-white/5 via-transparent to-white/5 opacity-50 pointer-events-none mask-border" />
      
      <div className={`relative z-10 h-full flex flex-col ${noPadding ? '' : 'p-6 sm:p-8'}`}>
        {children}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function AIInsights({ data: liveFeedData = [] }) {
  const [expandedRec, setExpandedRec] = useState(null);
  
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    apiClient.get('/ai/insights')
      .then(res => {
        setInsights(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading || !insights) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-3xl p-6 md:p-8 flex items-center justify-center h-64">
        <div className="flex items-center gap-3 text-slate-400">
          <Cpu className="w-5 h-5 animate-pulse text-violet-400" />
          <span className="font-medium tracking-wide">Generating AI Insights...</span>
        </div>
      </div>
    );
  }

  const { strengths: STRENGTHS, weaknesses: WEAKNESSES, patterns: PATTERNS, burnoutRisk: BURNOUT_RISK, recommendations: AI_RECOMMENDATIONS } = insights;


  const burnoutCfg = BURNOUT_LEVEL_CONFIG[BURNOUT_RISK.level] ?? BURNOUT_LEVEL_CONFIG.low;
  const BurnoutIcon = burnoutCfg.icon;

  return (
    <motion.section
      aria-label="AI insights"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.8 }}
      data-section="ai-insights"
      className="w-full relative"
    >
      <div className="flex justify-between items-center mb-6 relative z-20">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-violet-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-white/50">Powered by OpenAI</span>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            apiClient.get('/ai/insights')
              .then(res => { setInsights(res.data); setLoading(false); })
              .catch(err => { console.error(err); setLoading(false); });
          }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white/80 transition-colors"
        >
          <RotateCcw size={14} /> Regenerate Analysis
        </button>
      </div>

      {/* Cinematic Aurora Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[3rem]">
        <motion.div
          className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-violet-600/10 blur-[100px] rounded-full mix-blend-screen"
          animate={{ rotate: 360, scale: [1, 1.1, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute top-[10%] -right-[10%] w-[50%] h-[50%] bg-cyan-600/10 blur-[100px] rounded-full mix-blend-screen"
          animate={{ rotate: -360, scale: [1, 1.2, 1] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6"
      >
        {/* ── Top Left: Neural Engine Hero (col-span-8) ── */}
        <BentoCard className="lg:col-span-8 flex flex-col justify-center" glowColor="from-violet-500/20 via-fuchsia-500/10 to-cyan-500/20" index={0}>
          <FloatingParticles color="bg-violet-400" />
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <motion.div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-violet-500/20 to-cyan-500/10 border border-white/10 flex items-center justify-center shrink-0 relative shadow-[0_0_40px_rgba(139,92,246,0.3)]"
              animate={{ boxShadow: ['0 0 30px rgba(139,92,246,0.2)', '0 0 60px rgba(139,92,246,0.5)', '0 0 30px rgba(139,92,246,0.2)'] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <div className="absolute inset-0 bg-noise opacity-20 mix-blend-overlay rounded-3xl" />
              <Cpu size={32} className="text-violet-300 relative z-10 drop-shadow-[0_0_15px_rgba(139,92,246,0.8)]" />
            </motion.div>
            
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="px-2.5 py-1 rounded-lg bg-violet-500/15 border border-violet-500/30 text-[9px] uppercase tracking-[0.25em] font-black text-violet-300 flex items-center gap-1.5 shadow-[0_0_15px_rgba(139,92,246,0.3)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
                  System Active
                </span>
                <span className="text-[10px] uppercase tracking-widest font-bold text-white/40">Growthgress OS</span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-black font-heading text-transparent bg-clip-text bg-gradient-to-r from-white via-violet-200 to-cyan-200 tracking-tight leading-none mb-2">
                Neural Analysis
              </h3>
              <p className="text-sm text-white/50 leading-relaxed max-w-lg">
                Your AI companion is continuously monitoring your productivity metrics to uncover hidden patterns and optimize your workflow.
              </p>
            </div>
          </div>
        </BentoCard>

        {/* ── Right Column: Live Insights (col-span-4, row-span-2) ── */}
        {liveFeedData.length > 0 && (
          <BentoCard className="lg:col-span-4 lg:row-span-2" glowColor="from-cyan-500/10 to-emerald-500/10" index={1}>
            <SectionLabel icon={Zap} label="Live Feed" accent="text-cyan-400" />
            <div className="flex flex-col gap-3 sm:gap-4 flex-1 justify-center">
              {liveFeedData.map((insight, i) => {
                const cfg = INSIGHT_TYPE_CONFIG[insight.type] ?? INSIGHT_TYPE_CONFIG.tip;
                const Icon = cfg.icon;
                return (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    whileHover={{ x: -4, scale: 1.02 }}
                    className="group/item relative p-4 sm:p-5 rounded-2xl sm:rounded-[1.5rem] bg-white/[0.02] border border-white/5 hover:border-white/15 hover:bg-white/[0.04] transition-all duration-300 shadow-md backdrop-blur-xl"
                  >
                    <motion.div className={`absolute inset-0 bg-gradient-to-r ${cfg.glow} opacity-0 group-hover/item:opacity-100 transition-opacity duration-300 rounded-[1.5rem]`} />
                    <div className="relative z-10 flex gap-3 sm:gap-4">
                      <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${cfg.bg} border ${cfg.border} flex items-center justify-center shrink-0`}>
                        <Icon size={16} className={cfg.accent} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className={`text-[9px] uppercase tracking-widest font-black ${cfg.accent} mb-1 block`}>
                          {cfg.label}
                        </span>
                        <p className="text-sm font-bold text-white/90 leading-snug mb-1">{insight.title}</p>
                        <p className="text-xs text-white/50 leading-relaxed">{insight.message}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </BentoCard>
        )}

        {/* ── Middle Left: Burnout Monitor (col-span-8) ── */}
        <BentoCard className="lg:col-span-8 flex flex-col justify-center" glowColor={`from-${burnoutCfg.color.split('-')[1]}-500/10`} index={2}>
          <SectionLabel icon={BurnoutIcon} label="Burnout Monitor" accent={`${burnoutCfg.color}`} />
          <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-center">
            
            <div className="flex-1 w-full relative">
              <div className="flex items-end justify-between mb-3">
                <div>
                  <h4 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-none mb-1">
                    {BURNOUT_RISK.score}<span className="text-2xl sm:text-3xl text-white/40">%</span>
                  </h4>
                  <p className={`text-[11px] uppercase tracking-[0.2em] font-black ${burnoutCfg.color} shadow-sm`}>
                    {BURNOUT_RISK.level} risk
                  </p>
                </div>
                <motion.div 
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${burnoutCfg.gradient}/20 border border-white/10 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(251,191,36,0.2)]`}
                  animate={ BURNOUT_RISK.level !== 'low' ? { scale: [1, 1.1, 1] } : {} }
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <BurnoutIcon size={24} className={burnoutCfg.color} />
                </motion.div>
              </div>

              <div className="h-3 rounded-full bg-black/50 border border-white/10 overflow-hidden shadow-inner mb-4 relative">
                <motion.div
                  className={`absolute top-0 left-0 h-full rounded-full bg-gradient-to-r ${burnoutCfg.gradient}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${BURNOUT_RISK.score}%` }}
                  transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                >
                  <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent" animate={{ x: ['-100%', '200%'] }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} />
                </motion.div>
              </div>

              <p className="text-sm text-white/60 leading-relaxed">{BURNOUT_RISK.message}</p>
            </div>
          </div>
        </BentoCard>

        {/* ── Bottom Row: Strengths, Weaknesses, Patterns ── */}
        <BentoCard className="lg:col-span-4" glowColor="from-emerald-500/10 to-teal-500/10" index={3}>
          <SectionLabel icon={ThumbsUp} label="Strengths" accent="text-emerald-400" />
          <div className="space-y-4 sm:space-y-5 flex-1 flex flex-col justify-center">
            {STRENGTHS.map((s, i) => {
              const Icon = iconMap[s.icon] || Sparkles;
              return (
                <div key={s.id} className="group/stat">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="flex items-center gap-2.5 text-xs font-bold text-white/80">
                      <span className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center transition-colors group-hover/stat:border-emerald-500/40">
                        <Icon size={14} className="text-emerald-400" />
                      </span>
                      {s.label}
                    </span>
                    <span className="text-xs font-black text-emerald-400">{s.score}%</span>
                  </div>
                  <MiniBar value={s.score} gradient="from-emerald-500 to-emerald-400" delay={0.4 + i * 0.1} />
                </div>
              );
            })}
          </div>
        </BentoCard>

        <BentoCard className="lg:col-span-4" glowColor="from-rose-500/10 to-orange-500/10" index={4}>
          <SectionLabel icon={ThumbsDown} label="Improvement Areas" accent="text-rose-400" />
          <div className="space-y-4 sm:space-y-5 flex-1 flex flex-col justify-center">
            {WEAKNESSES.map((w, i) => {
              const Icon = iconMap[w.icon] || AlertTriangle;
              return (
                <div key={w.id} className="group/stat">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="flex items-center gap-2.5 text-xs font-bold text-white/80">
                      <span className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center transition-colors group-hover/stat:border-rose-500/40">
                        <Icon size={14} className="text-rose-400" />
                      </span>
                      {w.label}
                    </span>
                    <span className="text-xs font-black text-rose-400">{w.score}%</span>
                  </div>
                  <MiniBar value={w.score} gradient="from-rose-500 to-orange-400" delay={0.5 + i * 0.1} />
                </div>
              );
            })}
          </div>
        </BentoCard>

        <BentoCard className="lg:col-span-4" glowColor="from-cyan-500/10 to-blue-500/10" index={5}>
          <SectionLabel icon={TrendingUp} label="Discovered Patterns" accent="text-cyan-400" />
          <div className="flex flex-col gap-3 flex-1 justify-center">
            {PATTERNS.map((p, i) => (
              <motion.div
                key={p.id}
                whileHover={{ scale: 1.02 }}
                className="p-3 sm:p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-white/40">{p.label}</p>
                  <p className="text-[10px] text-cyan-400/80 font-medium">{p.detail}</p>
                </div>
                <p className="text-lg font-black text-white">{p.value}</p>
              </motion.div>
            ))}
          </div>
        </BentoCard>

        {/* ── Full Width: AI Recommendations ── */}
        <BentoCard className="lg:col-span-12" glowColor="from-violet-500/10 to-indigo-500/10" index={6}>
          <SectionLabel icon={Brain} label="Strategic Recommendations" accent="text-violet-400" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mt-2">
            {AI_RECOMMENDATIONS.map((rec, i) => {
              const priCfg = PRIORITY_CONFIG[rec.priority] ?? PRIORITY_CONFIG.low;
              const isExpanded = expandedRec === rec.id;
              
              return (
                <motion.div
                  key={rec.id}
                  layout
                  className="group relative rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all duration-300 overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedRec(isExpanded ? null : rec.id)}
                    className="w-full p-4 sm:p-5 text-left flex flex-col h-full"
                  >
                    <div className="flex items-center justify-between mb-3 w-full">
                      <span className={`px-2.5 py-1 rounded-md ${priCfg.bg} border ${priCfg.border} text-[9px] uppercase tracking-[0.2em] font-black ${priCfg.color}`}>
                        {rec.priority} Priority
                      </span>
                      <motion.span animate={{ rotate: isExpanded ? 180 : 0 }} className="text-white/30">
                        <ChevronDown size={16} />
                      </motion.span>
                    </div>
                    <h4 className="text-base font-bold text-white/90 leading-tight mb-2 pr-2">
                      {rec.title}
                    </h4>
                    
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden mt-auto pt-3 border-t border-white/5"
                        >
                          <p className="text-xs text-white/60 leading-relaxed flex items-start gap-2">
                            <Sparkles size={14} className="text-violet-400 shrink-0 mt-0.5" />
                            {rec.reason}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </BentoCard>
      </motion.div>
    </motion.section>
  );
}
