import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Calendar as CalendarIcon, Clock, MoreHorizontal, Plus, Flag, MoreVertical, LayoutGrid, ListTodo, CircleDashed, CheckCircle2, X, Trash2 } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import CalendarSnapshot from '../dashboard/CalendarSnapshot';

export default function StudyOSMissionControl() {
  const { tasks, addTask, editTask, deleteTask, toggleTaskCompletion, habits, addHabit, toggleHabit: storeToggleHabit, calendarEvents, addCalendarEvent } = useStudyStore();
  const [viewType, setViewType] = useState('board');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState('task');

  // Task Form State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskCategory, setTaskCategory] = useState('Study');
  const [taskDueDate, setTaskDueDate] = useState('');

  // Habit Form State
  const [habitName, setHabitName] = useState('');
  const [habitColorIndex, setHabitColorIndex] = useState(0);

  const addNewHabit = () => {
    setModalTab('habit');
    setHabitName('');
    setHabitColorIndex((habits || []).length % 5);
    setIsModalOpen(true);
  };

  const handleCreateTaskSubmit = (e) => {
    e.preventDefault();
    if (!taskTitle || !taskTitle.trim()) return;
    addTask({
      title: taskTitle.trim(),
      priority: taskPriority,
      tag: taskCategory,
      status: 'todo',
      completed: false,
      dueDate: taskDueDate || null
    });
    setIsModalOpen(false);
    setTaskTitle('');
    setTaskDueDate('');
  };

  const handleCreateHabitSubmit = (e) => {
    e.preventDefault();
    if (!habitName || !habitName.trim()) return;
    const colors = [
      { color: 'text-orange-400', bg: 'bg-orange-500/20' },
      { color: 'text-blue-400', bg: 'bg-blue-500/20' },
      { color: 'text-cyan-400', bg: 'bg-cyan-500/20' },
      { color: 'text-fuchsia-400', bg: 'bg-fuchsia-500/20' },
      { color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
    ];
    const style = colors[habitColorIndex % colors.length];
    addHabit({ name: habitName.trim(), ...style });
    setIsModalOpen(false);
    setHabitName('');
  };

  // Dynamic deadlines from calendarEvents (#3)
  const deadlines = (calendarEvents || []).filter(ev => {
    if (!ev.date) return false;
    return new Date(ev.date) >= new Date(new Date().toDateString());
  }).sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 5).map(ev => {
    const evDate = new Date(ev.date);
    const now = new Date(new Date().toDateString());
    const diffDays = Math.ceil((evDate - now) / (1000 * 60 * 60 * 24));
    return {
      title: ev.title,
      date: diffDays === 0 ? 'Today' : diffDays === 1 ? 'Tomorrow' : evDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      time: ev.time || '',
      urgency: diffDays <= 0 ? 'red' : diffDays <= 2 ? 'orange' : 'slate'
    };
  });

  // Drag and Drop Handlers
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  const handleDragStart = (e, id) => {
    setDraggedTaskId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    if (draggedTaskId !== null) {
      editTask(draggedTaskId, { 
        status: targetStatus,
        completed: targetStatus === 'done'
      });
      setDraggedTaskId(null);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full min-h-full flex flex-col font-sans text-slate-200 relative"
    >
      {/* Background Glows */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-emerald-500/10 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-orange-500/10 blur-[120px] pointer-events-none rounded-full" />

      <div className="max-w-[1600px] mx-auto w-full p-8 flex flex-col relative z-10 gap-6">
        
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[1rem] bg-emerald-500/20 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <Flame size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Mission Control</h1>
              <p className="text-slate-400 text-sm font-medium">Your tasks, habits, and schedule in one place.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 p-1 rounded-xl">
            <button 
              onClick={() => setViewType('board')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                viewType === 'board' ? 'bg-white/10 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Board View
            </button>
            <button 
              onClick={() => setViewType('list')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                viewType === 'list' ? 'bg-white/10 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              List View
            </button>
          </div>
        </div>

        {/* 1. Habit Tracker Strip — now from Zustand store (#8) */}
        <div className="shrink-0 flex gap-4 overflow-x-auto scrollbar-hide py-2">
          {(habits || []).map((habit) => (
            <div 
              key={habit.id} 
              onClick={() => storeToggleHabit(habit.id)}
              className="flex items-center gap-4 bg-white/[0.03] border border-white/10 rounded-2xl p-4 min-w-[200px] hover:bg-white/[0.05] transition-colors cursor-pointer group"
            >
              <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                <svg className="w-full h-full -rotate-90 transform">
                  <circle cx="24" cy="24" r="20" className="stroke-white/10 fill-none stroke-[4]" />
                  {habit.completed && (
                    <circle cx="24" cy="24" r="20" className={`stroke-current ${habit.color} fill-none stroke-[4] stroke-dasharray-[125] stroke-dashoffset-[0]`} strokeLinecap="round" />
                  )}
                </svg>
                <div className={`absolute inset-0 flex flex-col items-center justify-center ${habit.completed ? habit.color : 'text-slate-500'}`}>
                  {habit.completed ? <Flame size={16} className="fill-current" /> : <CircleDashed size={16} />}
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">{habit.name}</span>
                <span className="text-[11px] text-slate-500 font-medium">{habit.streak} day streak</span>
              </div>
            </div>
          ))}
          <button 
            onClick={addNewHabit}
            className="flex items-center justify-center gap-2 bg-transparent border-2 border-dashed border-white/10 hover:border-emerald-500/30 hover:bg-emerald-500/5 rounded-2xl p-4 min-w-[200px] text-slate-500 hover:text-emerald-400 transition-all font-bold text-sm"
          >
            <Plus size={16} /> New Habit
          </button>
        </div>

        {/* Split View */}
        <div className="flex gap-6 min-h-[500px]">
          
          {/* Left Column: Smart Calendar & Deadlines */}
          <div className="w-[320px] flex flex-col gap-6 shrink-0">
            {/* Mini Calendar Widget */}
            <div className="shrink-0">
              <CalendarSnapshot />
            </div>

            {/* Upcoming Deadlines Timeline — dynamic (#3) */}
            <div className="flex-1 bg-white/[0.03] border border-white/10 rounded-3xl p-6 flex flex-col overflow-hidden">
              <h3 className="font-bold text-white flex items-center gap-2 mb-6"><Clock size={16} className="text-orange-400"/> Upcoming Deadlines</h3>
              <div className="flex-1 overflow-y-auto scrollbar-hide space-y-6 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-white/10">
                {deadlines.length === 0 ? (
                  <div className="text-center text-xs text-slate-500 italic py-6">No upcoming deadlines. Add events on the calendar!</div>
                ) : deadlines.map((dl, i) => (
                  <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className={`flex items-center justify-center w-5 h-5 rounded-full border-4 border-[#0a0c10] bg-slate-400 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm ${
                      dl.urgency === 'red' ? 'bg-red-500 shadow-red-500/50' : dl.urgency === 'orange' ? 'bg-orange-500' : ''
                    }`} />
                    <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] p-3 rounded-xl bg-white/5 border border-white/10 group-hover:border-white/20 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${dl.urgency === 'red' ? 'text-red-400' : dl.urgency === 'orange' ? 'text-orange-400' : 'text-slate-400'}`}>{dl.date}</span>
                        <span className="text-[10px] text-slate-500">{dl.time}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white truncate">{dl.title}</h4>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Project Board (Kanban) */}
          <div className="flex-1 bg-white/[0.03] border border-white/10 rounded-3xl p-6 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-white flex items-center gap-2"><LayoutGrid size={16} className="text-emerald-400"/> Active Assignments</h3>
              <button 
                onClick={() => {
                  setModalTab('task');
                  setTaskTitle('');
                  setTaskPriority('Medium');
                  setTaskCategory('Study');
                  setIsModalOpen(true);
                }}
                className="flex items-center gap-1 bg-emerald-500 hover:bg-emerald-400 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-lg shadow-emerald-500/20"
              >
                <Plus size={14} /> Add Task
              </button>
            </div>

            {/* List View or Kanban Board */}
            {viewType === 'list' ? (
              <div className="flex-1 flex flex-col gap-3 overflow-y-auto scrollbar-hide">
                {tasks.length === 0 ? (
                  <div className="text-center text-slate-500 py-12 italic">No tasks created. Add one above!</div>
                ) : (
                  tasks.map(task => (
                    <div 
                      key={task.id}
                      className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl hover:border-emerald-500/30 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => toggleTaskCompletion(task.id)}
                          className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                            task.completed || task.status === 'done'
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-slate-500 hover:border-slate-400'
                          }`}
                        >
                          {(task.completed || task.status === 'done') && <CheckCircle2 size={12} className="fill-current text-white" />}
                        </button>
                        <span className={`text-sm font-medium ${
                          task.completed || task.status === 'done' ? 'text-slate-500 line-through' : 'text-slate-200'
                        }`}>
                          {task.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-fuchsia-500/20 text-fuchsia-400">{task.course || task.tag || 'General'}</span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase">{task.status || 'todo'}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              /* Kanban Columns */
              <div className="flex-1 flex gap-4 overflow-x-auto scrollbar-hide">
                
                {/* To Do */}
                <div 
                  className="w-80 shrink-0 flex flex-col gap-3 min-h-[200px]"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, 'todo')}
                >
                  <div className="flex items-center justify-between px-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-slate-500" /> To Do <span className="bg-white/10 px-1.5 py-0.5 rounded text-white">{tasks.filter(t => t.status === 'todo').length}</span>
                    </span>
                    <button className="text-slate-500 hover:text-white"><MoreHorizontal size={14} /></button>
                  </div>
                  <div className="flex flex-col gap-3 flex-1">
                    {tasks.filter(t => t.status === 'todo').map(task => (
                      <div 
                        key={task.id} 
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className="bg-white/5 border border-white/10 rounded-2xl p-4 cursor-grab active:cursor-grabbing hover:border-emerald-500/50 hover:bg-white/10 transition-colors group"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-fuchsia-500/20 text-fuchsia-400">{task.course || task.tag || 'General'}</span>
                          <Flag size={12} className={task.priority === 'High' || task.priority === 'high' ? 'text-red-400' : 'text-slate-500'} />
                        </div>
                        <h4 className="text-sm font-bold text-white mb-2">{task.title}</h4>
                        {task.dueDate && (
                          <div className="text-[10px] text-orange-400 font-bold mb-2">Due: {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                        )}
                        <div className="flex items-center justify-between text-slate-500">
                          <div className="flex items-center gap-1.5 text-xs">
                            <CircleDashed size={14} /> {(task.subtasks || []).filter(s => s.completed).length}/{(task.subtasks || []).length} subtasks
                          </div>
                          <button onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }} className="p-1 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded hover:bg-red-500/10" title="Delete task">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* In Progress */}
                <div 
                  className="w-80 shrink-0 flex flex-col gap-3 min-h-[200px]"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, 'in-progress')}
                >
                  <div className="flex items-center justify-between px-2">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" /> In Progress <span className="bg-emerald-500/20 px-1.5 py-0.5 rounded text-emerald-400">{tasks.filter(t => t.status === 'in-progress').length}</span>
                    </span>
                    <button className="text-slate-500 hover:text-white"><MoreHorizontal size={14} /></button>
                  </div>
                  <div className="flex flex-col gap-3 flex-1">
                    {tasks.filter(t => t.status === 'in-progress').map(task => (
                      <div 
                        key={task.id} 
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className="bg-white/5 border border-white/10 rounded-2xl p-4 cursor-grab active:cursor-grabbing hover:border-emerald-500/50 hover:bg-white/10 transition-colors group"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-500/20 text-orange-400">{task.course || task.tag || 'General'}</span>
                          <Flag size={12} className={task.priority === 'High' || task.priority === 'high' ? 'text-red-400' : 'text-slate-500'} />
                        </div>
                        <h4 className="text-sm font-bold text-white mb-2">{task.title}</h4>
                        {task.dueDate && (
                          <div className="text-[10px] text-orange-400 font-bold mb-2">Due: {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                        )}
                        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden mb-3">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(task.subtasks || []).length > 0 ? ((task.subtasks || []).filter(s => s.completed).length / (task.subtasks || []).length) * 100 : 50}%` }} />
                        </div>
                        <div className="flex items-center justify-between text-slate-500">
                          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                            <ListTodo size={14} /> {(task.subtasks || []).filter(s => s.completed).length}/{(task.subtasks || []).length} subtasks
                          </div>
                          <button onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }} className="p-1 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded hover:bg-red-500/10" title="Delete task">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Completed */}
                <div 
                  className="w-80 shrink-0 flex flex-col gap-3 min-h-[200px]"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, 'done')}
                >
                  <div className="flex items-center justify-between px-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-slate-600" /> Completed <span className="bg-white/5 px-1.5 py-0.5 rounded text-slate-500">{tasks.filter(t => t.status === 'done').length}</span>
                    </span>
                    <button className="text-slate-500 hover:text-white"><MoreHorizontal size={14} /></button>
                  </div>
                  <div className="flex flex-col gap-3 flex-1 opacity-50 hover:opacity-100 transition-opacity">
                    {tasks.filter(t => t.status === 'done').map(task => (
                      <div 
                        key={task.id} 
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className="bg-white/5 border border-white/10 rounded-2xl p-4 cursor-grab active:cursor-grabbing hover:border-slate-500 hover:bg-white/10 transition-colors group"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-400">{task.course || task.tag || 'General'}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white mb-3 line-through text-slate-400">{task.title}</h4>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <CheckCircle2 size={14} /> Done
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>

        </div>
      </div>

      {/* Unified Creation Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-[400] flex items-center justify-center p-4">
              {/* Backdrop */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsModalOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-md"
              />

              {/* Modal Card */}
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="bg-[#0b0f17]/90 border border-white/10 rounded-[2rem] shadow-2xl backdrop-blur-2xl max-w-md w-full p-8 relative overflow-hidden z-10"
              >
                {/* Glow decoration */}
                <div className="absolute -top-32 -right-32 w-64 h-64 bg-emerald-500/10 blur-[80px] pointer-events-none rounded-full" />
                <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-orange-500/10 blur-[80px] pointer-events-none rounded-full" />

                {/* Close Button */}
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-6 right-6 w-8 h-8 rounded-full bg-white/5 border border-white/10 text-slate-400 hover:text-white flex items-center justify-center hover:bg-white/10 transition-colors"
                >
                  <X size={16} />
                </button>

                {/* Segmented Tab Controls */}
                <div className="flex bg-white/5 border border-white/10 p-1 rounded-xl mb-6 font-sans">
                  <button 
                    onClick={() => setModalTab('task')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                      modalTab === 'task' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Create Task
                  </button>
                  <button 
                    onClick={() => setModalTab('habit')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                      modalTab === 'habit' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Create Habit
                  </button>
                </div>

                {/* Content Form */}
                {modalTab === 'task' ? (
                  <form onSubmit={handleCreateTaskSubmit} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Task Title</label>
                      <input 
                        type="text"
                        value={taskTitle}
                        onChange={(e) => setTaskTitle(e.target.value)}
                        placeholder="What needs to be done?"
                        className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-medium"
                        required
                        autoFocus
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Due Date (optional)</label>
                      <input 
                        type="date"
                        value={taskDueDate}
                        onChange={(e) => setTaskDueDate(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500 transition-colors text-sm font-medium [color-scheme:dark]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Priority Level</label>
                      <div className="flex gap-2">
                        {['High', 'Medium', 'Low'].map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => setTaskPriority(level)}
                            className={`flex-1 py-2.5 text-xs font-bold rounded-xl border transition-all ${
                              taskPriority === level 
                                ? level === 'High' 
                                  ? 'bg-red-500/20 border-red-500/40 text-red-400 shadow-inner' 
                                  : level === 'Medium'
                                    ? 'bg-orange-500/20 border-orange-500/40 text-orange-400 shadow-inner'
                                    : 'bg-blue-500/20 border-blue-500/40 text-blue-400 shadow-inner'
                                : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Category / Type</label>
                      <div className="grid grid-cols-3 gap-2">
                        {['Study', 'Work', 'Home', 'Personal', 'General'].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setTaskCategory(cat)}
                            className={`py-2 px-1 text-[11px] font-bold rounded-xl border transition-all text-center ${
                              taskCategory === cat 
                                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400 shadow-inner' 
                                : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button 
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="flex-1 py-3 border border-white/10 rounded-xl font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-colors text-xs"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-xs"
                      >
                        Create Task
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleCreateHabitSubmit} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Habit Name</label>
                      <input 
                        type="text"
                        value={habitName}
                        onChange={(e) => setHabitName(e.target.value)}
                        placeholder="e.g. Read 30 minutes"
                        className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-medium"
                        required
                        autoFocus
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Color Style</label>
                      <div className="flex gap-3 items-center p-3 bg-white/5 border border-white/10 rounded-xl justify-around">
                        {['text-orange-400', 'text-blue-400', 'text-cyan-400', 'text-fuchsia-400', 'text-emerald-400'].map((colorClass, idx) => {
                          const bgClasses = ['bg-orange-500/20', 'bg-blue-500/20', 'bg-cyan-500/20', 'bg-fuchsia-500/20', 'bg-emerald-500/20'];
                          const rawColors = ['bg-orange-400', 'bg-blue-400', 'bg-cyan-400', 'bg-fuchsia-400', 'bg-emerald-400'];
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setHabitColorIndex(idx)}
                              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                                habitColorIndex === idx ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0b0f17] scale-110' : 'hover:scale-105'
                              } ${bgClasses[idx]}`}
                            >
                              <div className={`w-3.5 h-3.5 rounded-full ${rawColors[idx]}`} />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button 
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="flex-1 py-3 border border-white/10 rounded-xl font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-colors text-xs"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-xs"
                      >
                        Create Habit
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}
    </motion.div>
  );
}
