import React from 'react';
import { motion } from 'framer-motion';
import { Home, Users, MessageSquare, Gamepad2, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useCommunityStore from '../../store/useCommunityStore';

const TABS = [
  { id: 'The Feed', label: 'The Feed', icon: Home, desc: 'Global community posts' },
  { id: 'Co-Working', label: 'Co-Working', icon: Users, desc: 'Study rooms & focus' },
  { id: 'Network', label: 'Network', icon: MessageSquare, desc: 'Friends & chat' },
  { id: 'The Arcade', label: 'The Arcade', icon: Gamepad2, desc: 'Games & challenges' },
];

export default function CommunitySidebar() {
  const { currentView, setCurrentView, setViewedUserId } = useCommunityStore();
  const navigate = useNavigate();

  return (
    <div className="w-20 lg:w-72 h-full flex flex-col gap-4 shrink-0 transition-all duration-300">
      <div className="bg-[#0a0c10]/70 backdrop-blur-3xl border border-white/10 rounded-[32px] p-3 lg:p-5 flex flex-col gap-2 shadow-[0_0_40px_rgba(0,0,0,0.3)] ring-1 ring-white/5">
        <h2 className="hidden lg:block text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-2 px-2">Navigation</h2>
        
        <button
          onClick={() => { setViewedUserId(null); setCurrentView('Profile'); }}
          className={`flex items-center gap-4 w-full text-left p-3 lg:p-4 rounded-2xl transition-all relative group mb-2 ${currentView === 'Profile' ? 'text-white' : 'text-white/40 hover:text-white/80'}`}
        >
          {currentView === 'Profile' && (
            <motion.div layoutId="activeTabCommunity" className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-cyan-500/5 border border-emerald-500/30 rounded-2xl shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]" />
          )}
          <div className={`relative z-10 p-2 rounded-xl transition-colors ${currentView === 'Profile' ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-white/5 group-hover:bg-white/10'}`}>
            <User size={18} className={currentView === 'Profile' ? "fill-current" : ""} />
          </div>
          <div className="hidden lg:flex flex-col relative z-10">
            <span className={`text-sm font-bold tracking-wide`}>My Profile</span>
            <span className="text-[10px] font-medium opacity-60">View & Edit Profile</span>
          </div>
        </button>

        {TABS.map(tab => {
          const isActive = currentView === tab.id;
          const Icon = tab.icon;
          
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentView(tab.id)}
              className={`flex items-center gap-4 w-full text-left p-3 lg:p-4 rounded-2xl transition-all relative group ${isActive ? 'text-white' : 'text-white/40 hover:text-white/80'}`}
            >
              {isActive && (
                <motion.div 
                  layoutId="activeTabCommunity"
                  className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-cyan-500/5 border border-emerald-500/30 rounded-2xl shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]"
                />
              )}
              
              <div className={`relative z-10 p-2 rounded-xl transition-colors ${isActive ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-white/5 group-hover:bg-white/10'}`}>
                <Icon size={18} className={isActive ? "fill-current" : ""} />
              </div>
              
              <div className="hidden lg:flex flex-col relative z-10">
                <span className={`text-sm font-bold tracking-wide`}>
                  {tab.label}
                </span>
                <span className="text-[10px] font-medium opacity-60">
                  {tab.desc}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Mini Stats or Online Users Widget */}
      <div className="hidden lg:flex bg-[#0a0c10]/70 backdrop-blur-3xl border border-white/10 rounded-[32px] p-6 flex-1 flex-col shadow-[0_0_40px_rgba(0,0,0,0.3)] ring-1 ring-white/5 relative overflow-hidden group">
         <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[40px] pointer-events-none transition-opacity group-hover:opacity-50" />
         
         <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-4 relative z-10 shrink-0">Live Pulse</h3>
         
         <div className="flex-1 overflow-y-auto pr-2 -mr-2 custom-scrollbar">
           {(() => {
             const { usersDirectory } = useCommunityStore.getState();
             const onlineUsers = (Array.isArray(usersDirectory) ? usersDirectory : []).filter(u => u.status === 'online' || u.status === 'studying').slice(0, 3);
             if (onlineUsers.length === 0) return <p className="text-xs text-white/30 relative z-10">No one online right now</p>;
             return onlineUsers.map(user => (
               <div key={user.id} className="flex items-center gap-3 mb-3 p-3 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors relative z-10 cursor-pointer">
                 <div className="relative shrink-0">
                   <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-sm text-white shadow-inner overflow-hidden">
                     {user.profileImage ? <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" /> : user.avatar || (user.name || '?')[0]}
                   </div>
                   <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-slate-900 ${user.status === 'studying' ? 'bg-indigo-500' : 'bg-emerald-500'}`}></div>
                 </div>
                 <div className="flex-1 min-w-0">
                   <div className="text-sm font-bold text-white/90 truncate">{user.name}</div>
                   <div className={`text-xs font-medium truncate ${user.status === 'studying' ? 'text-indigo-400' : 'text-emerald-400'}`}>
                     {user.status === 'studying' ? `Studying – ${user.goals || 'Focus Mode'}` : 'Online'}
                   </div>
                 </div>
               </div>
             ));
           })()}
         </div>
       </div>
    </div>
  );
}
