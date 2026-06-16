import React from 'react';
import { motion } from 'framer-motion';
import { Target, CheckCircle, Timer, Star, Zap, Shield } from 'lucide-react';
import { fadeUpVariant, staggerContainer } from './animations';

const FeaturesSection = () => {
  const features = [
    { icon: <Target className="w-6 h-6 text-[var(--color-brand-primary)]" />, title: "Workspaces", desc: "Organize your life in beautiful, Notion-style workspaces with limitless nesting." },
    { icon: <CheckCircle className="w-6 h-6 text-[var(--color-brand-primary)]" />, title: "Tasks", desc: "Break down big goals into manageable quests. Check them off, get the dopamine." },
    { icon: <Timer className="w-6 h-6 text-[var(--color-brand-primary)]" />, title: "Focus Timer", desc: "Deep work sessions powered by pomodoro and state-of-the-art AI analytics." },
    { icon: <Star className="w-6 h-6 text-[var(--color-brand-primary)]" />, title: "XP System", desc: "Earn experience points for everything you do. Level up realistically over time." },
    { icon: <Zap className="w-6 h-6 text-[var(--color-brand-primary)]" />, title: "Pet Companion", desc: "Hatch, grow, and evolve your pet by staying consistent with your daily habits." },
    { icon: <Shield className="w-6 h-6 text-[var(--color-brand-primary)]" />, title: "Security", desc: "End-to-end encrypted local-first data storage. Your habits belong to you." },
  ];

  return (
    <section id="features" className="py-24 px-6 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-heading font-bold mb-4 text-white">Powerful tools, <span className="text-[var(--color-brand-primary)]">playful execution</span></h2>
          <p className="text-white/70 max-w-2xl mx-auto text-lg">Everything you need to manage your personal life, disguised as a game.</p>
        </div>
        
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((item, i) => (
            <motion.div 
              key={i}
              variants={fadeUpVariant}
              whileHover={{ y: -5, scale: 1.02 }}
              className="glass-effect p-8 rounded-2xl hover:shadow-[0_10px_30px_rgba(32,212,137,0.1)] transition-all border border-white/5 hover:border-[var(--color-brand-primary)]/30 group cursor-default"
            >
              <div className="w-12 h-12 rounded-xl bg-[var(--color-brand-primary)]/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                {item.icon}
              </div>
              <h3 className="text-xl font-bold font-heading mb-3 text-white">{item.title}</h3>
              <p className="text-white/70 leading-relaxed text-sm">{item.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturesSection;
