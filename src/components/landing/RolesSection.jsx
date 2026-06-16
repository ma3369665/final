import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Briefcase, Users } from 'lucide-react';
import { fadeUpVariant, staggerContainer } from './animations';

const RolesSection = () => {
  const roles = [
    { icon: <BookOpen className="w-8 h-8 text-[var(--color-brand-accent)]" />, title: "Student", desc: "Crush exams and assignments without the burnout.", points: ["Study timers", "Grade tracking", "Study pets"] },
    { icon: <Briefcase className="w-8 h-8 text-[var(--color-brand-accent)]" />, title: "Professional", desc: "Manage complex projects while maintaining work-life balance.", points: ["Deep work analytics", "Meeting blocks", "Career XP"] },
    { icon: <Users className="w-8 h-8 text-[var(--color-brand-accent)]" />, title: "Advisor", desc: "Keep track of clients and personal goals simultaneously.", points: ["Client boards", "Habit streaks", "Life alignment"] },
  ];

  return (
    <section id="roles" className="py-24 px-6 relative bg-gradient-to-b from-transparent via-[var(--color-brand-accent)]/5 to-transparent">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-heading font-bold mb-4 text-white">Built for <span className="text-[var(--color-brand-accent)]">ambitious minds</span></h2>
          <p className="text-white/70 max-w-2xl mx-auto text-lg">Whether you're studying for finals or building a startup.</p>
        </div>
        
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="grid md:grid-cols-3 gap-8"
        >
          {roles.map((role, i) => (
            <motion.div 
              key={i}
              variants={fadeUpVariant}
              whileHover={{ y: -5 }}
              className="bg-[var(--color-brand-bg)] border border-[var(--color-brand-accent)]/20 p-8 rounded-2xl relative overflow-hidden group hover:shadow-[0_10px_40px_rgba(245,158,11,0.1)] transition-all cursor-default"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-brand-accent)]/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-[var(--color-brand-accent)]/20 transition-colors"></div>
              
              <div className="relative z-10">
                <div className="mb-6 bg-[var(--color-brand-accent)]/10 w-16 h-16 rounded-2xl flex items-center justify-center">{role.icon}</div>
                <h3 className="text-2xl font-bold font-heading mb-3 text-white">{role.title}</h3>
                <p className="text-white/80 mb-6 text-sm">{role.desc}</p>
                <ul className="space-y-3">
                  {role.points.map((point, j) => (
                    <li key={j} className="flex items-center gap-3 text-sm text-white/70">
                      <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand-accent)]"></div>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default RolesSection;
