import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Target, TrendingUp, Sparkles, Clock, FileText, CheckCircle2, ChevronRight, Play, Circle, Activity, BookOpen, BrainCircuit, Flame, Zap, ArrowUpRight } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import useCommunityStore from '../../store/useCommunityStore';

// Time-aware greeting
function getGreeting() {
  const h = new Date().getHours();
  if (h < 5)  return 'Burning Midnight Oil';
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  if (h < 21) return 'Good Evening';
  return 'Late Session';
}

function getGreetingSub(pendingCount) {
  if (pendingCount === 0) return 'All objectives cleared. Exceptional output today.';
  if (pendingCount === 1) return `1 objective remains. Finish strong.`;
  return `${pendingCount} objectives in the pipeline. Let's execute.`;
}

// Relative time helper
function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.09 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 260, damping: 22 } }
};

export default function StudyOSDashboard({ setActiveView }) {
  const { tasks, focusMode, toggleTaskCompletion, customNotebooks, calendarEvents, activityLog } = useStudyStore();
  const currentUser = useCommunityStore(state => state.currentUser);
  const userName = currentUser ? currentUser.name.split(' ')[0] : 'Operator';

  // Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed || t.status === 'done').length;
  const pendingCount = tasks.filter(t => t.status === 'todo' || (!t.completed && !t.status)).length;
  const totalFocusMinutes = Math.floor(focusMode.history.filter(h => h.type === 'work').reduce((a, b) => a + b.duration, 0) / 60);
  const totalFocusHours = (totalFocusMinutes / 60).toFixed(1);
  const sessionsCount = focusMode.sessionsCompleted;
  const avgPerDay = sessionsCount > 0 ? (totalFocusMinutes / 7).toFixed(0) : '0';
  const focusPct = Math.min(Math.round((totalFocusMinutes / 120) * 100), 100);

  // Dynamic deadlines
  const upcomingDeadlines = calendarEvents
    .filter(ev => ev.date && new Date(ev.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3)
    .map(ev => {
      const evDate = new Date(ev.date);
      const diffDays = Math.ceil((evDate - new Date()) / (1000 * 60 * 60 * 24));
      return {
        title: ev.title,
        monthShort: evDate.toLocaleDateString('en-US', { month: 'short' }),
        dayNum: evDate.getDate(),
        time: ev.time || '',
        urgency: diffDays <= 1 ? 'red' : diffDays <= 3 ? 'orange' : 'slate',
        daysAway: diffDays <= 0 ? 'Today' : diffDays === 1 ? 'Tomorrow' : `In ${diffDays}d`
      };
    });

  // Recent notebooks
  const recentNotebooks = [...customNotebooks]
    .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
    .slice(0, 2);

  // Activity
  const recentActivity = (activityLog || []).slice(0, 5);

  const getActivityIcon = (type) => {
    switch(type) {
      case 'task_completed': return <CheckCircle2 size={12} className="text-emerald-400" />;
      case 'task_created': return <Target size={12} className="text-blue-400" />;
      case 'notebook_created': return <BookOpen size={12} className="text-indigo-400" />;
      case 'focus_completed': return <Flame size={12} className="text-orange-400" />;
      default: return <Activity size={12} className="text-slate-400" />;
    }
  };

  return (
    <div className="h-full w-full overflow-y-auto scrollbar-hide p-6 md:p-10 font-sans relative">
      
      {/* Aurora Background */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-indigo-500/8 to-fuchsia-500/8 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-emerald-500/6 to-cyan-500/6 blur-[100px] pointer-events-none rounded-full" />

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="max-w-6xl mx-auto space-y-6 relative z-10"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/60">
              {getGreeting()}, {userName}.
            </h1>
            <motion.div
              animate={{ rotate: [0, 15, -10, 15, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 4 }}
            >
              <Sparkles size={26} className="text-fuchsia-400 drop-shadow-[0_0_10px_rgba(232,121,249,0.6)]" />
            </motion.div>
          </div>
          <p className="text-sm text-white/40 font-medium tracking-wide">{getGreetingSub(pendingCount)}</p>
        </motion.div>

        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Daily Tasks */}
          <motion.div variants={itemVariants} className="glass-premium noise-overlay rounded-[2rem] p-6 flex flex-col group relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-emerald-500/10 blur-[40px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            
            <div className="flex items-center gap-3 mb-5 relative z-10">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(52,211,153,0.3)] transition-all">
                <Target size={20} />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">Action Items</h3>
                <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">{completedTasks}/{totalTasks} cleared</p>
              </div>
            </div>

            {/* Mini progress bar */}
            <div className="w-full h-1 bg-black/40 rounded-full overflow-hidden mb-5 relative z-10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-cyan-500"
                initial={{ width: 0 }}
                animate={{ width: totalTasks > 0 ? `${Math.round((completedTasks/totalTasks)*100)}%` : '0%' }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>

            <div className="space-y-2 relative z-10">
              {totalTasks === 0 && (
                <div className="p-4 text-center text-sm text-white/30 italic">No tasks yet — add one in Mission Control.</div>
              )}
              {tasks.slice(0, 3).map((task, idx) => (
                <motion.div 
                  key={task.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  onClick={() => toggleTaskCompletion(task.id)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all group/task hover:-translate-y-0.5 ${
                    task.completed || task.status === 'done' 
                      ? 'bg-white/[0.03] border border-white/5 opacity-60' 
                      : 'bg-emerald-500/8 border border-emerald-500/20 hover:border-emerald-500/40 hover:bg-emerald-500/15 hover:shadow-[0_4px_15px_rgba(52,211,153,0.15)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {task.completed || task.status === 'done'
                      ? <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                      : <Circle size={16} className="text-white/30 shrink-0 group-hover/task:text-emerald-400 transition-colors" />
                    }
                    <span className={`text-sm truncate max-w-[160px] ${task.completed || task.status === 'done' ? 'text-white/40 line-through' : 'text-white font-medium'}`}>{task.title}</span>
                  </div>
                  {task.priority && !task.completed && task.status !== 'done' && (
                    <span className={`text-[9px] px-2 py-1 rounded-lg font-black uppercase tracking-wider shrink-0 ${task.priority === 'Urgent' ? 'bg-red-500/20 text-red-400 border border-red-500/20' : task.priority === 'High' ? 'bg-orange-500/15 text-orange-400 border border-orange-500/20' : 'bg-white/5 text-white/40 border border-white/10'}`}>{task.priority}</span>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Upcoming Deadlines */}
          <motion.div variants={itemVariants} className="glass-premium noise-overlay rounded-[2rem] p-6 flex flex-col group relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-orange-500/8 blur-[40px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            
            <div className="flex items-center gap-3 mb-5 relative z-10">
              <div className="w-10 h-10 rounded-2xl bg-orange-500/15 border border-orange-500/30 text-orange-400 flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(251,146,60,0.3)] transition-all">
                <Calendar size={20} />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">Upcoming Deadlines</h3>
                <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">Next 7 days</p>
              </div>
            </div>

            <div className="space-y-3 flex-1 relative z-10">
              {upcomingDeadlines.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-sm text-white/25 italic text-center py-4">No deadlines. Add events in the Calendar widget.</div>
              ) : upcomingDeadlines.map((dl, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex gap-4 items-center group/dl hover:bg-white/5 rounded-xl p-2 -mx-2 transition-colors"
                >
                  <div className={`flex flex-col items-center justify-center w-12 h-14 rounded-xl border shrink-0 transition-all ${
                    dl.urgency === 'red' ? 'bg-red-500/10 border-red-500/30 text-red-400 shadow-[0_0_10px_rgba(248,113,113,0.2)]' : 
                    dl.urgency === 'orange' ? 'bg-orange-500/10 border-orange-500/30 text-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.2)]' : 
                    'bg-white/5 border-white/10 text-white/50'
                  }`}>
                    <span className="text-[9px] font-bold uppercase">{dl.monthShort}</span>
                    <span className="text-lg font-black leading-none mt-0.5">{dl.dayNum}</span>
                  </div>
                  <div className="flex flex-col justify-center flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-white group-hover/dl:text-orange-300 transition-colors truncate">{dl.title}</h4>
                    <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider">{dl.daysAway}{dl.time ? ` · ${dl.time}` : ''}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Focus Analytics */}
          <motion.div variants={itemVariants} className="glass-premium noise-overlay rounded-[2rem] p-6 flex flex-col group relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-blue-500/8 blur-[40px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

            <div className="flex items-center justify-between mb-5 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(96,165,250,0.3)] transition-all">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Focus Analytics</h3>
                  <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">Lifetime</p>
                </div>
              </div>
              <button onClick={() => setActiveView('tools_focus')} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all">
                <ArrowUpRight size={14} />
              </button>
            </div>
            
            {/* Premium SVG Ring */}
            <div className="flex-1 flex flex-col justify-center items-center relative z-10">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 144 144">
                  <circle cx="72" cy="72" r="62" stroke="rgba(255,255,255,0.04)" strokeWidth="10" fill="none" />
                  <circle cx="72" cy="72" r="62" stroke="rgba(96,165,250,0.08)" strokeWidth="16" fill="none" />
                  <motion.circle 
                    cx="72" cy="72" r="62" 
                    stroke="url(#focusDashGrad)"
                    strokeWidth="10" fill="none" strokeLinecap="round"
                    initial={{ strokeDasharray: 389.6, strokeDashoffset: 389.6 }}
                    animate={{ strokeDashoffset: 389.6 - (389.6 * focusPct) / 100 }}
                    transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
                    style={{ filter: 'drop-shadow(0 0 10px rgba(96,165,250,0.6))' }}
                  />
                  <defs>
                    <linearGradient id="focusDashGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#60a5fa" />
                      <stop offset="100%" stopColor="#22d3ee" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-blue-200">{totalFocusHours}h</span>
                  <span className="text-[9px] text-blue-400/80 font-bold uppercase tracking-wider">Focused</span>
                </div>
              </div>
            </div>

            <div className="flex justify-around items-center mt-4 relative z-10">
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Avg/Day</span>
                <span className="text-base font-black text-white">{avgPerDay}m</span>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Sessions</span>
                <span className="text-base font-black text-emerald-400">{sessionsCount}</span>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Target</span>
                <span className="text-base font-black text-cyan-400">{focusPct}%</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Lower Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          
          {/* Jump Back In */}
          <motion.div variants={itemVariants} className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-black text-base text-white tracking-tight">Jump Back In</h3>
              <button onClick={() => setActiveView('drive')} className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest flex items-center gap-1 transition-colors">
                All Files <ChevronRight size={12} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {recentNotebooks.map((nb, idx) => (
                <motion.div 
                  key={nb.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  onClick={() => setActiveView(nb.id)}
                  className="glass-premium noise-overlay rounded-2xl p-4 cursor-pointer hover:-translate-y-1 hover:border-indigo-500/30 transition-all group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-3 group-hover:shadow-[0_0_15px_rgba(99,102,241,0.3)] transition-all">
                    {typeof nb.icon === 'string' && (nb.icon.startsWith('data:image') || nb.icon.startsWith('http')) ? (
                      <img src={nb.icon} alt="" className="w-6 h-6 object-cover rounded" />
                    ) : (
                      <span className="text-lg">{nb.icon || <FileText size={18} />}</span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1 group-hover:text-indigo-300 transition-colors truncate relative z-10">{nb.label}</h4>
                  <p className="text-[10px] text-white/35 font-medium relative z-10">{timeAgo(nb.updatedAt)}</p>
                </motion.div>
              ))}
              {recentNotebooks.length === 0 && (
                <div className="col-span-2 p-6 text-center text-sm text-white/25 italic glass-premium rounded-2xl">Create a notebook to resume work here.</div>
              )}
            </div>
          </motion.div>

          {/* Activity Feed */}
          <motion.div variants={itemVariants} className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-black text-base text-white tracking-tight flex items-center gap-2">
                <Activity size={16} className="text-fuchsia-400 drop-shadow-[0_0_6px_rgba(232,121,249,0.6)]" /> Recent Activity
              </h3>
            </div>
            
            {recentActivity.length > 0 ? (
              <div className="glass-premium noise-overlay rounded-2xl p-4 space-y-2">
                {recentActivity.map((act, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex items-center gap-3 py-2 px-2 hover:bg-white/5 rounded-xl border border-transparent hover:border-white/10 transition-all group/act"
                  >
                    <div className="w-7 h-7 rounded-xl bg-white/5 flex items-center justify-center shrink-0 group-hover/act:scale-110 transition-transform">
                      {getActivityIcon(act.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs text-white/70 font-medium truncate block group-hover/act:text-white transition-colors">{act.title || act.type}</span>
                    </div>
                    <span className="text-[9px] text-white/30 font-bold uppercase tracking-wider shrink-0">{timeAgo(act.date)}</span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="glass-premium rounded-2xl p-6 relative overflow-hidden group bg-gradient-to-br from-fuchsia-500/8 to-indigo-500/8 border-fuchsia-500/20">
                <div className="absolute -right-10 -top-10 w-40 h-40 bg-fuchsia-500/15 rounded-full blur-[50px] group-hover:bg-fuchsia-500/25 transition-colors" />
                <div className="relative z-10 flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <BrainCircuit size={18} className="text-fuchsia-400" />
                    <h4 className="text-sm font-bold text-white">Generate Study Quiz</h4>
                  </div>
                  <p className="text-xs text-white/50 leading-relaxed">
                    Based on your notebooks, the AI Co-Pilot can generate a targeted practice exam to maximize retention.
                  </p>
                  <button 
                    onClick={() => setActiveView('tools_quiz')}
                    className="w-fit bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-full text-xs font-black shadow-lg shadow-fuchsia-500/20 transition-all hover:shadow-fuchsia-500/40 hover:-translate-y-0.5 flex items-center gap-2"
                  >
                    <Zap size={14} /> Engage Quiz Mode
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}


