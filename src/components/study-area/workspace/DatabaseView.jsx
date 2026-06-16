import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useStudyStore } from '../../../store/useStudyStore';
import { 
  Plus, MoreHorizontal, CheckCircle2, Circle, Flag, Tag, ChevronLeft, 
  ChevronRight, Search, Sparkles, Filter, Trash2, X, Calendar, AlignLeft, Check 
} from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence } from 'framer-motion';

const priorityOptions = [
  { value: 'Low', label: 'Low', color: 'bg-blue-400' },
  { value: 'Medium', label: 'Medium', color: 'bg-amber-400' },
  { value: 'High', label: 'High', color: 'bg-orange-500' },
  { value: 'Urgent', label: 'Urgent', color: 'bg-red-500' }
];

const tagOptions = [
  { value: 'General', label: 'General', color: 'bg-gray-400' },
  { value: 'Important', label: 'Important', color: 'bg-purple-400' },
  { value: 'Study', label: 'Study', color: 'bg-sky-400' },
  { value: 'Assignment', label: 'Assignment', color: 'bg-pink-400' }
];

import CustomSelect from '../CustomSelect';

const COLUMN_COLORS = [
  { label: 'Amber', value: 'bg-amber-500' },
  { label: 'Emerald', value: 'bg-emerald-500' },
  { label: 'Blue', value: 'bg-blue-500' },
  { label: 'Purple', value: 'bg-purple-500' },
  { label: 'Rose', value: 'bg-rose-500' },
  { label: 'Cyan', value: 'bg-cyan-500' }
];

export default function DatabaseView({ pageId }) {
  const { tasks, addTask, editTask, toggleTaskCompletion, deleteTask, reorderTasks } = useStudyStore();
  const [newTaskTitles, setNewTaskTitles] = useState({});
  const [openMenuId, setOpenMenuId] = useState(null);
  const [editingColumnId, setEditingColumnId] = useState(null);
  const [editingColumnTitle, setEditingColumnTitle] = useState('');
  const [columnSettings, setColumnSettings] = useState({});
  
  const [columns, setColumns] = useState([
    { id: 'todo', title: 'To Do', color: 'bg-amber-500' },
    { id: 'in_progress', title: 'In Progress', color: 'bg-blue-500' },
    { id: 'done', title: 'Done', color: 'bg-emerald-500' }
  ]);

  const [viewMode, setViewMode] = useState('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePriorityFilter, setActivePriorityFilter] = useState('all');

  // Task Detail Modal State
  const [selectedTask, setSelectedTask] = useState(null); // Task object when open
  const [isGeneratingSubtasks, setIsGeneratingSubtasks] = useState(false);
  const [subtasks, setSubtasks] = useState({}); // { taskId: [{ id, title, completed }] }

  const scrollContainerRef = useRef(null);

  const scrollColumns = (direction) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: direction === 'left' ? -350 : 350, behavior: 'smooth' });
    }
  };

  // Sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;
    
    // Check if dropping between columns or reordering within column
    const activeTask = tasks.find(t => t.id === active.id);
    const overTask = tasks.find(t => t.id === over.id);

    if (activeTask && overTask && active.id !== over.id) {
      // If dropped into a different status column
      const overStatus = overTask.status || (overTask.completed ? 'done' : 'todo');
      if (activeTask.status !== overStatus) {
        editTask(activeTask.id, { 
          status: overStatus, 
          completed: overStatus === 'done' 
        });
      }

      const oldIndex = tasks.findIndex((t) => t.id === active.id);
      const newIndex = tasks.findIndex((t) => t.id === over.id);
      reorderTasks(oldIndex, newIndex);
    }
  };

  const handleAddTask = (e, status) => {
    e.preventDefault();
    const title = newTaskTitles[status];
    if (!title || !title.trim()) return;
    
    const settings = columnSettings[status] || { priority: 'Medium', tag: 'General' };
    
    addTask({
      title: title.trim(),
      priority: settings.priority,
      tag: settings.tag,
      status: status,
      completed: status === 'done',
      pageId: pageId,
      description: 'Click to add a detailed description, due date, or generate AI subtasks.'
    });
    setNewTaskTitles({ ...newTaskTitles, [status]: '' });
  };

  const handleAddColumn = () => {
    const id = `col-${Date.now()}`;
    const name = 'New Column';
    const color = COLUMN_COLORS[Math.floor(Math.random() * COLUMN_COLORS.length)].value;
    setColumns([...columns, { id, title: name, color }]);
    setTimeout(() => {
      setEditingColumnId(id);
      setEditingColumnTitle(name);
    }, 0);
  };

  const handleGenerateAISubtasks = (taskId) => {
    setIsGeneratingSubtasks(true);
    setTimeout(() => {
      setIsGeneratingSubtasks(false);
      const generated = [
        { id: Date.now() + 1, title: 'Review primary reference materials and syllabus.', completed: false },
        { id: Date.now() + 2, title: 'Draft initial outline and key milestone deliverables.', completed: false },
        { id: Date.now() + 3, title: 'Verify criteria against grading rubric or project requirements.', completed: false }
      ];
      setSubtasks(prev => ({ ...prev, [taskId]: generated }));
    }, 1500);
  };

  const toggleSubtask = (taskId, subtaskId) => {
    setSubtasks(prev => ({
      ...prev,
      [taskId]: prev[taskId].map(st => st.id === subtaskId ? { ...st, completed: !st.completed } : st)
    }));
  };

  const addManualSubtask = (taskId, title) => {
    if (!title.trim()) return;
    const newSt = { id: Date.now(), title: title.trim(), completed: false };
    setSubtasks(prev => ({
      ...prev,
      [taskId]: [...(prev[taskId] || []), newSt]
    }));
  };

  // Filter & Search Logic
  const filteredTasks = tasks.filter(t => {
    const matchesPage = t.pageId === pageId || (!t.pageId && pageId === '2');
    const matchesSearch = !searchQuery || t.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = activePriorityFilter === 'all' || 
      (activePriorityFilter === 'completed' && t.completed) ||
      (t.priority?.toLowerCase() === activePriorityFilter.toLowerCase());
    return matchesPage && matchesSearch && matchesPriority;
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-transparent font-sans text-slate-200 relative">
      
      {/* Top Database Toolbar & Search/Filter Controls */}
      <div className="flex flex-col gap-4 mb-6 pb-4 border-b border-white/10 bg-white/[0.01]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-sm font-bold">
            <button 
              onClick={() => setViewMode('board')}
              className={`flex items-center gap-2 pb-1.5 transition-all ${viewMode === 'board' ? 'text-emerald-400 border-b-2 border-emerald-500 scale-105' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" /> Kanban Board
            </button>
            <button 
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-2 pb-1.5 transition-all ${viewMode === 'table' ? 'text-emerald-400 border-b-2 border-emerald-500 scale-105' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Table View
            </button>
          </div>

          {/* Search Bar & Scroll Buttons */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..." 
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors shadow-inner"
              />
            </div>
            {viewMode === 'board' && (
              <div className="flex gap-1.5 bg-white/5 border border-white/10 rounded-xl p-1 shadow-inner">
                <button onClick={() => scrollColumns('left')} className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors hover:bg-white/10" title="Scroll Left">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => scrollColumns('right')} className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors hover:bg-white/10" title="Scroll Right">
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Priority Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pt-1 pb-1">
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1 shrink-0 mr-2">
            <Filter size={12} /> Filter:
          </span>
          {['all', 'urgent', 'high', 'medium', 'low', 'completed'].map((pFilter) => (
            <button
              key={pFilter}
              onClick={() => setActivePriorityFilter(pFilter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all whitespace-nowrap ${
                activePriorityFilter === pFilter
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-lg shadow-emerald-500/10'
                  : 'bg-white/[0.02] border border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {pFilter}
            </button>
          ))}
        </div>
      </div>

      {/* Main Database Content: Board vs Table */}
      {viewMode === 'board' ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div ref={scrollContainerRef} className="flex-1 flex gap-6 overflow-x-auto pb-4 scrollbar-hide scroll-smooth">
            {columns.map(col => {
              const colTasks = filteredTasks.filter(t => (t.status || (t.completed ? 'done' : 'todo')) === col.id);
              return (
                <div key={col.id} className="w-80 flex-shrink-0 flex flex-col bg-black/30 rounded-2xl border border-white/10 p-5 shadow-2xl relative overflow-hidden backdrop-blur-xl">
                  
                  {/* Column Header */}
                  <div className="flex justify-between items-center mb-5 pb-3 border-b border-white/5">
                    <h3 className="font-bold text-white flex items-center gap-2.5 flex-1 min-w-0">
                      <span className={`w-3 h-3 rounded-full flex-shrink-0 shadow-lg ${col.color}`} />
                      {editingColumnId === col.id ? (
                        <input
                          type="text"
                          autoFocus
                          value={editingColumnTitle}
                          onChange={(e) => setEditingColumnTitle(e.target.value)}
                          onBlur={() => {
                            setColumns(columns.map(c => c.id === col.id ? { ...c, title: editingColumnTitle.trim() || 'Untitled' } : c));
                            setEditingColumnId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              setColumns(columns.map(c => c.id === col.id ? { ...c, title: editingColumnTitle.trim() || 'Untitled' } : c));
                              setEditingColumnId(null);
                            } else if (e.key === 'Escape') {
                              setEditingColumnId(null);
                            }
                          }}
                          className="bg-black/60 border border-white/20 text-white px-2 py-1 rounded-lg text-xs font-bold focus:outline-none focus:border-emerald-500 w-full shadow-inner"
                        />
                      ) : (
                        <span 
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            setEditingColumnId(col.id);
                            setEditingColumnTitle(col.title);
                          }}
                          className="truncate cursor-text hover:text-emerald-400 transition-colors text-sm font-extrabold tracking-wide"
                          title="Double click to edit title"
                        >
                          {col.title}
                        </span>
                      )}
                      <span className="text-xs bg-white/10 px-2.5 py-0.5 rounded-full ml-auto font-bold text-slate-300 shadow-inner">{colTasks.length}</span>
                    </h3>
                    
                    {/* Column Options Menu */}
                    <div className="relative ml-2 shrink-0">
                      <button 
                        onClick={() => setOpenMenuId(openMenuId === col.id ? null : col.id)} 
                        className="text-slate-500 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
                      >
                        <MoreHorizontal size={18} />
                      </button>
                      
                      {openMenuId === col.id && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-[#0f1117] border border-white/10 rounded-2xl shadow-2xl z-50 p-2 overflow-hidden ring-1 ring-white/5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase px-3 py-1 block">Accent Color</span>
                          <div className="grid grid-cols-3 gap-1.5 p-2 border-b border-white/5 mb-1">
                            {COLUMN_COLORS.map(cObj => (
                              <button
                                key={cObj.value}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setColumns(columns.map(c => c.id === col.id ? { ...c, color: cObj.value } : c));
                                  setOpenMenuId(null);
                                }}
                                className={`h-6 rounded-lg ${cObj.value} hover:scale-105 transition-transform flex items-center justify-center shadow`}
                                title={cObj.label}
                              >
                                {col.color === cObj.value && <Check size={12} className="text-white" />}
                              </button>
                            ))}
                          </div>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setColumns(columns.filter(c => c.id !== col.id));
                              setOpenMenuId(null);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                          >
                            <Trash2 size={14} /> Delete Column
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Cards Container */}
                  <SortableContext items={colTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                    <div className="flex-1 overflow-y-auto space-y-3.5 scrollbar-hide pr-2 mb-4 min-h-[100px]">
                      <AnimatePresence>
                        {colTasks.map(task => (
                          <KanbanCard 
                            key={task.id} 
                            task={task} 
                            toggleTaskCompletion={toggleTaskCompletion} 
                            onSelectTask={() => setSelectedTask(task)}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  </SortableContext>

                  {/* Add Task Quick Form */}
                  <form onSubmit={(e) => handleAddTask(e, col.id)} className="mt-auto flex flex-col gap-2.5 pt-3 border-t border-white/5 relative z-10 shrink-0">
                    <div className="flex items-center gap-2 px-1">
                      <CustomSelect 
                        value={columnSettings[col.id]?.priority || 'Medium'}
                        onChange={(val) => setColumnSettings({...columnSettings, [col.id]: {...(columnSettings[col.id] || {}), priority: val}})}
                        options={priorityOptions}
                        icon={Flag}
                      />
                      <CustomSelect 
                        value={columnSettings[col.id]?.tag || 'General'}
                        onChange={(val) => setColumnSettings({...columnSettings, [col.id]: {...(columnSettings[col.id] || {}), tag: val}})}
                        options={tagOptions}
                        icon={Tag}
                      />
                    </div>
                    <input 
                      type="text" 
                      value={newTaskTitles[col.id] || ''}
                      onChange={(e) => setNewTaskTitles({...newTaskTitles, [col.id]: e.target.value})}
                      placeholder="+ Add new task..." 
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors shadow-inner"
                    />
                  </form>
                </div>
              );
            })}

            {/* Add Column Button Card */}
            <button 
              onClick={handleAddColumn}
              className="w-80 flex-shrink-0 flex items-center justify-center gap-2 bg-white/[0.01] hover:bg-white/[0.03] transition-all rounded-2xl border-2 border-dashed border-white/10 hover:border-emerald-500/40 text-slate-500 hover:text-white font-bold h-14 shadow-lg group"
            >
              <Plus size={18} className="group-hover:scale-110 transition-transform text-emerald-400" /> Add New Column
            </button>
          </div>
        </DndContext>
      ) : (
        /* Table View Layout */
        <div className="flex-1 overflow-y-auto scrollbar-hide bg-white/[0.02] rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400 uppercase tracking-wider bg-black/60">
                <th className="font-bold p-4 w-12 text-center"></th>
                <th className="font-bold p-4">Task Name</th>
                <th className="font-bold p-4 w-36">Priority</th>
                <th className="font-bold p-4 w-36">Tag</th>
                <th className="font-bold p-4 w-36">Status</th>
                <th className="font-bold p-4 w-16 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTasks.map(task => (
                <tr 
                  key={task.id} 
                  onClick={() => setSelectedTask(task)}
                  className="hover:bg-white/[0.04] transition-colors group cursor-pointer"
                >
                  <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                    <button 
                      onClick={() => toggleTaskCompletion(task.id)}
                      className="text-slate-500 hover:text-emerald-500 transition-colors pt-1"
                    >
                      {task.completed ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Circle size={18} />}
                    </button>
                  </td>
                  <td className={`p-4 text-sm font-bold ${task.completed ? 'text-slate-500 line-through font-normal' : 'text-white group-hover:text-emerald-400 transition-colors'}`}>
                    {task.title}
                  </td>
                  <td className="p-4">
                    <span className={`text-[11px] px-2.5 py-1 rounded-lg font-bold flex items-center w-max gap-1.5 shadow-inner ${
                      task.priority === 'High' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                      task.priority === 'Medium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      <Flag size={12} /> {task.priority || 'Medium'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 text-slate-300 border border-white/10 font-bold flex items-center w-max gap-1.5 shadow-inner">
                      <Tag size={12} className="text-slate-400" /> {task.tag || 'General'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-xs font-bold text-slate-300 capitalize bg-white/5 px-3 py-1 rounded-lg border border-white/5 shadow-inner">
                      {task.status?.replace('_', ' ') || (task.completed ? 'done' : 'todo')}
                    </span>
                  </td>
                  <td className="p-4 text-center" onClick={(e) => e.stopPropagation()}>
                    <button 
                      onClick={() => deleteTask(task.id)} 
                      className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete Task"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <form onSubmit={(e) => {
            e.preventDefault();
            if(!newTaskTitles['table']?.trim()) return;
            addTask({
              title: newTaskTitles['table'].trim(),
              priority: 'Medium',
              tag: 'General',
              status: 'todo',
              completed: false,
              pageId: pageId,
              description: 'Click to add a detailed description, due date, or generate AI subtasks.'
            });
            setNewTaskTitles({...newTaskTitles, table: ''});
          }} className="p-4 bg-black/60 border-t border-white/10 sticky bottom-0 flex gap-4 backdrop-blur-md">
            <input 
              type="text" 
              value={newTaskTitles['table'] || ''}
              onChange={(e) => setNewTaskTitles({...newTaskTitles, table: e.target.value})}
              placeholder="+ Type task title and press Enter to append to table..."
              className="w-full bg-transparent text-xs font-bold text-white placeholder-slate-500 focus:outline-none"
            />
          </form>
        </div>
      )}

      {/* --- PORTALED TASK DETAIL & AI SUBTASK MODAL --- */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {selectedTask && (
            <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-8 max-w-2xl w-full max-h-[85vh] shadow-2xl flex flex-col gap-6 relative overflow-hidden"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <button 
                      onClick={() => toggleTaskCompletion(selectedTask.id)}
                      className="text-slate-400 hover:text-emerald-500 transition-colors shrink-0"
                    >
                      {selectedTask.completed ? <CheckCircle2 size={24} className="text-emerald-500" /> : <Circle size={24} />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <input 
                        type="text"
                        value={selectedTask.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSelectedTask(prev => ({ ...prev, title: val }));
                          editTask(selectedTask.id, { title: val });
                        }}
                        className="w-full bg-transparent border-none text-lg font-bold text-white focus:outline-none focus:ring-0 p-0 truncate"
                      />
                      <span className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                        <span>Created in Workspace</span> • <span>Status: {selectedTask.status?.replace('_', ' ') || 'todo'}</span>
                      </span>
                    </div>
                  </div>
                  <button onClick={() => setSelectedTask(null)} className="p-2 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors shrink-0">
                    <X size={18} />
                  </button>
                </div>

                {/* Body Content */}
                <div className="flex-1 overflow-y-auto pr-2 space-y-6 scrollbar-hide">
                  
                  {/* Attributes Bar */}
                  <div className="flex flex-wrap items-center gap-4 p-4 bg-white/[0.02] border border-white/5 rounded-2xl shadow-inner">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400 flex items-center gap-1"><Flag size={14} /> Priority:</span>
                      <select 
                        value={selectedTask.priority || 'Medium'}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSelectedTask(prev => ({ ...prev, priority: val }));
                          editTask(selectedTask.id, { priority: val });
                        }}
                        className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Urgent">Urgent</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400 flex items-center gap-1"><Tag size={14} /> Tag:</span>
                      <select 
                        value={selectedTask.tag || 'General'}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSelectedTask(prev => ({ ...prev, tag: val }));
                          editTask(selectedTask.id, { tag: val });
                        }}
                        className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="General">General</option>
                        <option value="Important">Important</option>
                        <option value="Study">Study</option>
                        <option value="Assignment">Assignment</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400 flex items-center gap-1"><Calendar size={14} /> Due Date:</span>
                      <input 
                        type="date"
                        defaultValue={new Date().toISOString().split('T')[0]}
                        className="bg-black/40 border border-white/10 rounded-xl px-3 py-1 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Description Box */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <AlignLeft size={14} /> Task Description
                    </label>
                    <textarea 
                      value={selectedTask.description || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedTask(prev => ({ ...prev, description: val }));
                        editTask(selectedTask.id, { description: val });
                      }}
                      placeholder="Add a detailed description, links, or notes here..."
                      className="w-full bg-white/[0.02] border border-white/10 rounded-2xl p-4 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 min-h-[100px] shadow-inner leading-relaxed"
                    />
                  </div>

                  {/* Subtasks & AI Generator */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Check size={14} /> Subtasks & Checklists
                      </label>
                      <button 
                        onClick={() => handleGenerateAISubtasks(selectedTask.id)}
                        disabled={isGeneratingSubtasks}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 rounded-xl text-xs font-bold shadow transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                      >
                        <Sparkles size={12} className={isGeneratingSubtasks ? "animate-spin" : ""} />
                        {isGeneratingSubtasks ? 'AI Synthesizing...' : 'Generate AI Subtasks'}
                      </button>
                    </div>

                    <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1 scrollbar-hide">
                      {(subtasks[selectedTask.id] || []).map(st => (
                        <div key={st.id} className="flex items-center gap-3 p-3 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.04] transition-colors">
                          <button onClick={() => toggleSubtask(selectedTask.id, st.id)} className="text-slate-500 hover:text-emerald-500 transition-colors shrink-0">
                            {st.completed ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Circle size={16} />}
                          </button>
                          <span className={`text-xs font-bold ${st.completed ? 'line-through text-slate-500 font-normal' : 'text-white'}`}>{st.title}</span>
                        </div>
                      ))}
                      {(subtasks[selectedTask.id] || []).length === 0 && (
                        <p className="text-xs text-slate-500 italic py-2">No subtasks created yet. Click "Generate AI Subtasks" or add one below.</p>
                      )}
                    </div>

                    {/* Add Manual Subtask Input */}
                    <input 
                      type="text" 
                      placeholder="+ Type subtask title and press Enter..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          addManualSubtask(selectedTask.id, e.target.value);
                          e.target.value = '';
                        }
                      }}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors shadow-inner"
                    />
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-white/10 shrink-0">
                  <button 
                    onClick={() => {
                      deleteTask(selectedTask.id);
                      setSelectedTask(null);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-bold rounded-xl transition-all text-xs"
                  >
                    <Trash2 size={14} /> Delete Task
                  </button>
                  <button 
                    onClick={() => setSelectedTask(null)}
                    className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold rounded-xl shadow-lg transition-all text-xs"
                  >
                    Done Editing
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

    </div>
  );
}

// Kanban Card Component
function KanbanCard({ task, toggleTaskCompletion, onSelectTask }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners}
      onClick={onSelectTask}
      className={`bg-[#0f1117]/90 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl group cursor-grab active:cursor-grabbing hover:border-emerald-500/50 hover:bg-white/[0.04] transition-all ${task.completed ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start gap-3">
        <button 
          onPointerDown={(e) => { e.stopPropagation(); toggleTaskCompletion(task.id); }}
          className="mt-0.5 flex-shrink-0 text-slate-500 hover:text-emerald-500 transition-colors"
        >
          {task.completed ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Circle size={18} />}
        </button>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-bold text-white leading-snug truncate group-hover:text-emerald-400 transition-colors ${task.completed ? 'line-through text-slate-500 font-normal' : ''}`}>
            {task.title}
          </p>
          <div className="flex gap-2 mt-3 items-center">
            {task.tag && (
              <span className="text-[10px] px-2.5 py-0.5 rounded-lg bg-sky-500/10 text-sky-400 font-bold border border-sky-500/20 shadow-inner truncate max-w-[100px]">
                {task.tag}
              </span>
            )}
            {task.priority && (
              <span className={`text-[10px] px-2.5 py-0.5 rounded-lg font-bold shadow-inner ${
                task.priority === 'High' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                task.priority === 'Medium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}>
                {task.priority}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
