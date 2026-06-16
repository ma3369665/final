import React from 'react';
import { Plus, Play, PenTool, Sparkles, Target, Users, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStudyStore } from '../../store/useStudyStore';
import { useGamificationStore } from '../../store/useGamificationStore';

export default function QuickActionsBar() {
  const navigate = useNavigate();
  const { startFocusTimer, setTaskModalOpen, setCommandPaletteOpen, setGlobalAIOpen } = useStudyStore();
  const { setGoalModalOpen } = useGamificationStore();

  const actions = [
    { label: 'Add Task', icon: Plus, color: 'text-emerald-400', bg: 'bg-emerald-400/20 hover:bg-emerald-400/30', onClick: () => setTaskModalOpen(true) },
    { label: 'Start Focus', icon: Play, color: 'text-amber-400', bg: 'bg-amber-400/20 hover:bg-amber-400/30', onClick: () => { startFocusTimer(); navigate('/study'); } },
    { label: 'Open Notes', icon: PenTool, color: 'text-blue-400', bg: 'bg-blue-400/20 hover:bg-blue-400/30', onClick: () => navigate('/study') },
    { label: 'Ask AI', icon: Sparkles, color: 'text-cyan-400', bg: 'bg-cyan-400/20 hover:bg-cyan-400/30', onClick: () => setGlobalAIOpen(true) },
    { label: 'Create Goal', icon: Target, color: 'text-purple-400', bg: 'bg-purple-400/20 hover:bg-purple-400/30', onClick: () => setGoalModalOpen(true) },
    { label: 'Join Room', icon: Users, color: 'text-orange-400', bg: 'bg-orange-400/20 hover:bg-orange-400/30', onClick: () => navigate('/community') },
  ];

  return (
    <div className="flex items-center gap-2">
      <button 
        onClick={() => setCommandPaletteOpen(true)}
        className="h-10 w-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors mr-2"
        title="Cmd+K to Search"
      >
        <Search size={16} />
      </button>

      {actions.map((action, i) => {
        const Icon = action.icon;
        return (
          <button
            key={i}
            onClick={action.onClick}
            className={`flex items-center gap-2 h-10 px-4 rounded-full border border-transparent transition-all group ${action.bg}`}
          >
            <Icon size={14} className={`${action.color} group-hover:scale-110 transition-transform`} />
            <span className="text-xs font-bold text-white/80 group-hover:text-white tracking-wide">{action.label}</span>
          </button>
        );
      })}
    </div>
  );
}
