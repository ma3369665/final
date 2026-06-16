import React, { useState, useEffect } from 'react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGamificationStore } from '../../store/useGamificationStore';
import { CheckCircle2, Clock, Zap, Target, TrendingUp, Flame } from 'lucide-react';
import { motion, useAnimation } from 'framer-motion';

// Animated Counter Component
const AnimatedCounter = ({ value, prefix = "", suffix = "" }) => {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    let startTimestamp = null;
    const duration = 1500;
    const targetValue = parseFloat(value) || 0;
    
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // easeOutQuart
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      const currentVal = (easeProgress * targetValue);
      
      // Formatting based on if original value was a float or int
      if (value.toString().includes('.')) {
        setDisplayValue(currentVal.toFixed(1));
      } else {
        setDisplayValue(Math.floor(currentVal));
      }
      
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    
    window.requestAnimationFrame(step);
  }, [value]);
  
  return <>{prefix}{displayValue}{suffix}</>;
};

export default function QuickStatsGrid() {
  const { tasks, focusMode } = useStudyStore();
  const { xp, streak, productivityScore } = useGamificationStore();

  const completedTasks = tasks.filter(t => t.completed).length;
  
  const totalFocusMinutes = focusMode.history.filter(h => h.type === 'work').reduce((acc, curr) => acc + curr.duration, 0) / 60;
  const focusHours = (totalFocusMinutes / 60).toFixed(1);
  const habitConsistency = Math.min(100, streak * 5);

  const stats = [
    { label: "Study Time", value: focusHours, suffix: "h", icon: Clock, color: "text-blue-400", bg: "bg-blue-400/10", glow: "from-blue-500/20 to-cyan-500/5" },
    { label: "Completed Goals", value: completedTasks, suffix: "", icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-400/10", glow: "from-emerald-500/20 to-teal-500/5" },
    { label: "Progress Rate", value: productivityScore, suffix: "%", icon: TrendingUp, color: "text-cyan-400", bg: "bg-cyan-400/10", glow: "from-cyan-500/20 to-blue-500/5" },
    { label: "XP Earned", value: xp, prefix: "+", suffix: "", icon: Zap, color: "text-yellow-400", bg: "bg-yellow-400/10", glow: "from-yellow-500/20 to-amber-500/5" },
    { label: "Focus Score", value: habitConsistency, suffix: "%", icon: Target, color: "text-purple-400", bg: "bg-purple-400/10", glow: "from-purple-500/20 to-fuchsia-500/5" },
    { label: "Daily Streak", value: streak, suffix: "d", icon: Flame, color: "text-orange-400", bg: "bg-orange-400/10", glow: "from-orange-500/20 to-red-500/5" },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="w-full h-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
    >
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <motion.div 
            variants={item}
            key={i} 
            className="relative h-full glass-premium noise-overlay glow-border-emerald rounded-2xl p-4 flex flex-col justify-between group overflow-hidden"
          >
            {/* Ambient Background Glow */}
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none mix-blend-screen`} />
            
            {/* Top Right Orb */}
            <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full ${stat.bg} blur-2xl opacity-50 group-hover:opacity-100 group-hover:scale-150 transition-all duration-700 pointer-events-none`} />

            <div className="flex items-center gap-3 relative z-10">
              <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color} transition-all duration-500 group-hover:scale-110 shadow-inner group-hover:shadow-[0_0_15px_currentColor] shrink-0`}>
                <Icon size={18} />
              </div>
              <div className="text-[11px] text-white/50 uppercase tracking-widest font-bold group-hover:text-white/80 transition-colors leading-tight">
                {stat.label}
              </div>
            </div>
            
            <div className="relative z-10 mt-3">
              <div className="text-3xl sm:text-4xl font-black text-white tracking-tight drop-shadow-md">
                <AnimatedCounter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
              </div>
            </div>

            {/* Bottom highlight line */}
            <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-transparent via-white/50 to-transparent group-hover:w-full transition-all duration-1000 opacity-50" />
          </motion.div>
        );
      })}
    </motion.div>
  );
}
