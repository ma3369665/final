import React, { useState } from 'react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';
import { CheckCircle2, Circle, AlertCircle, CalendarClock, Target, X, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGamificationStore } from '../../store/useGamificationStore';
import { MOOD_INDICATORS } from '../../constants/petConstants';
import { deriveMoodFromStats } from '../../store/useGamificationStore';

export default function TodayOverview() {
  const { tasks, calendarEvents, toggleTaskCompletion, isTaskModalOpen, setTaskModalOpen, addTask } = useStudyStore();
  const { pet, lastXPGain } = useGamificationStore();
  const { assignments, spaces, currentUser, updateSubmissionStatus } = useGrowthHubStore();

  // Derive mood using the unified system
  const mood = deriveMoodFromStats(pet.hap, pet.eng, pet.ful, pet.rest, lastXPGain ?? Date.now());
  const moodIndicator = MOOD_INDICATORS[mood] || MOOD_INDICATORS['happy'];

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Normal');

  // 3D Tilt State
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / 2;
    const y = (e.clientY - rect.top - rect.height / 2) / 2;
    setTilt({ x, y });
  };
  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
      title: newTaskTitle,
      priority: newTaskPriority,
      column: 'To Do',
      pageId: '2',
      xp: newTaskPriority === 'Urgent' ? 50 : newTaskPriority === 'High' ? 35 : 20
    });
    setNewTaskTitle('');
    setNewTaskPriority('Normal');
    setTaskModalOpen(false);
  };

  const pendingAssignments = assignments.filter(a => {
    const space = spaces.find(s => s.id === a.spaceId);
    if (!space || space.role === 'advisor') return false;
    const mySub = a.submissions?.find(sub => sub.memberId === (currentUser?.id || 'u1'));
    const isCompleted = mySub 
      ? (mySub.status === 'completed' || mySub.status === 'submitted' || mySub.status === 'graded') 
      : (a.status === 'completed' || a.status === 'graded');
    return !isCompleted;
  });
  
  const mappedAssignments = pendingAssignments.map(a => {
    const space = spaces.find(s => s.id === a.spaceId);
    return {
      id: 'gh-' + a.id,
      originalId: a.id,
      title: `[${space ? space.name : 'Unknown'}] ${a.title}`,
      priority: a.priority || 'High',
      xp: a.xp,
      isGrowthHub: true,
    };
  });

  const urgentTasks = tasks.filter(t => !t.completed && (t.priority === 'High' || t.priority === 'Urgent'));
  const otherTasks = tasks.filter(t => !t.completed && t.priority !== 'High' && t.priority !== 'Urgent');
  
  const allIncomplete = [...mappedAssignments, ...urgentTasks, ...otherTasks].sort((a,b) => {
    const weight = { 'Urgent': 3, 'High': 2, 'Normal': 1 };
    return (weight[b.priority] || 1) - (weight[a.priority] || 1);
  });

  const handleTaskClick = (task) => {
    if (task.isGrowthHub) {
      updateSubmissionStatus(task.originalId, currentUser?.id || 'u1', 'completed');
    } else {
      toggleTaskCompletion(task.id);
    }
  };
  
  const completedTasks = tasks.filter(t => t.completed).length + assignments.filter(a => {
    const space = spaces.find(s => s.id === a.spaceId);
    return space && space.role !== 'advisor' && (a.status === 'completed' || a.status === 'graded');
  }).length;
  const totalTasks = tasks.length + assignments.filter(a => {
    const space = spaces.find(s => s.id === a.spaceId);
    return space && space.role !== 'advisor';
  }).length;
  const progressPct = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  // Dynamic schedule combining Growth Hub deadlines and calendar events
  const todayStr = new Date().toISOString().split('T')[0];
  const allDeadlines = pendingAssignments
    .filter(a => a.deadline)
    .map(a => {
      const dt = new Date(a.deadline);
      return {
        timestamp: dt.getTime(),
        time: dt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        dateLabel: dt.toLocaleDateString([], { month: 'short', day: 'numeric' }),
        title: `Due: ${a.title}`,
        type: 'deadline'
      };
    });

  const allCalendarEvents = calendarEvents.map(e => {
    let dt = new Date();
    if (e.date) {
      dt = new Date(`${e.date}T${e.time || '00:00'}:00`);
      if (isNaN(dt.getTime())) dt = new Date(e.date);
    }
    return {
      timestamp: dt.getTime(),
      time: e.time || 'All Day',
      dateLabel: dt.toLocaleDateString([], { month: 'short', day: 'numeric' }),
      title: e.title,
      type: e.type || 'reminder'
    };
  });

  const schedule = [
    ...allCalendarEvents,
    ...allDeadlines
  ].sort((a, b) => a.timestamp - b.timestamp);

  return (
    <>
      <div id="mission-control-overview" className="w-full h-full glass-premium noise-overlay rounded-3xl p-6 flex flex-col relative overflow-hidden group/today">
        {/* Ambient glows */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/8 blur-[120px] rounded-full pointer-events-none group-hover/today:bg-emerald-500/12 transition-all duration-1000" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-cyan-500/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="flex items-center justify-between mb-6 relative z-10">
        <div>
          <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-white/70 tracking-tight">Mission Control</h2>
          <p className="text-xs text-white/40 font-bold uppercase tracking-widest mt-1">Today's Operational Overview</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
        
        {/* Left: Priority Tasks */}
        <div className="flex flex-col gap-3 border-r border-white/5 pr-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-white/80 flex items-center gap-2">
              <AlertCircle size={16} className="text-orange-400" /> Action Items
            </h3>
            <span className="text-xs text-white/40">{allIncomplete.length} pending</span>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-2 pr-2 thin-scroll">
            {allIncomplete.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                <CheckCircle2 size={32} className="text-emerald-400 mb-2" />
                <p className="text-sm font-bold text-white">All caught up!</p>
              </div>
            ) : (
              allIncomplete.map((task, idx) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => handleTaskClick(task)}
                  className="flex items-center gap-3 p-3 bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-white/15 rounded-xl cursor-pointer transition-all group hover:shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:-translate-y-0.5"
                >
                  <button className="text-white/30 group-hover:text-emerald-400 transition-all shrink-0 group-hover:scale-110">
                    <Circle size={18} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate group-hover:text-cyan-200 transition-colors">{task.title}</p>
                    <p className="text-[10px] text-white/40 flex items-center gap-2 mt-0.5">
                      <span className={`font-bold ${task.priority === 'High' || task.priority === 'Urgent' ? 'text-red-400' : 'text-emerald-400'}`}>
                        {task.priority || 'Normal'}
                      </span>
                      {task.xp && <span className="text-yellow-400 font-bold">+{task.xp} XP</span>}
                    </p>
                  </div>
                  <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Middle: Co-Pilot & Daily Progress */}
        <div className="flex flex-col items-center justify-start border-r border-white/[0.06] px-6 gap-6 pt-2">
          
          {/* Executive Co-Pilot Avatar — unified with MOOD_INDICATORS */}
          <div 
            className="relative w-32 h-32 flex items-center justify-center cursor-pointer group"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ perspective: 1000 }}
          >
            {/* Mood-colored Ambient Glow */}
            <div 
              className="absolute inset-0 rounded-full blur-[40px] opacity-30 group-hover:opacity-60 transition-all duration-700"
              style={{ background: `radial-gradient(circle, ${moodIndicator.glowColor}, transparent 70%)` }}
            />

            {/* Ground Shadow */}
            <div className="absolute -bottom-2 left-1/2 w-20 h-3 bg-black/50 rounded-[100%] blur-[6px] animate-shadow-pulse pointer-events-none" style={{ transform: 'translateX(-50%)' }} />

            {/* 3D Character Container */}
            <div 
              className="w-full h-full flex items-center justify-center relative z-10 animate-float-character transition-transform duration-200 ease-out"
              style={{ transform: `rotateX(${-tilt.y}deg) rotateY(${tilt.x}deg)`, transformStyle: 'preserve-3d' }}
            >
              <span className="relative animate-breathe flex items-center justify-center w-full h-full" style={{ transform: 'translateZ(40px)' }}>
                <img 
                  src="/assets/pet/onboarding/fox-greeting.png"
                  alt="Executive Co-Pilot"
                  className="w-28 h-28 object-contain"
                  style={{ filter: `${moodIndicator.filter} drop-shadow(0 15px 10px rgba(0,0,0,0.4)) drop-shadow(0 5px 5px rgba(0,0,0,0.2))` }}
                />
              </span>
            </div>

            {/* Mood Orbiting Particles */}
            <div className="absolute w-full h-full animate-spin-slow pointer-events-none" style={{ animationDuration: '8s' }}>
              <div className="absolute -top-2 left-1/2 w-2 h-2 rounded-full" style={{ background: moodIndicator.glowColor, boxShadow: `0 0 8px ${moodIndicator.glowColor}` }} />
            </div>
            <div className="absolute w-full h-full animate-spin-slow-reverse pointer-events-none" style={{ animationDuration: '12s' }}>
              <div className="absolute -bottom-1 right-2 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
            </div>

            {/* Mood pill */}
            <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border" style={{ color: moodIndicator.glowColor, borderColor: `${moodIndicator.glowColor}40`, background: `${moodIndicator.glowColor}15` }}>
                {moodIndicator.label}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center w-full">
            <h3 className="text-sm font-bold text-white/80 mb-6 flex items-center gap-2">
              <Target size={16} className="text-cyan-400" /> Daily Target
            </h3>
          
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 176 176">
              {/* Track */}
              <circle cx="88" cy="88" r="76" stroke="rgba(255,255,255,0.04)" strokeWidth="12" fill="none" />
              {/* Glow shadow ring */}
              <circle cx="88" cy="88" r="76" stroke="rgba(52,211,153,0.08)" strokeWidth="18" fill="none" />
              {/* Animated progress ring */}
              <motion.circle 
                cx="88" cy="88" r="76" 
                stroke="url(#dailyGrad)" 
                strokeWidth="12" fill="none" strokeLinecap="round"
                initial={{ strokeDasharray: 477.5, strokeDashoffset: 477.5 }}
                animate={{ strokeDashoffset: 477.5 - (477.5 * progressPct) / 100 }}
                transition={{ duration: 1.8, ease: [0.16,1,0.3,1] }}
                style={{ filter: 'drop-shadow(0 0 12px rgba(52,211,153,0.6))' }}
              />
              <defs>
                <linearGradient id="dailyGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-emerald-100 to-emerald-400 drop-shadow-lg">{progressPct}%</span>
              <span className="text-[10px] font-bold text-emerald-400/70 uppercase tracking-widest mt-1">Completed</span>
            </div>
          </div>
          
            <p className="text-xs text-white/40 text-center mt-2 font-medium">
              <span className="text-emerald-400 font-bold">{completedTasks}</span> of <span className="text-white font-bold">{totalTasks}</span> objectives cleared.
            </p>
          </div>
        </div>

        {/* Right: Schedule */}
        <div className="flex flex-col gap-3 pl-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-white/80 flex items-center gap-2">
              <CalendarClock size={16} className="text-purple-400" /> Schedule
            </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto thin-scroll space-y-3 pr-2">
            {schedule.length === 0 ? (
              <p className="text-xs text-white/30 text-center italic mt-4">No events scheduled.</p>
            ) : (
              schedule.map((item, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex gap-4 relative group/sched"
                >
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full mt-1 shadow-lg transition-transform group-hover/sched:scale-125 ${
                      item.type === 'meeting' ? 'bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.7)]' :
                      item.type === 'focus' ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]' :
                      item.type === 'deadline' ? 'bg-red-400 shadow-[0_0_10px_rgba(248,113,113,0.7)]' :
                      'bg-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.7)]'
                    }`} />
                    {i !== schedule.length - 1 && <div className="w-px flex-1 bg-gradient-to-b from-white/15 to-transparent mt-1.5 min-h-[20px]" />}
                  </div>
                  <div className="pb-4 flex-1">
                    <p className="text-[10px] font-bold text-white/40 mb-0.5 uppercase tracking-wider">
                      <span className="text-emerald-400/80 mr-1">{item.dateLabel}</span> &bull; {item.time}
                    </p>
                    <p className="text-sm text-white font-medium group-hover/sched:text-cyan-200 transition-colors">{item.title}</p>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>

      <AnimatePresence>
        {isTaskModalOpen && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/5">
                <div>
                  <h2 className="text-sm font-bold text-white">Add New Task</h2>
                  <p className="text-xs text-white/50 mt-0.5">Quickly add to your global task list</p>
                </div>
                <button 
                  onClick={() => setTaskModalOpen(false)}
                  className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleAddTask} className="p-5 flex flex-col gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-wider font-bold text-white/40 mb-1.5 block">Task Title</label>
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="E.g., Read Chapter 4, Submit Project..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider font-bold text-white/40 mb-1.5 block">Priority</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Normal', 'High', 'Urgent'].map(p => (
                      <div 
                        key={p}
                        onClick={() => setNewTaskPriority(p)}
                        className={`flex items-center justify-center gap-1.5 p-2 rounded-lg cursor-pointer border transition-colors ${
                          newTaskPriority === p 
                            ? (p === 'Urgent' ? 'bg-red-500/20 border-red-500/50 text-red-400' : p === 'High' ? 'bg-orange-500/20 border-orange-500/50 text-orange-400' : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400') 
                            : 'bg-transparent border-white/5 hover:bg-white/5 text-white/60'
                        }`}
                      >
                        <span className="text-xs font-bold">{p}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!newTaskTitle.trim()}
                  className="mt-2 w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-xs font-bold text-white transition-colors flex items-center justify-center gap-2"
                >
                  <Plus size={16} /> Save Task
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
