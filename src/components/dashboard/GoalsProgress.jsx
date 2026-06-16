import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Target, Flag, TrendingUp, BookOpen, Plus, Trash2, X, Zap, Clock, Brain } from 'lucide-react';
import { useGamificationStore } from '../../store/useGamificationStore';
import { useStudyStore } from '../../store/useStudyStore';
import { motion, AnimatePresence } from 'framer-motion';

const iconMap = {
  BookOpen,
  Target,
  TrendingUp,
  Zap,
  Clock,
  Brain
};

const predefinedGoals = [
  { label: 'Hyper Focus', type: 'Daily', icon: 'Clock', color: 'orange', description: 'Complete 2 hours of deep work' },
  { label: 'Task Crusher', type: 'Daily', icon: 'Zap', color: 'yellow', description: 'Complete 5 tasks in one day' },
  { label: 'Study Master', type: 'Weekly', icon: 'BookOpen', color: 'emerald', description: 'Study for 15 hours this week' },
  { label: 'Deep Work', type: 'Monthly', icon: 'Target', color: 'cyan', description: 'Log 50 hours of focus time' },
  { label: 'Consistent Habit', type: 'Weekly', icon: 'TrendingUp', color: 'purple', description: 'Maintain a 7-day streak' },
  { label: 'Mindful Learner', type: 'Daily', icon: 'Brain', color: 'blue', description: 'Complete all planned reviews' }
];

export default function GoalsProgress() {
  const { goals, addGoal, removeGoal, isGoalModalOpen, setGoalModalOpen } = useGamificationStore();
  const { tasks, focusMode } = useStudyStore();

  const todayStr = new Date().toISOString().split('T')[0];
  const completedTasksToday = tasks.filter(t => t.completed).length; 
  const totalFocusMinutesToday = Math.floor(focusMode.history.filter(h => h.type === 'work' && h.date && h.date.startsWith(todayStr)).reduce((acc, curr) => acc + curr.duration, 0) / 60);
  
  const calculateGoalProgress = (goal) => {
    let pct = 0;
    if (goal.label === 'Hyper Focus') pct = (totalFocusMinutesToday / 120) * 100;
    else if (goal.label === 'Task Crusher') pct = (completedTasksToday / 5) * 100;
    else if (goal.label === 'Study Master') pct = (totalFocusMinutesToday / 900) * 100;
    else if (goal.label === 'Deep Work') {
      const totalLifetimeMins = Math.floor(focusMode.history.filter(h => h.type === 'work').reduce((acc, curr) => acc + curr.duration, 0) / 60);
      pct = (totalLifetimeMins / 3000) * 100;
    } 
    else if (goal.label === 'Consistent Habit') {
      const streak = useGamificationStore.getState().streak;
      pct = (streak / 7) * 100;
    } 
    else pct = goal.progress || 0;
    return Math.min(100, Math.round(pct));
  };

  const dynamicGoals = goals.map(g => ({ ...g, progress: calculateGoalProgress(g) }));

  return (
    <>
      <div className="w-full h-full glass-premium noise-overlay glow-border-emerald rounded-3xl p-6 flex flex-col relative overflow-hidden group/goals">
        {/* Ambient Glow */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/10 blur-[60px] rounded-full pointer-events-none opacity-50 group-hover/goals:opacity-100 transition-opacity duration-700" />
        
        <div className="flex items-center justify-between mb-6 relative z-10">
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <Flag size={16} className="text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]" /> Goals Progress
          </h3>
          <span className="text-[10px] uppercase tracking-widest font-bold text-white/40">{goals.length} Active</span>
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll flex flex-col gap-5 pr-2 relative z-10">
          {goals.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-white/40">
              <Target size={32} className="mb-2 opacity-50" />
              <p className="text-sm font-medium">No active goals</p>
              <p className="text-xs">Click manage to add some!</p>
            </div>
          ) : (
            dynamicGoals.map((goal, index) => {
              const Icon = iconMap[goal.icon] || Target;
              const bgGradients = {
                emerald: 'from-emerald-600 via-emerald-400 to-emerald-300', 
                cyan: 'from-cyan-600 via-cyan-400 to-cyan-300', 
                purple: 'from-purple-600 via-purple-400 to-purple-300',
                orange: 'from-orange-600 via-orange-400 to-orange-300', 
                yellow: 'from-yellow-600 via-yellow-400 to-yellow-300', 
                blue: 'from-blue-600 via-blue-400 to-blue-300'
              };
              const textColors = {
                emerald: 'text-emerald-400', cyan: 'text-cyan-400', purple: 'text-purple-400',
                orange: 'text-orange-400', yellow: 'text-yellow-400', blue: 'text-blue-400'
              };
              const shadowColors = {
                emerald: 'shadow-emerald-500/50', cyan: 'shadow-cyan-500/50', purple: 'shadow-purple-500/50',
                orange: 'shadow-orange-500/50', yellow: 'shadow-yellow-500/50', blue: 'shadow-blue-500/50'
              };

              return (
                <motion.div 
                  key={goal.id} 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex flex-col gap-2 group/item"
                >
                  <div className="flex justify-between items-end">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl bg-white/5 border border-white/10 group-hover/item:scale-110 transition-transform shadow-inner`}>
                        <Icon size={14} className={textColors[goal.color]} />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white group-hover/item:text-cyan-300 transition-colors">{goal.label}</h4>
                        <span className="text-[9px] uppercase tracking-wider text-white/40 font-bold">{goal.type}</span>
                      </div>
                    </div>
                    <span className={`text-xs font-black ${textColors[goal.color]} drop-shadow-md`}>{goal.progress}%</span>
                  </div>
                  
                  {/* Premium 3D Progress Bar */}
                  <div className="w-full h-2.5 bg-black/60 rounded-full overflow-hidden shadow-inner border border-white/10 relative">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${goal.progress}%` }}
                      transition={{ duration: 1.5, ease: "easeOut", delay: index * 0.1 + 0.2 }}
                      className={`h-full rounded-full bg-gradient-to-r ${bgGradients[goal.color]} relative overflow-hidden shadow-[0_0_12px_currentColor]`}
                    >
                      {/* Inner 3D Highlight */}
                      <div className="absolute inset-x-0 top-0 h-[1px] bg-white/50" />
                      {/* Animated Shimmer */}
                      <motion.div 
                        animate={{ x: ['-100%', '200%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear', delay: Math.random() * 2 }}
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent w-1/2 skew-x-[-20deg]"
                      />
                    </motion.div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        <button 
          onClick={() => setGoalModalOpen(true)}
          className="mt-6 w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-white/70 hover:text-white transition-all hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] relative z-10"
        >
          Manage Goals
        </button>
      </div>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {isGoalModalOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[99999] bg-slate-950 flex flex-col items-center pt-[10vh] px-4 sm:px-6 lg:px-8"
            >
              <motion.div 
                initial={{ opacity: 0, y: -40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-4xl bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.8)] flex flex-col h-[75vh]"
              >
                <div className="p-8 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                  <div>
                    <h2 className="text-3xl font-black text-white tracking-tight">Manage Goals</h2>
                    <p className="text-sm text-white/50 mt-2 font-medium">Select and track your personal study goals</p>
                  </div>
                  <button 
                    onClick={() => setGoalModalOpen(false)}
                    className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-all hover:rotate-90 hover:scale-110"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="p-8 overflow-y-auto thin-scroll flex-1 flex flex-col gap-10">
                  <div>
                    <h3 className="text-sm uppercase tracking-widest font-bold text-white/40 mb-6 flex items-center gap-2">
                      <Target size={16} className="text-emerald-400" /> Available Goals
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {predefinedGoals.map((g, i) => {
                        const isAdded = goals.some(active => active.label === g.label);
                        const Icon = iconMap[g.icon] || Target;
                        const textColors = {
                          emerald: 'text-emerald-400', cyan: 'text-cyan-400', purple: 'text-purple-400',
                          orange: 'text-orange-400', yellow: 'text-yellow-400', blue: 'text-blue-400'
                        };

                        return (
                          <div key={i} className={`flex items-center justify-between p-5 rounded-2xl border transition-all duration-300 ${
                            isAdded ? 'bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_20px_rgba(52,211,153,0.1)]' : 'bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10 hover:-translate-y-1'
                          }`}>
                            <div className="flex gap-4 items-center">
                              <div className={`p-3 rounded-xl bg-black/40 shadow-inner`}>
                                <Icon size={20} className={textColors[g.color]} />
                              </div>
                              <div>
                                <p className="text-base font-bold text-white mb-0.5">{g.label}</p>
                                <p className="text-xs text-white/50">{g.description}</p>
                              </div>
                            </div>
                            <button
                              disabled={isAdded}
                              onClick={() => addGoal(g)}
                              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                                isAdded ? 'bg-emerald-500/20 text-emerald-400 cursor-not-allowed' : 'bg-white/10 hover:bg-white/20 text-white hover:scale-105 active:scale-95'
                              }`}
                            >
                              {isAdded ? 'Added' : <><Plus size={16} /> Add</>}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm uppercase tracking-widest font-bold text-white/40 mb-6 flex items-center gap-2">
                      <Flag size={16} className="text-cyan-400" /> Active Goals
                    </h3>
                    <div className="space-y-3">
                      {goals.length === 0 ? (
                        <div className="p-8 border border-white/5 border-dashed rounded-2xl flex flex-col items-center justify-center text-center">
                          <Target size={32} className="text-white/20 mb-3" />
                          <p className="text-sm font-medium text-white/40">No active goals yet.</p>
                          <p className="text-xs text-white/30 mt-1">Select a goal from above to start tracking.</p>
                        </div>
                      ) : (
                        dynamicGoals.map(goal => (
                          <div key={goal.id} className="flex items-center justify-between p-4 bg-black/30 rounded-xl border border-white/10 hover:border-white/20 transition-all">
                            <div className="flex items-center gap-4">
                              <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                                {React.createElement(iconMap[goal.icon] || Target, { size: 16, className: "text-white/70" })}
                              </div>
                              <span className="text-sm font-bold text-white/90">{goal.label}</span>
                            </div>
                            <button 
                              onClick={() => removeGoal(goal.id)}
                              className="p-2 text-white/40 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors flex items-center gap-2"
                              title="Remove Goal"
                            >
                              <span className="text-xs font-bold uppercase tracking-wider hidden sm:block">Remove</span>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
