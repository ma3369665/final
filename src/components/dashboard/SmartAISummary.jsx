import React, { useState, useEffect } from 'react';
import { Sparkles, Brain, AlertTriangle, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';

export default function SmartAISummary() {
  const [insight, setInsight] = useState('');
  const { tasks, focusMode } = useStudyStore();
  const { assignments, spaces } = useGrowthHubStore();
  
  const urgentTasks = tasks.filter(t => !t.completed && (t.priority === 'High' || t.priority === 'Urgent')).length;
  const todayStr = new Date().toISOString().split('T')[0];
  const assignmentsDueToday = assignments.filter(a => {
    const space = spaces.find(s => s.id === a.spaceId);
    return space && space.role !== 'advisor' && a.deadline && a.deadline.startsWith(todayStr) && a.status !== 'completed' && a.status !== 'graded';
  }).length;
  const totalFocusMinutes = focusMode.history.filter(h => h.type === 'work' && h.date && h.date.startsWith(todayStr)).reduce((acc, curr) => acc + curr.duration, 0) / 60;

  const fullInsight = `You have ${assignmentsDueToday} assignments due today and ${urgentTasks} high priority tasks pending. You've focused for ${Math.floor(totalFocusMinutes)} minutes today. Keep it up!`;

  // Typewriter effect for the AI message
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setInsight(fullInsight.slice(0, i));
      i++;
      if (i > fullInsight.length) clearInterval(interval);
    }, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-full bg-slate-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 relative overflow-hidden group">
      {/* AI Glow */}
      <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-emerald-500/20 blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-1000" />
      
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-500/20 rounded-lg">
              <Brain size={18} className="text-emerald-400" />
            </div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
              Smart AI Summary <Sparkles size={12} className="text-cyan-400" />
            </h3>
          </div>
          <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-md">Live</span>
        </div>

        <div className="flex-1 bg-black/40 rounded-xl p-4 border border-white/5 relative">
          <p className="text-sm text-emerald-100/90 leading-relaxed font-medium">
            {insight}
            <span className="inline-block w-1 h-3 ml-1 bg-emerald-400 animate-pulse" />
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-wider text-orange-400 bg-orange-400/10 px-3 py-2 rounded-lg border border-orange-400/20">
            <AlertTriangle size={12} /> High Priority Tasks
          </div>
          <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-wider text-cyan-400 bg-cyan-400/10 px-3 py-2 rounded-lg border border-cyan-400/20">
            <Zap size={12} /> Optimize Schedule
          </div>
        </div>
      </div>
    </div>
  );
}
