import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Clock, Lock, Search, Plus, Play, Video, Mic, Hash, X } from 'lucide-react';
import useCommunityStore from '../../store/useCommunityStore';

function CreateSpaceOverlay({ isOpen, onClose }) {
  const { createRoom, addToast } = useCommunityStore();
  const [spaceName, setSpaceName] = useState('');
  const [mode, setMode] = useState('Focus');
  const [isPrivate, setIsPrivate] = useState(false);
  const [maxUsers, setMaxUsers] = useState(10);
  
  if (!isOpen) return null;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!spaceName.trim()) return;
    
    createRoom({
      name: spaceName,
      description: 'A new community space.',
      category: 'General',
      isPrivate,
      maxUsers,
      mode,
      voiceEnabled: mode === 'Discussion',
      videoEnabled: false,
    });
    
    addToast({ id: Date.now(), text: `Successfully created space: ${spaceName}`, type: 'success' });
    setSpaceName('');
    setMode('Focus');
    setIsPrivate(false);
    setMaxUsers(10);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-10"
      >
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <h2 className="text-lg font-bold text-white">Create New Space</h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleCreate} className="p-5">
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Space Name</label>
            <input 
              type="text" 
              value={spaceName}
              onChange={(e) => setSpaceName(e.target.value)}
              placeholder="e.g. Late Night Coding"
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-all"
              autoFocus
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Mode</label>
              <select 
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500/50 transition-all"
              >
                <option value="Focus">Focus</option>
                <option value="Discussion">Discussion</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">Capacity</label>
              <input 
                type="number" 
                value={maxUsers}
                onChange={(e) => setMaxUsers(parseInt(e.target.value) || 2)}
                min="2" max="25"
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500/50 transition-all"
              />
            </div>
          </div>

          <div className="mb-6 flex items-center justify-between bg-slate-950 border border-white/10 rounded-xl p-3 text-sm">
            <div>
              <div className="font-bold text-white">Private Space</div>
              <div className="text-slate-400 text-xs">Only invited members can join</div>
            </div>
            <button 
              type="button"
              onClick={() => setIsPrivate(!isPrivate)}
              className={`w-10 h-6 rounded-full flex items-center p-1 transition-colors ${isPrivate ? 'bg-emerald-500' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 bg-white rounded-full shadow-md transition-transform ${isPrivate ? 'translate-x-4' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-bold text-slate-300 hover:text-white transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={!spaceName.trim()} className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-sm font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/20">
              Create Space
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function CommunityCoWorking() {
  const { rooms, joinRoom } = useCommunityStore();
  const [filter, setFilter] = useState('all'); // all, focus, discussion
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredRooms = rooms.filter(room => {
    if (filter === 'all') return true;
    return room.mode.toLowerCase() === filter;
  });

  return (
    <div className="h-full flex flex-col min-w-0">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-[#0a0c10]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between shadow-sm shrink-0">
        <div>
          <h1 className="text-xl font-bold font-heading tracking-tight text-white mb-1">Co-Working Spaces</h1>
          <p className="text-sm text-slate-400 font-medium">Join a virtual room to focus together or discuss topics.</p>
        </div>
        <button 
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)]"
        >
          <Plus size={18} />
          Create Space
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 lg:px-8 py-6">
        {/* Filters */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex gap-2">
            {['All Spaces', 'Focus', 'Discussion'].map((type) => {
              const val = (type || '').split(' ')[0].toLowerCase();
              const isActive = filter === val || (type === 'All Spaces' && filter === 'all');
              return (
                <button
                  key={type}
                  onClick={() => setFilter(type === 'All Spaces' ? 'all' : val)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                    isActive 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : 'bg-white/5 text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search spaces..." 
              className="bg-slate-900 border border-white/10 text-white rounded-lg pl-9 pr-4 py-1.5 focus:outline-none focus:border-emerald-500/50 transition-all text-sm w-64 placeholder-slate-500"
            />
          </div>
        </div>

        {/* Room Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-10">
          {filteredRooms.map(room => (
            <motion.div 
              key={room.id}
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="bg-[#0a0c10]/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden flex flex-col group cursor-pointer shadow-lg hover:shadow-2xl hover:shadow-emerald-500/10 transition-all relative"
              onClick={() => joinRoom(room.id)}
            >
              {/* Animated Glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-br from-emerald-500/10 to-cyan-500/5 transition-opacity pointer-events-none" />

              {/* Room Header */}
              <div className="p-6 border-b border-white/5 relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${
                      room.mode === 'Focus' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {room.mode === 'Discussion' && (
                        <span className="flex gap-0.5">
                          <span className="w-0.5 h-2 bg-emerald-400 animate-pulse rounded-full" />
                          <span className="w-0.5 h-3 bg-emerald-400 animate-pulse delay-75 rounded-full" />
                          <span className="w-0.5 h-1.5 bg-emerald-400 animate-pulse delay-150 rounded-full" />
                        </span>
                      )}
                      {room.mode}
                    </span>
                  </div>
                  {room.isPrivate ? <Lock size={16} className="text-slate-500" /> : <Hash size={16} className="text-slate-500" />}
                </div>
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors tracking-tight">{room.name}</h3>
                <p className="text-sm text-slate-400 line-clamp-1 font-medium">{room.description}</p>
              </div>

              {/* Room Stats */}
              <div className="px-6 py-5 flex-1 flex flex-col justify-end bg-black/20 relative z-10">
                <div className="flex items-center justify-between text-sm text-slate-400 mb-5">
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-emerald-500/70" />
                    <span className="font-bold text-white/80">{room.participants.length} <span className="text-white/40">/ {room.maxUsers}</span></span>
                  </div>
                  {room.timer?.active && (
                    <div className="flex items-center gap-1.5 text-orange-400 font-bold bg-orange-400/10 px-2 py-1 rounded-md">
                      <Clock size={14} />
                      <span>{Math.floor(room.timer.remaining / 60)}m left</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  {/* Participants Avatars */}
                  <div className="flex -space-x-2">
                    {room.participants.slice(0, 4).map(p => (
                      <div key={p.id} className="w-8 h-8 rounded-full border-2 border-[#0a0c10] bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm">
                        {(p.name || '?')[0]}
                      </div>
                    ))}
                    {room.participants.length > 4 && (
                      <div className="w-8 h-8 rounded-full border-2 border-[#0a0c10] bg-white/10 backdrop-blur-md flex items-center justify-center text-xs font-bold text-white shrink-0">
                        +{room.participants.length - 4}
                      </div>
                    )}
                  </div>
                  
                  {/* Join Button */}
                  <button 
                    onClick={(e) => { e.stopPropagation(); joinRoom(room.id); }}
                    className="flex items-center gap-1.5 text-slate-950 font-bold text-sm bg-emerald-500 px-4 py-2 rounded-xl lg:opacity-0 lg:translate-y-2 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 transition-all shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                  >
                    Join
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      
      <CreateSpaceOverlay isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </div>
  );
}
