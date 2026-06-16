import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronRight, ChevronLeft, Plus, X, Trash2 } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';
import { motion, AnimatePresence } from 'framer-motion';

const PREDEFINED_EMOJIS = ['📌', '📚', '📝', '⏰', '🎯', '🎉', '💻', '🗣️', '☕', '💡', '🏆', '🔥'];

const TYPE_TO_EMOJI_FALLBACK = {
  exam: '📝',
  deadline: '⏰',
  meeting: '🗣️',
  reminder: '📌'
};

export default function CalendarSnapshot() {
  const { calendarEvents, addCalendarEvent, removeCalendarEvent } = useStudyStore();
  const { assignments } = useGrowthHubStore();
  
  // Modals & Interactivity
  const [isFullCalendarOpen, setIsFullCalendarOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [viewMonthOffset, setViewMonthOffset] = useState(0);
  const [isYearPickerOpen, setIsYearPickerOpen] = useState(false);
  
  // Event Form
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventEmoji, setNewEventEmoji] = useState('📌');

  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const formatDateString = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  const todayStr = formatDateString(today);

  // --- MINI CALENDAR LOGIC (14 days from Sunday) ---
  const todayDayOfWeek = today.getDay();
  const miniStartDate = new Date(currentYear, currentMonth, today.getDate() - todayDayOfWeek);
  const miniDisplayDates = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(miniStartDate);
    d.setDate(miniStartDate.getDate() + i);
    return d;
  });

  // --- FULL CALENDAR LOGIC ---
  const displayDate = new Date(currentYear, currentMonth + viewMonthOffset, 1);
  const displayYear = displayDate.getFullYear();
  const displayMonthIndex = displayDate.getMonth();
  const displayMonthName = displayDate.toLocaleString('default', { month: 'long' });

  const firstDayOfMonth = new Date(displayYear, displayMonthIndex, 1).getDay();
  const daysInMonth = new Date(displayYear, displayMonthIndex + 1, 0).getDate();
  const daysInPrevMonth = new Date(displayYear, displayMonthIndex, 0).getDate();

  const fullCalendarDays = Array.from({ length: 42 }).map((_, i) => {
    if (i < firstDayOfMonth) {
      return { date: new Date(displayYear, displayMonthIndex - 1, daysInPrevMonth - firstDayOfMonth + i + 1), isCurrentMonth: false };
    } else if (i < firstDayOfMonth + daysInMonth) {
      return { date: new Date(displayYear, displayMonthIndex, i - firstDayOfMonth + 1), isCurrentMonth: true };
    } else {
      return { date: new Date(displayYear, displayMonthIndex + 1, i - firstDayOfMonth - daysInMonth + 1), isCurrentMonth: false };
    }
  });

  // --- HANDLERS ---
  const handleDayClick = (date) => {
    setSelectedDate(date);
    setIsEventModalOpen(true);
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!newEventTitle.trim() || !selectedDate) return;
    
    addCalendarEvent({
      date: formatDateString(selectedDate),
      title: newEventTitle,
      emoji: newEventEmoji
    });
    
    setNewEventTitle('');
    setIsEventModalOpen(false);
  };

  const getEventEmoji = (event) => {
    if (event.emoji) return event.emoji;
    return TYPE_TO_EMOJI_FALLBACK[event.type] || '📌';
  };

  const mappedAssignments = (assignments || []).filter(a => a.status !== 'completed' && a.status !== 'graded').map(a => {
    return {
      id: 'gh-' + a.id,
      date: a.deadline.split('T')[0],
      title: a.title,
      emoji: '⏰',
      type: 'deadline',
      isGrowthHub: true
    };
  });

  const allEvents = [...calendarEvents, ...mappedAssignments];

  // Sort upcoming events
  const upcomingEvents = [...allEvents]
    .filter(e => e.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3); // show up to 3 upcoming events in mini view

  const getDaysUntil = (dateStr) => {
    const eventDate = new Date(dateStr + 'T00:00:00'); // local time
    const todayLocal = new Date(todayStr + 'T00:00:00');
    const diffTime = eventDate - todayLocal;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    return `In ${diffDays} days`;
  };

  return (
    <>
      {/* --- WIDGET SNAPSHOT --- */}
      <div className="w-full glass-premium noise-overlay glow-border-emerald rounded-3xl p-4 md:p-5 flex flex-col relative group/calendar overflow-hidden">
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[40px] rounded-full pointer-events-none opacity-50 group-hover/calendar:opacity-100 transition-opacity duration-700" />
        
        <div className="flex items-center justify-between mb-6 relative z-10">
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <Calendar size={16} className="text-purple-400" /> Calendar
          </h3>
          <button 
            onClick={() => setIsFullCalendarOpen(true)}
            className="text-[10px] uppercase tracking-widest font-bold text-white/40 hover:text-white transition-colors flex items-center gap-1 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full"
          >
            Full View <ChevronRight size={12} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {days.map(d => (
            <div key={d} className="text-center text-[10px] font-bold text-white/30 uppercase tracking-wider">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1" style={{ gridTemplateRows: 'repeat(2, 40px)' }}>
          {miniDisplayDates.map((date, i) => {
            const dateStr = formatDateString(date);
            const isToday = dateStr === todayStr;
            const dayEvents = allEvents.filter(e => e.date === dateStr);
            
            return (
              <div 
                key={i} 
                onClick={() => handleDayClick(date)}
                className={`relative flex flex-col items-center justify-center rounded-xl text-xs font-medium transition-all cursor-pointer border z-10 hover:scale-110
                  ${isToday ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'border-transparent text-white/60 hover:bg-white/10 hover:border-white/10'}
                `}
              >
                <span className="relative z-10">{date.getDate()}</span>
                {isToday && <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/0 via-emerald-400/10 to-emerald-500/0 animate-pulse rounded-xl" />}
                
                {dayEvents.length > 0 && (
                  <div className="absolute bottom-0 translate-y-1/4 text-[8px] flex gap-0.5 z-20 bg-black/60 px-1 rounded-full border border-white/10 shadow-lg">
                    {dayEvents.slice(0, 2).map((event, idx) => (
                      <span key={idx}>{getEventEmoji(event)}</span>
                    ))}
                    {dayEvents.length > 2 && <span className="text-white/50">+</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-white/5 space-y-2">
          {upcomingEvents.length === 0 ? (
            <p className="text-xs text-white/30 text-center italic">No upcoming events.</p>
          ) : (
            upcomingEvents.map(event => (
              <div key={event.id} className="flex items-center justify-between text-xs group">
                <span className="text-white/80 flex items-center gap-2 truncate">
                  <span>{getEventEmoji(event)}</span>
                  <span className="truncate max-w-[120px] font-medium">{event.title}</span>
                </span>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-white font-bold">{getDaysUntil(event.date)}</span>
                  <button 
                    onClick={(e) => { e.stopPropagation(); removeCalendarEvent(event.id); }}
                    className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-opacity p-0.5"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* --- FULL CALENDAR MODAL --- */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isFullCalendarOpen && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-5xl h-[85vh] bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
              >
                {/* Full Calendar Header */}
                <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
                  <div className="flex items-center gap-6">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                      <Calendar className="text-emerald-400" /> {displayMonthName} 
                      
                      <div className="relative flex items-center ml-1">
                        <button 
                          onClick={() => setIsYearPickerOpen(!isYearPickerOpen)}
                          className="px-3 py-1 bg-black/40 hover:bg-black/60 border border-white/10 rounded-xl text-emerald-400 font-bold transition-all shadow-[0_0_10px_rgba(16,185,129,0.1)] hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center gap-1.5"
                        >
                          {displayYear} <ChevronRight size={14} className={`transition-transform duration-300 ${isYearPickerOpen ? 'rotate-90 text-white' : ''}`} />
                        </button>
                        
                        <AnimatePresence>
                          {isYearPickerOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: 10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 10, scale: 0.95 }}
                              className="absolute top-full left-0 mt-3 w-56 bg-slate-900/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-3 shadow-[0_20px_40px_rgba(0,0,0,0.7)] z-50 ring-1 ring-white/5"
                            >
                              <div className="text-[10px] uppercase tracking-widest font-bold text-white/30 mb-3 text-center">Time Warp</div>
                              <div className="grid grid-cols-3 gap-2">
                                {Array.from({ length: 15 }).map((_, i) => {
                                  const y = currentYear - 5 + i;
                                  const isSelected = y === displayYear;
                                  return (
                                    <button
                                      key={y}
                                      onClick={() => {
                                        const targetOffset = ((y - currentYear) * 12) + (displayMonthIndex - currentMonth);
                                        setViewMonthOffset(targetOffset);
                                        setIsYearPickerOpen(false);
                                      }}
                                      className={`py-2 rounded-lg text-xs font-bold transition-all relative overflow-hidden group ${
                                        isSelected 
                                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]' 
                                          : 'bg-white/5 text-white/50 border border-white/5 hover:bg-white/10 hover:text-white hover:border-white/20'
                                      }`}
                                    >
                                      <span className="relative z-10">{y}</span>
                                      {isSelected && (
                                        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/0 via-emerald-500/10 to-emerald-500/0 animate-pulse" />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </h2>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setViewMonthOffset(prev => prev - 1)}
                        className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-white/70 hover:text-white transition-colors"
                        title="Previous Month"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button 
                        onClick={() => setViewMonthOffset(0)}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-white/70 hover:text-white transition-colors uppercase tracking-wider"
                      >
                        Today
                      </button>
                      <button 
                        onClick={() => setViewMonthOffset(prev => prev + 1)}
                        className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-white/70 hover:text-white transition-colors"
                        title="Next Month"
                      >
                        <ChevronRight size={20} />
                      </button>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsFullCalendarOpen(false)}
                    className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Full Calendar Grid */}
                <div className="flex-1 flex flex-col p-4 overflow-hidden">
                  <div className="grid grid-cols-7 mb-2">
                    {days.map(d => (
                      <div key={d} className="text-center text-xs font-bold text-white/30 uppercase tracking-widest pb-2">
                        {d}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 flex-1 gap-2 overflow-y-auto thin-scroll">
                    {fullCalendarDays.map((cell, i) => {
                      const dateStr = formatDateString(cell.date);
                      const isToday = dateStr === todayStr;
                      const dayEvents = allEvents.filter(e => e.date === dateStr);
                      
                      return (
                        <div 
                          key={i} 
                          onClick={() => handleDayClick(cell.date)}
                          className={`p-2 flex flex-col rounded-2xl border transition-all cursor-pointer overflow-hidden min-h-[80px]
                            ${cell.isCurrentMonth ? 'bg-slate-800/40 hover:bg-slate-800/80 border-white/5 hover:border-white/20' : 'bg-transparent border-transparent opacity-40 hover:opacity-100'}
                            ${isToday ? 'ring-2 ring-emerald-500 bg-emerald-500/10' : ''}
                          `}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-emerald-500 text-white' : 'text-white/70'}`}>
                              {cell.date.getDate()}
                            </span>
                          </div>
                          <div className="flex-1 flex flex-col gap-1 overflow-y-auto thin-scroll">
                            {dayEvents.map(event => (
                              <div 
                                key={event.id} 
                                className="px-2 py-1 bg-black/40 border border-white/5 rounded-lg text-xs font-medium text-white/90 truncate flex items-center gap-1.5 hover:bg-white/10 transition-colors"
                                onClick={(e) => { e.stopPropagation(); /* Could open event edit */ }}
                              >
                                <span>{getEventEmoji(event)}</span>
                                <span className="truncate">{event.title}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* --- ADD EVENT MODAL --- */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isEventModalOpen && (
            <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
              >
                <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/5">
                  <div>
                    <h2 className="text-sm font-bold text-white">Add Event</h2>
                    <p className="text-xs text-white/50 mt-0.5">
                      {selectedDate && selectedDate.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  <button 
                    onClick={() => setIsEventModalOpen(false)}
                    className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>

                <form onSubmit={handleAddEvent} className="p-5 flex flex-col gap-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-bold text-white/40 mb-1.5 block">Event Title</label>
                    <input
                      type="text"
                      value={newEventTitle}
                      onChange={(e) => setNewEventTitle(e.target.value)}
                      placeholder="E.g., Final Exam, Team Sync..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-bold text-white/40 mb-1.5 block">Select Emoji</label>
                    <div className="flex flex-wrap gap-2">
                      {PREDEFINED_EMOJIS.map(emoji => (
                        <div 
                          key={emoji}
                          onClick={() => setNewEventEmoji(emoji)}
                          className={`w-10 h-10 flex items-center justify-center text-lg rounded-xl cursor-pointer transition-colors ${
                            newEventEmoji === emoji ? 'bg-purple-500 border border-purple-400' : 'bg-black/40 border border-white/5 hover:bg-white/10'
                          }`}
                        >
                          {emoji}
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={!newEventTitle.trim()}
                    className="mt-4 w-full py-2.5 bg-purple-500 hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-xs font-bold text-white transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus size={16} /> Save Event
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}
    </>
  );
}
