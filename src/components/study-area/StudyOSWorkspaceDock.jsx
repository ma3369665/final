import React from 'react';
import { Briefcase, GraduationCap, User, Users, Beaker, Plus } from 'lucide-react';

export default function StudyOSWorkspaceDock({ activeWorkspace, setActiveWorkspace }) {
  const workspaces = [
    { id: 'university', icon: GraduationCap, color: 'bg-emerald-500', label: 'University' },
    { id: 'work', icon: Briefcase, color: 'bg-blue-500', label: 'Work' },
    { id: 'personal', icon: User, color: 'bg-fuchsia-500', label: 'Personal' },
    { id: 'research', icon: Beaker, color: 'bg-cyan-500', label: 'Research' },
    { id: 'team', icon: Users, color: 'bg-indigo-500', label: 'Team Space' },
  ];

  return (
    <div className="w-[72px] h-full bg-[#050505] flex flex-col items-center py-6 gap-4 shrink-0 z-20">
      
      {/* Home / Logo */}
      <div className="w-12 h-12 rounded-[1rem] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center cursor-pointer shadow-lg shadow-indigo-500/20 hover:scale-105 transition-transform">
        <span className="text-white font-black text-xl leading-none mt-0.5 tracking-tighter">OS</span>
      </div>

      <div className="w-8 h-px bg-white/10 rounded-full my-2" />

      {/* Workspaces */}
      <div className="flex-1 w-full flex flex-col items-center gap-3 overflow-y-auto scrollbar-hide">
        {workspaces.map((ws) => {
          const isActive = activeWorkspace === ws.id;
          return (
            <div key={ws.id} className="relative group w-full flex justify-center">
              {/* Active Indicator */}
              <div 
                className={`absolute left-0 top-1/2 -translate-y-1/2 w-1.5 bg-white rounded-r-full transition-all duration-300 ${
                  isActive ? 'h-8' : 'h-0 group-hover:h-4 opacity-50'
                }`}
              />
              
              <button 
                onClick={() => setActiveWorkspace(ws.id)}
                className={`w-12 h-12 flex items-center justify-center transition-all duration-300 ${
                  isActive 
                    ? `${ws.color} text-white rounded-[1rem] shadow-lg` 
                    : 'bg-white/5 text-slate-400 rounded-[1.5rem] hover:rounded-[1rem] hover:bg-white/10 hover:text-white'
                }`}
                title={ws.label}
              >
                <ws.icon size={22} />
              </button>
            </div>
          );
        })}

        <div className="w-12 h-12 mt-2 rounded-[1.5rem] bg-white/5 border border-dashed border-white/20 flex items-center justify-center text-slate-500 cursor-pointer hover:bg-white/10 hover:text-white hover:rounded-[1rem] transition-all">
          <Plus size={20} />
        </div>
      </div>

    </div>
  );
}
