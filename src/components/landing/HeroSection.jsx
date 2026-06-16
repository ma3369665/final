import React from 'react';
import { motion } from 'framer-motion';
import { Play, ArrowRight } from 'lucide-react';
import { fadeUpVariant, staggerContainer } from './animations';
import { Link } from 'react-router-dom';

const HeroSection = () => (
  <section className="relative min-h-screen flex items-center justify-center pt-24 overflow-hidden">
    <div className="absolute inset-0 bg-grid-pattern opacity-30"></div>
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[var(--color-brand-primary)]/20 rounded-full blur-[120px] pointer-events-none"></div>

    <div className="relative z-10 max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="max-w-2xl"
      >
        <motion.div variants={fadeUpVariant} className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-effect text-sm text-[var(--color-brand-accent)] mb-6 border border-[var(--color-brand-accent)]/20">
          <span className="text-xl">✨</span> Productivity meets gamification
        </motion.div>
        <motion.h1 variants={fadeUpVariant} className="text-5xl lg:text-7xl font-bold font-heading leading-tight mb-6 text-white">
          Level up your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-brand-primary)] to-emerald-300">productivity</span> every single day
        </motion.h1>
        <motion.p variants={fadeUpVariant} className="text-lg text-white/70 mb-8 max-w-xl">
          Track your focus, complete tasks, earn XP, and grow your virtual pet companion. Stop procrastinating and start playing the game of life.
        </motion.p>
        <motion.div variants={fadeUpVariant} className="flex flex-col sm:flex-row items-center gap-4">
          <Link to="/signup" className="w-full sm:w-auto inline-flex bg-[var(--color-brand-primary)] hover:brightness-110 text-[#0e1115] font-semibold py-3 px-8 rounded-xl transition-all shadow-[0_0_20px_rgba(32,212,137,0.4)] hover:shadow-[0_0_30px_rgba(32,212,137,0.6)] items-center justify-center gap-2 text-lg cursor-pointer">
            Start Growing <ArrowRight className="w-5 h-5" />
          </Link>
          <button className="w-full sm:w-auto glass-effect hover:bg-white/5 text-white font-semibold py-3 px-8 rounded-xl transition-all flex items-center justify-center gap-2 text-lg cursor-pointer border border-white/10">
            <Play className="w-5 h-5" /> Watch Demo
          </button>
        </motion.div>
      </motion.div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="relative flex justify-center items-center mt-12 lg:mt-0"
      >
        <div className="relative w-72 h-72 lg:w-96 lg:h-96 glass-effect rounded-full border border-white/5 flex justify-center items-center p-8 shadow-[0_0_50px_rgba(32,212,137,0.1)]">
          <motion.div 
            animate={{ 
              y: [-10, 10, -10],
              scale: [1, 1.05, 1]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="w-40 h-40 lg:w-56 lg:h-56 rounded-full bg-gradient-to-b from-[var(--color-brand-primary)] to-emerald-900/50 shadow-[0_0_80px_rgba(32,212,137,0.4)] flex items-center justify-center relative overflow-hidden border border-[var(--color-brand-primary)]/50 text-6xl"
          >
            <span className="relative z-10" role="img" aria-label="egg">🥚</span>
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
          </motion.div>
          
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border border-dashed border-white/10"
          >
            <div className="absolute -top-3 left-1/2 w-6 h-6 bg-[var(--color-brand-accent)] rounded-full blur-[8px]"></div>
            <div className="absolute bottom-10 -right-2 w-4 h-4 bg-[var(--color-brand-primary)] rounded-full blur-[6px]"></div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  </section>
);

export default HeroSection;
