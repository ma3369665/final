import React, { useState, useEffect } from 'react';
import { LogOut, Users, MessageSquare, Play, Pause, Mic, Video, MicOff, VideoOff, Send, Settings, User } from 'lucide-react';
import useCommunityStore from '../../store/useCommunityStore';
import { motion } from 'framer-motion';

export default function FocusMode() {
  const { 
    currentUser, rooms, activeRoomId, leaveRoom, 
    communicationState, toggleVoice, toggleVideo,
    updateRoomTimer, sendRoomMessage, kickUser 
  } = useCommunityStore();
  
  const room = rooms.find(r => r.id === activeRoomId);
  const [chatMessage, setChatMessage] = useState('');

  // Auto-scroll chat
  const chatScrollRef = React.useRef(null);
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [room?.messages.length]);

  // Handle Timer ticking (Only Admin ticks)
  useEffect(() => {
    if (!room || !room.timer.active || room.adminId !== currentUser.id) return;
    const interval = setInterval(() => {
      const currentRoom = useCommunityStore.getState().rooms.find(r => r.id === activeRoomId);
      if (!currentRoom) { clearInterval(interval); return; }
      if (currentRoom.timer.remaining > 0) {
        updateRoomTimer(currentRoom.id, { remaining: currentRoom.timer.remaining - 1, active: true });
      } else {
        updateRoomTimer(currentRoom.id, { remaining: 0, active: false });
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [activeRoomId, room?.timer.active, room?.adminId, currentUser.id, updateRoomTimer]);

  if (!room) return <div className="p-8 text-white">Loading room...</div>;

  const isAdmin = room.adminId === currentUser.id;
  const isFocusMode = room.mode === 'Focus';

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    sendRoomMessage(room.id, chatMessage);
    setChatMessage('');
  };

  return (
    <div className="h-full w-full flex flex-col lg:flex-row gap-4 overflow-hidden relative">
      
      {/* Main Focus Area */}
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        
        {/* Header Bar */}
        <div className="glass-effect rounded-2xl border border-white/10 p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-white font-heading">{room.name}</h1>
            <p className="text-sm text-white/50">{room.category} • {room.mode} Mode</p>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={() => leaveRoom()}
              className="flex items-center gap-2 bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white px-4 py-2 rounded-xl transition-all border border-red-500/20"
            >
              <LogOut size={18} /> Leave
            </button>
          </div>
        </div>

        {/* Big Timer */}
        <div className="glass-effect rounded-2xl border border-white/10 flex-1 flex flex-col items-center justify-center relative overflow-hidden p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)] min-h-0">
           <div className={`absolute inset-0 bg-gradient-to-br ${room.timer.active ? 'from-[var(--color-brand-primary)]/10 to-transparent opacity-100' : 'from-yellow-500/10 to-transparent opacity-50'} transition-opacity duration-1000`}></div>
           
           <div className="z-10 text-center">
             <div className="text-7xl md:text-9xl font-black text-white tracking-widest font-mono drop-shadow-[0_0_15px_rgba(32,212,137,0.5)] mb-8">
               {formatTime(room.timer.remaining)}
             </div>
             
             {isAdmin && (
               <div className="flex justify-center gap-4">
                 <button 
                   onClick={() => updateRoomTimer(room.id, { active: !room.timer.active })}
                   className={`flex items-center gap-2 px-8 py-4 rounded-full font-bold text-lg transition-all ${
                     room.timer.active 
                       ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/20 hover:bg-yellow-500/30' 
                       : 'bg-[var(--color-brand-primary)] text-[#0e1115] shadow-[0_0_20px_rgba(32,212,137,0.4)] hover:brightness-110'
                   }`}
                 >
                   {room.timer.active ? <><Pause size={24}/> Pause Timer</> : <><Play size={24}/> Start Focus</>}
                 </button>
                 <button 
                   onClick={() => updateRoomTimer(room.id, { remaining: room.timer.duration, active: false })}
                   className="p-4 rounded-full bg-white/5 text-white/50 border border-white/10 hover:text-white transition-colors"
                   title="Reset Timer"
                 >
                   <Settings size={24} />
                 </button>
               </div>
             )}
             {!isAdmin && (
               <p className="text-white/50 text-sm">Waiting for admin to control the timer.</p>
             )}
           </div>
        </div>

        {/* Media Controls (Mock) */}
        <div className="glass-effect rounded-2xl border border-white/10 p-4 flex justify-between items-center bg-[#0e1115]/80 shrink-0">
          <div className="flex gap-4">
            {room.voiceEnabled ? (
              <button onClick={toggleVoice} className={`p-3 rounded-xl transition-all ${communicationState.voiceActive ? 'bg-[var(--color-brand-primary)]/20 text-[var(--color-brand-primary)] border border-[var(--color-brand-primary)]/20' : 'bg-white/5 text-white/50 border border-white/10 hover:text-white'}`}>
                {communicationState.voiceActive ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
            ) : <span className="text-white/30 text-xs flex items-center p-3">Voice Disabled</span>}
            
            {room.videoEnabled ? (
              <button onClick={toggleVideo} className={`p-3 rounded-xl transition-all ${communicationState.videoActive ? 'bg-[var(--color-brand-primary)]/20 text-[var(--color-brand-primary)] border border-[var(--color-brand-primary)]/20' : 'bg-white/5 text-white/50 border border-white/10 hover:text-white'}`}>
                {communicationState.videoActive ? <Video size={20} /> : <VideoOff size={20} />}
              </button>
            ) : <span className="text-white/30 text-xs flex items-center p-3">Video Disabled</span>}
          </div>

          <div className="text-white/50 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--color-brand-primary)] animate-pulse shadow-[0_0_10px_var(--color-brand-primary)]"></span>
            Live connection securely established
          </div>
        </div>

      </div>

      {/* Sidebar Area: Participants & Chat */}
      <div className="w-full lg:w-80 flex flex-col gap-6">
        
        {/* Participants */}
        <div className="glass-effect rounded-2xl border border-white/10 p-4 flex flex-col bg-[#0e1115]/80 overflow-hidden">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5 shrink-0">
            <h3 className="font-bold text-white flex items-center gap-2"><Users size={16}/> Participants ({room.participants.length})</h3>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
             {room.participants.map(p => (
               <div key={p.id} className="flex flex-col">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-xs font-bold text-white relative">
                       {p.name.charAt(0)}
                       <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-[#0e1115] ${p.status === 'online' ? 'bg-[var(--color-brand-primary)]' : 'bg-yellow-500'}`}></span>
                     </div>
                     <div className="flex flex-col">
                       <span className="text-sm font-medium text-white">{p.name} {p.id === currentUser.id && '(You)'}</span>
                       <span className="text-[10px] text-white/40 uppercase">{p.role}</span>
                     </div>
                   </div>
                   {isAdmin && p.id !== currentUser.id && (
                     <button onClick={() => kickUser(room.id, p.id)} className="text-red-400/50 hover:text-red-400 text-xs underline">Kick</button>
                   )}
                 </div>
               </div>
             ))}
          </div>
        </div>

        {/* Chat Component */}
        <div className="flex-1 glass-effect rounded-2xl border border-white/10 flex flex-col bg-[#0e1115]/80 overflow-hidden min-h-0">
          <div className="p-4 border-b border-white/5 flex items-center justify-between shrink-0">
             <h3 className="font-bold text-white flex items-center gap-2"><MessageSquare size={16}/> Room Chat</h3>
             {isFocusMode && <span className="px-2 py-0.5 bg-red-500/20 text-red-300 text-[10px] rounded border border-red-500/20 font-bold uppercase tracking-wider">Silenced</span>}
          </div>
          
          <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
             {room.messages.map(msg => (
               <motion.div 
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 key={msg.id} 
                 className={`flex flex-col max-w-[85%] ${msg.isMe ? 'self-end' : 'self-start'}`}
               >
                 {!msg.isMe && <span className="text-[10px] text-white/50 mb-1 ml-1 font-medium">{msg.sender}</span>}
                 <div className={`px-3 py-2 rounded-xl text-sm ${
                   msg.isMe 
                     ? 'bg-[var(--color-brand-primary)] text-[#0e1115] shadow-[0_0_10px_rgba(32,212,137,0.2)] rounded-br-sm' 
                     : 'bg-white/10 border border-white/10 text-white/90 rounded-bl-sm'
                 }`}>
                   {msg.text}
                 </div>
                 <span className={`text-[9px] text-white/30 mt-1 ${msg.isMe ? 'text-right mr-1' : 'ml-1'}`}>{msg.time}</span>
               </motion.div>
             ))}

          </div>

          <div className="p-3 border-t border-white/5 bg-black/20">
            <form onSubmit={handleSendChat} className="relative flex items-center">
              <input 
                type="text" 
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                disabled={isFocusMode}
                placeholder={isFocusMode ? "Chat disabled in Focus mode" : "Send a message..."} 
                className={`w-full bg-white/5 border border-white/10 text-white placeholder-white/50 rounded-xl pl-3 pr-10 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)] ${isFocusMode ? 'opacity-50 cursor-not-allowed' : ''}`}
              />
              <button 
                type="submit"
                disabled={isFocusMode || !chatMessage.trim()}
                className="absolute right-1 p-1.5 text-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)]/10 rounded-lg disabled:opacity-30 transition-colors"
               >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>

      </div>

    </div>
  );
}
