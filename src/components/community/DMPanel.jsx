import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, User, ChevronDown, Paperclip, Mic, Image as ImageIcon, Video, FileText } from 'lucide-react';
import useCommunityStore from '../../store/useCommunityStore';
import { VoicePlayer, VoiceRecorder } from '../shared/ChatMediaComponents';

export default function DMPanel() {
  const { dmPanel, closeDmPanel, directMessages, sendDirectMessage, usersDirectory } = useCommunityStore();
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState(null);
  const fileInputRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Auto-open logic is handled by store state dmPanel.isOpen
  const isOpen = dmPanel?.isOpen;
  const activeDmHandle = dmPanel?.handle || null;

  const activeDm = directMessages?.find(dm => dm.handle === activeDmHandle) || { messages: [] };
  const chatUser = usersDirectory?.find(u => u.handle === activeDmHandle);
  const displayName = chatUser ? chatUser.name : activeDmHandle;
  const displayInitial = chatUser ? (chatUser.name?.[0] || 'U').toUpperCase() : (activeDmHandle ? activeDmHandle[1]?.toUpperCase() || 'U' : 'U');

  // Auto-scroll to latest message
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [activeDm.messages.length]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!input.trim() && !pendingAttachment) return;
    
    let options = {};
    if (pendingAttachment) {
      options = {
        type: pendingAttachment.type,
        url: pendingAttachment.url,
        fileName: pendingAttachment.file.name,
        fileSize: (pendingAttachment.file.size / 1024 / 1024).toFixed(2) + ' MB'
      };
    }
    
    sendDirectMessage(activeDmHandle, input, options);
    setInput('');
    setPendingAttachment(null);
  };

  const handleSendVoice = (text, duration, url) => {
    sendDirectMessage(activeDmHandle, text, { type: 'voice', duration, url });
    setIsRecording(false);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    let type = 'file';
    if (file.type.startsWith('image/')) type = 'image';
    else if (file.type.startsWith('video/')) type = 'video';

    const reader = new FileReader();
    reader.onloadend = () => {
      setPendingAttachment({ file, type, url: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const renderMessageContent = (msg) => {
    switch (msg.type) {
      case 'image':
        return (
          <div className="flex flex-col gap-2">
            {msg.text && <div>{msg.text}</div>}
            <img src={msg.url} alt="attachment" className="max-w-[180px] rounded-lg border border-white/10" />
          </div>
        );
      case 'video':
        return (
          <div className="flex flex-col gap-2">
            {msg.text && <div>{msg.text}</div>}
            <video controls src={msg.url} className="max-w-[180px] rounded-lg border border-white/10" />
          </div>
        );
      case 'file':
        return (
          <div className="flex flex-col gap-2">
            {msg.text && <div>{msg.text}</div>}
            <div className={`flex items-center gap-2 p-2 rounded-xl border ${msg.isMe ? 'bg-black/20 border-black/10' : 'bg-white/5 border-white/10'}`}>
              <div className={`p-1.5 rounded-lg ${msg.isMe ? 'bg-[var(--color-brand-primary)]' : 'bg-indigo-500'}`}>
                <FileText size={16} className={msg.isMe ? 'text-black' : 'text-white'} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold truncate w-[100px]">{msg.fileName}</span>
                <span className="text-[9px] opacity-70">{msg.fileSize}</span>
              </div>
            </div>
          </div>
        );
      case 'voice':
        return <VoicePlayer isDark={true} duration={msg.duration} audioUrl={msg.url} />;
      default:
        return <p className="leading-snug">{msg.text}</p>;
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-[90]">
      {/* Floating Action Button (Only show if there's an active DM but panel is closed) */}
      {!isOpen && activeDmHandle && (
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => useCommunityStore.getState().openDmPanel(activeDmHandle)}
          className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-[0_0_20px_rgba(79,70,229,0.5)] border border-indigo-400 relative"
        >
          <MessageCircle size={24} />
          {activeDm.unread > 0 && <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-[#0e1115]"></span>}
        </motion.button>
      )}

      {/* Slide-out Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95, transition: { duration: 0.2 } }}
            className="absolute bottom-20 right-0 w-80 h-[400px] glass-effect bg-[#0e1115]/95 rounded-2xl border border-white/10 shadow-2xl flex flex-col overflow-hidden origin-bottom-right"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/10 bg-indigo-600/20 backdrop-blur-md flex items-center justify-between">
               <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-xs font-bold text-white relative">
                     {displayInitial}
                     <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-[#0e1115]"></div>
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm leading-none">{displayName}</h3>
                    <span className="text-[10px] text-white/50">{activeDmHandle}</span>
                  </div>
               </div>
               <button onClick={closeDmPanel} className="text-white/50 hover:text-white transition-colors">
                 <X size={18} />
               </button>
            </div>

            {/* Message Area */}
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col">
              {activeDm.messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-white/30 text-xs">
                   <MessageCircle size={32} className="mb-2 opacity-50" />
                   Say hi to {displayName}!
                </div>
              )}
              {activeDm.messages.map(msg => (
                 <div key={msg.id} className={`flex flex-col max-w-[85%] ${msg.isMe ? 'self-end' : 'self-start'}`}>
                    <span className={`text-[10px] text-white/50 mb-1 px-1 ${msg.isMe ? 'text-right' : 'text-left'}`}>
                      {msg.isMe ? 'You' : displayName}
                    </span>
                    <div className={`p-3 rounded-2xl text-sm ${
                      msg.isMe 
                        ? 'bg-[var(--color-brand-primary)] text-[#0e1115] rounded-br-sm' 
                        : 'bg-white/10 text-white rounded-bl-sm'
                    }`}>
                      {renderMessageContent(msg)}
                      <p className={`text-[9px] mt-1 text-right ${msg.isMe ? 'text-black/50' : 'text-white/40'}`}>{msg.time}</p>
                    </div>
                 </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <div className="p-3 border-t border-white/10 bg-black/20 flex flex-col gap-2">
              {pendingAttachment && (
                <div className="flex items-center gap-2 p-2 bg-white/5 rounded-lg w-fit mb-1 border border-white/10">
                  {pendingAttachment.type === 'image' && <ImageIcon size={14} className="text-white/60"/>}
                  {pendingAttachment.type === 'video' && <Video size={14} className="text-white/60"/>}
                  {pendingAttachment.type === 'file' && <FileText size={14} className="text-white/60"/>}
                  <span className="text-[10px] font-bold text-white/80 truncate max-w-[120px]">{pendingAttachment.file.name}</span>
                  <button onClick={() => setPendingAttachment(null)} className="ml-1 text-white/40 hover:text-white"><X size={12}/></button>
                </div>
              )}
              
              {isRecording ? (
                <VoiceRecorder 
                  isDark={true}
                  onCancel={() => setIsRecording(false)}
                  onSend={handleSendVoice}
                />
              ) : (
                <form onSubmit={handleSend} className="flex gap-2 items-center">
                  <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
                  <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-white/50 hover:text-white transition-colors"
                  >
                    <Paperclip size={16} />
                  </button>
                  <input 
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={`Message ${activeDmHandle}...`}
                    className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-full px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <button 
                    type="button"
                    onClick={() => setIsRecording(true)}
                    className="p-2 text-white/50 hover:text-red-400 transition-colors"
                  >
                    <Mic size={16} />
                  </button>
                  <button 
                    type="submit"
                    disabled={!input.trim() && !pendingAttachment}
                    className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white disabled:opacity-50 shrink-0"
                  >
                    <Send size={14} className="-ml-0.5 mt-0.5" />
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
