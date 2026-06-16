import React, { useState, useRef, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  Bot,
  Clock,
  Gift,
  Heart,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';

import ProgressSidebar, { SECTIONS } from './ProgressSidebar';
import LoadingSkeleton from './LoadingSkeleton';

// Lazy loaded components
const ProgressHero = lazy(() => import('./ProgressHero'));
const PetCompanion = lazy(() => import('./PetCompanion'));
const AnalyticsSection = lazy(() => import('./AnalyticsSection'));
const AIInsights = lazy(() => import('./AIInsights'));
const Achievements = lazy(() => import('./Achievements'));
const Timeline = lazy(() => import('./Timeline'));
const Rewards = lazy(() => import('./Rewards'));

/* ------------------------------------------------------------------ */
/*  Animation variants                                                 */
/* ------------------------------------------------------------------ */

const pageTransition = {
  hidden: { opacity: 0, y: 30, filter: 'blur(12px)', scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    scale: 1,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  },
};

const sectionVariant = {
  hidden: { opacity: 0, y: 40, scale: 0.95, filter: 'blur(10px)' },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  },
};

/* ------------------------------------------------------------------ */
/*  Content transition variants                                        */
/* ------------------------------------------------------------------ */

const contentTransition = {
  initial: { opacity: 0, y: 20, scale: 0.98, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -20, scale: 0.98, filter: 'blur(8px)' },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
};

/* ------------------------------------------------------------------ */
/*  Reusable glass section wrapper — PREMIUM                           */
/* ------------------------------------------------------------------ */

function ProgressSection({ id, title, icon: Icon, children, className = '', contentClassName = '' }) {
  return (
    <motion.section
      id={id}
      variants={sectionVariant}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      whileHover={{ y: -4, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`glass-premium noise-overlay rounded-3xl sm:rounded-[2.5rem] overflow-hidden flex flex-col relative group hover-lift glow-border-emerald animate-card-glow ${className}`}
    >
      {/* Hover gradient overlay */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.05] via-transparent to-cyan-500/[0.05] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        aria-hidden
      />
      {/* Top-right ambient glow orb */}
      <motion.div
        className="absolute -top-8 -right-8 w-40 h-40 bg-emerald-500/8 blur-[60px] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700"
        aria-hidden
      />
      {/* Bottom-left ambient glow orb */}
      <motion.div
        className="absolute -bottom-6 -left-6 w-32 h-32 bg-cyan-500/6 blur-[50px] rounded-full pointer-events-none opacity-0 group-hover:opacity-60 transition-opacity duration-700"
        aria-hidden
      />
      {/* Top highlight line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />

      {title && (
        <header className="relative z-10 flex items-center gap-3 px-6 sm:px-8 pt-6 pb-3 shrink-0">
          {Icon && (
            <motion.span
              className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-white/[0.08] to-white/[0.03] border border-white/10 text-[var(--color-brand-primary)] shadow-[0_0_15px_rgba(16,185,129,0.12)]"
              whileHover={{ scale: 1.15, rotate: 8 }}
              transition={{ type: 'spring', stiffness: 350, damping: 15 }}
            >
              <Icon size={15} />
            </motion.span>
          )}
          <h2 className="text-base sm:text-lg font-bold font-heading text-white tracking-tight">
            {title}
          </h2>
          {/* Section header shimmer accent */}
          <motion.div
            className="ml-auto h-px flex-1 max-w-16 bg-gradient-to-r from-emerald-500/30 via-cyan-400/20 to-transparent"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left' }}
          />
        </header>
      )}

      <div className={`relative z-10 flex-1 min-h-0 ${contentClassName}`}>
        {children}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  Section content renderers                                          */
/* ------------------------------------------------------------------ */

function HeroContent({ data }) {
  if (!data) return null;
  return (
    <div className="w-full">
      <ProgressHero data={data} />
    </div>
  );
}

function AnalyticsContent({ data }) {
  if (!data) return null;
  return (
    <ProgressSection
      title="Analytics"
      icon={BarChart3}
      contentClassName="px-6 sm:px-8 pb-6 sm:pb-8"
    >
      <AnalyticsSection data={data} />
    </ProgressSection>
  );
}

function AIContent({ data }) {
  if (!data) return null;
  return (
    <ProgressSection
      title="AI Insights"
      icon={Bot}
      contentClassName="px-6 sm:px-8 pb-6 sm:pb-8"
    >
      <AIInsights data={data} />
    </ProgressSection>
  );
}

function AchievementsContent({ data }) {
  if (!data) return null;
  return (
    <ProgressSection
      title="Achievements"
      icon={Trophy}
      contentClassName="px-6 sm:px-8 pb-6 sm:pb-8"
    >
      <Achievements data={data} />
    </ProgressSection>
  );
}

function TimelineContent({ data }) {
  if (!data) return null;
  return (
    <ProgressSection
      title="Activity Timeline"
      icon={Clock}
      contentClassName="px-6 sm:px-8 pb-6 sm:pb-8"
    >
      <Timeline data={data} />
    </ProgressSection>
  );
}

function RewardsContent({ data }) {
  if (!data) return null;
  return (
    <ProgressSection
      title="Rewards"
      icon={Gift}
      contentClassName="px-6 sm:px-8 pb-6 sm:pb-8"
    >
      <Rewards data={data} />
    </ProgressSection>
  );
}

function PetContent() {
  return (
    <ProgressSection
      title="Pet Companion"
      icon={Heart}
      contentClassName="px-6 sm:px-8 pb-6 sm:pb-8"
    >
      <PetCompanion />
    </ProgressSection>
  );
}

/* ------------------------------------------------------------------ */
/*  Main progress page                                                 */
/* ------------------------------------------------------------------ */

export default function Progress() {
  const [activeSection, setActiveSection] = useState('hero');
  const scrollRef = useRef(null);
  
  const [loadedData, setLoadedData] = useState({});
  const [isFetching, setIsFetching] = useState(false);
  const [heroHeaderData, setHeroHeaderData] = useState({ level: '-', streakDays: '-' });

  // Auto-scroll to top when section changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [activeSection]);

  // Data fetching logic
  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      if (loadedData[activeSection] || activeSection === 'pet') {
        // We already have the data or this tab doesn't need external data
        return;
      }
      
      setIsFetching(true);
      // Simulate network request for data
      await new Promise(resolve => setTimeout(resolve, 400));
      
      try {
        const module = await import('./mockData');
        let newData = null;
        switch (activeSection) {
          case 'hero': 
            newData = module.heroData; 
            if (isMounted) setHeroHeaderData({ level: newData.level, streakDays: newData.streakDays }); 
            break;
          case 'analytics': newData = module.analyticsData; break;
          case 'ai': newData = module.aiInsightsData; break;
          case 'achievements': newData = module.achievementsData; break;
          case 'timeline': newData = module.timelineData; break;
          case 'rewards': newData = module.rewardsData; break;
          default: break;
        }
        
        if (isMounted) {
          setLoadedData(prev => ({ ...prev, [activeSection]: newData }));
        }
      } catch (err) {
        console.error("Failed to load section data", err);
      } finally {
        if (isMounted) setIsFetching(false);
      }
    };
    
    // Also fetch hero data initially so header stats are populated immediately
    if (!loadedData['hero'] && activeSection !== 'hero') {
      import('./mockData').then(module => {
        if (isMounted) {
          setHeroHeaderData({ level: module.heroData.level, streakDays: module.heroData.streakDays });
          setLoadedData(prev => ({ ...prev, hero: module.heroData }));
        }
      });
    }

    fetchData();
    
    return () => {
      isMounted = false;
    };
  }, [activeSection, loadedData]);

  const renderContent = () => {
    if (isFetching && activeSection !== 'pet') {
      return <LoadingSkeleton />;
    }
    
    const data = loadedData[activeSection];
    
    // Also show skeleton if data isn't loaded yet
    if (!data && activeSection !== 'pet') {
       return <LoadingSkeleton />;
    }

    return (
      <Suspense fallback={<LoadingSkeleton />}>
        {(() => {
          switch (activeSection) {
            case 'hero': return <HeroContent data={data} />;
            case 'analytics': return <AnalyticsContent data={data} />;
            case 'ai': return <AIContent data={data} />;
            case 'pet': return <PetContent />;
            case 'achievements': return <AchievementsContent data={data} />;
            case 'timeline': return <TimelineContent data={data} />;
            case 'rewards': return <RewardsContent data={data} />;
            default: return <HeroContent data={loadedData['hero']} />;
          }
        })()}
      </Suspense>
    );
  };

  return (
    <motion.div
      aria-label="Progress"
      variants={pageTransition}
      initial="hidden"
      animate="visible"
      className="h-full flex flex-col bg-[#050505] text-white p-4 md:p-8 relative overflow-hidden"
    >
      {/* ── Cinematic ambient background ── */}
      <motion.div
        className="absolute inset-0 bg-grid-pattern pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.15 }}
        transition={{ duration: 1.8, ease: 'easeOut' }}
      />
      {/* Primary glow orb — emerald */}
      <motion.div
        className="absolute top-0 left-1/4 w-[560px] h-[560px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none animate-glow-breathe"
      />
      {/* Secondary glow orb — cyan with pulse */}
      <motion.div
        className="absolute top-1/3 right-0 w-[460px] h-[460px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none"
        animate={{ opacity: [0.5, 0.85, 0.5], scale: [1, 1.05, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Tertiary glow orb — purple */}
      <motion.div
        className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-purple-500/8 rounded-full blur-[130px] pointer-events-none animate-glow-breathe"
        style={{ animationDelay: '3s' }}
      />
      {/* Top accent line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent pointer-events-none" />
      {/* Bottom fade out */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none z-[1]" />

      {/* ── Main container — sidebar + content (Community layout) ── */}
      <div className="max-w-[1500px] mx-auto w-full relative z-10 flex flex-col lg:flex-row flex-1 min-h-0 gap-6 lg:gap-8">

        {/* Sidebar */}
        <ProgressSidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        />

        {/* Dynamic Content Area */}
        <main 
          ref={scrollRef}
          className="flex-1 min-w-0 bg-[#0a0c10]/80 backdrop-blur-xl border border-white/10 rounded-[32px] relative shadow-[0_0_40px_rgba(0,0,0,0.5)] ring-1 ring-white/5 transform-gpu will-change-transform overflow-y-auto scroll-smooth custom-scrollbar"
        >
          {/* Page header inside content area */}
          <div className="sticky top-0 z-20 px-6 pt-6 pb-4 border-b border-white/5 bg-[#0a0c10]/40 backdrop-blur-md rounded-t-[32px]">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-emerald-400/80 mb-1.5 flex items-center gap-2">
                <Sparkles size={12} />
                Growthgress OS
              </p>
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-heading tracking-tight text-white leading-none mb-1">
                    Progress{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-brand-primary)] via-emerald-300 to-cyan-400 animate-text-shimmer">
                      Command Center
                    </span>
                  </h1>
                  <p className="text-xs sm:text-sm text-white/45 mt-2 max-w-xl leading-relaxed">
                    Track XP, achievements, your companion, and rewards in one place.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <motion.div
                    whileHover={{ scale: 1.04, y: -2 }}
                    className="glass-premium rounded-xl px-3 py-2.5 flex items-center gap-2.5 hover-lift"
                  >
                    <div className="w-8 h-8 rounded-lg bg-orange-500/20 border border-orange-500/30 flex items-center justify-center shadow-[0_0_12px_rgba(249,115,22,0.2)]">
                      <Zap size={16} className="text-orange-400" />
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-white/40 font-bold leading-none">Level</p>
                      <p className="text-lg font-black text-white leading-tight">{heroHeaderData.level}</p>
                    </div>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.04, y: -2 }}
                    className="glass-premium rounded-xl px-3 py-2.5 flex items-center gap-2.5 hover-lift"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_12px_rgba(16,185,129,0.2)]">
                      <Target size={16} className="text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-white/40 font-bold leading-none">Streak</p>
                      <p className="text-lg font-black text-white leading-tight">{heroHeaderData.streakDays}d</p>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Content sections — only active section is shown */}
          <div className="p-6 sm:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                variants={contentTransition}
                initial="initial"
                animate="animate"
                exit="exit"
                className="w-full"
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </motion.div>
  );
}
