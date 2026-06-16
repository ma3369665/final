import React from 'react';
import { motion } from 'framer-motion';
import { staggerContainer } from './animations';

const GamificationSection = () => {
  const stats = [
    { value: "50+", label: "Levels to Unlock" },
    { value: "365", label: "Day Streaks" },
    { value: "100+", label: "Achievements" },
    { value: "∞", label: "Pet Evolutions" },
  ];

  return (
    <section id="gamification" className="py-24 px-6 relative">
      <div className="max-w-7xl mx-auto">
        <div className="glass-effect rounded-3xl p-12 md:p-20 relative overflow-hidden border border-white/5">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[var(--color-brand-primary)]/10 via-transparent to-transparent opacity-60 pointer-events-none"></div>
          
          <div className="relative z-10 text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-heading font-bold mb-4 text-white">Gamify your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-brand-primary)] to-[var(--color-brand-accent)]">existence</span></h2>
          </div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10"
          >
            {stats.map((stat, i) => (
              <motion.div 
                key={i}
                variants={{
                  hidden: { opacity: 0, scale: 0.8 },
                  visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 100 } }
                }}
                className="text-center"
              >
                <div className="text-4xl md:text-6xl font-bold font-heading mb-2 text-white drop-shadow-[0_0_15px_rgba(32,212,137,0.3)]">
                  {stat.value}
                </div>
                <div className="text-white/70 font-medium text-sm md:text-base">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default GamificationSection;
