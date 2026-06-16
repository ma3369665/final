import React from 'react';
import { 
  LayoutDashboard, BookText, CheckSquare, CalendarDays, 
  BrainCircuit, PenTool, FileText, LineChart, Sparkles 
} from 'lucide-react';
import { useStudyStore } from '../../../store/useStudyStore';

export default function StudySidebar() {
  const { environment, maximizedView, setMaximizedView } = useStudyStore();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'notes', label: 'Notes & Docs', icon: BookText },
    { id: 'tasks', label: 'Tasks & Projects', icon: CheckSquare },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'flashcards', label: 'Flashcards', icon: BrainCircuit },
    { id: 'whiteboard', label: 'Whiteboard', icon: PenTool },
    { id: 'pdfs', label: 'PDF Library', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: LineChart },
  ];

  return (
    <aside className={`w-64 h-full flex flex-col border-r z-40 shrink-0 transition-colors ${
      environment.isDarkMode ? 'bg-slate-950/80 border-white/10 text-white' : 'bg-slate-50/80 border-slate-200 text-slate-900'
    } backdrop-blur-xl`}>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8 group cursor-default">
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full group-hover:bg-emerald-500/40 transition-all duration-500"></div>
            <img src="/logo.png" alt="Growgress Logo" className="w-10 h-10 object-contain relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 drop-shadow-md" />
          </div>
          <span className="bg-gradient-to-r from-emerald-400 to-cyan-300 bg-clip-text text-transparent font-black text-xl tracking-tight drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.5)] transition-all duration-500">Growgress</span>
        </div>

        <nav className="flex flex-col gap-1.5">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = maximizedView === item.id || (!maximizedView && item.id === 'notes'); // Default to notes
            
            return (
              <button
                key={item.id}
                onClick={() => setMaximizedView(item.id)}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  isActive 
                    ? 'bg-emerald-500/10 text-emerald-400' 
                    : 'text-current opacity-60 hover:opacity-100 hover:bg-current hover:bg-opacity-5'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-emerald-400' : ''} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6">
        <button
          onClick={() => setMaximizedView('ai')}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-purple-400 hover:from-purple-500/30 hover:to-blue-500/30 border border-purple-500/20 transition-all shadow-[0_0_15px_rgba(168,85,247,0.1)]"
        >
          <Sparkles size={18} />
          AI Hub
        </button>
      </div>
    </aside>
  );
}
