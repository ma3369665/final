import React, { useState, useEffect, useRef } from 'react';
import { Search, UserPlus, MessageCircle, MoreVertical, Hash, Star, Loader2, Send, Paperclip, Mic, Image as ImageIcon, Video, FileText, X, ChevronDown, Plus, Users, Pin, Settings, Bell, Smile, Reply, MoreHorizontal, Bold, Italic, Link as LinkIcon, List } from 'lucide-react';
import useCommunityStore from '../../store/useCommunityStore';
import { useAuthStore } from '../../store/useAuthStore';
import { VoicePlayer, VoiceRecorder } from '../shared/ChatMediaComponents';

export default function CommunityNetwork() {
  const { usersDirectory, friends, toggleFriend, publicChannels, directMessages, sendPublicMessage, sendDirectMessage, isMatchmaking, startMatchmaking, openDmPanel, setCurrentView, setViewedUserId } = useCommunityStore();
  const { user: currentUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('directory'); // directory, chat
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChannelId, setActiveChannelId] = useState('c1');
  const [activeDmHandle, setActiveDmHandle] = useState(null);
  const [chatInput, setChatInput] = useState('');
  
  // New rich media state
  const [isRecording, setIsRecording] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState(null);
  const fileInputRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [publicChannels, activeChannelId, activeDmHandle]);

  const handleChatWithUser = (user) => {
    useCommunityStore.getState().openDmPanel(user.handle);
  };

  const handleFindMatch = () => {
    startMatchmaking("Deep Work Sprint");
  };

  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!chatInput.trim() && !pendingAttachment) return;
    
    let options = {};
    if (pendingAttachment) {
      options = {
        type: pendingAttachment.type,
        url: pendingAttachment.url,
        fileName: pendingAttachment.file.name,
        fileSize: (pendingAttachment.file.size / 1024 / 1024).toFixed(2) + ' MB'
      };
    }

    if (activeChannelId) {
      sendPublicMessage(activeChannelId, chatInput, options);
    } else if (activeDmHandle) {
      sendDirectMessage(activeDmHandle, chatInput, options);
    }
    setChatInput('');
    setPendingAttachment(null);
  };

  const handleSendVoice = (text, duration, url) => {
    const options = { type: 'voice', duration, url };
    if (activeChannelId) {
      sendPublicMessage(activeChannelId, text, options);
    } else if (activeDmHandle) {
      sendDirectMessage(activeDmHandle, text, options);
    }
    setIsRecording(false);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    let type = 'file';
    if (file.type.startsWith('image/')) type = 'image';
    else if (file.type.startsWith('video/')) type = 'video';

    const url = URL.createObjectURL(file);
    setPendingAttachment({ file, type, url });
  };

  const displayedUsers = (Array.isArray(usersDirectory) ? usersDirectory : []).map(u => ({
    ...u,
    isFriend: (Array.isArray(friends) ? friends : []).some(f => f.id === u.id)
  })).filter(u => 
    (u.name || '').toLowerCase().includes((searchQuery || '').toLowerCase()) || 
    (u.role && u.role.toLowerCase().includes((searchQuery || '').toLowerCase()))
  );

  const friendsList = (Array.isArray(usersDirectory) ? usersDirectory : []).filter(u => (Array.isArray(friends) ? friends : []).some(f => f.id === u.id));

  const activeChannel = (Array.isArray(publicChannels) ? publicChannels : []).find(c => c.id === activeChannelId);
  const activeDm = directMessages?.find(dm => dm.handle === activeDmHandle) || { messages: [] };

  const renderMessageContent = (msg) => {
    switch (msg.type) {
      case 'image':
        return (
          <div className="flex flex-col gap-2">
            {msg.text && <div>{msg.text}</div>}
            <img src={msg.url} alt="attachment" className="max-w-[240px] rounded-lg border border-white/10" />
          </div>
        );
      case 'video':
        return (
          <div className="flex flex-col gap-2">
            {msg.text && <div>{msg.text}</div>}
            <video controls src={msg.url} className="max-w-[240px] rounded-lg border border-white/10" />
          </div>
        );
      case 'file':
        return (
          <div className="flex flex-col gap-2">
            {msg.text && <div>{msg.text}</div>}
            <div className={`flex items-center gap-3 p-3 rounded-xl border ${msg.isMe ? 'bg-black/20 border-black/10' : 'bg-white/5 border-white/10'}`}>
              <div className={`p-2 rounded-lg ${msg.isMe ? 'bg-emerald-600' : 'bg-indigo-500'}`}>
                <FileText size={20} className="text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold truncate max-w-[150px]">{msg.fileName}</span>
                <span className="text-[10px] opacity-70">{msg.fileSize}</span>
              </div>
            </div>
          </div>
        );
      case 'voice':
        return <VoicePlayer isDark={true} duration={msg.duration} audioUrl={msg.url} />;
      default:
        return msg.text;
    }
  };

  return (
    <div className="h-full flex flex-col min-h-0 min-w-0 overflow-hidden w-full">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-[#0a0c10]/80 backdrop-blur-xl border-b border-white/5 px-6 py-6 flex items-center justify-between shadow-sm">
        <div>
          <h1 className="text-xl font-bold font-heading tracking-tight text-white mb-1">Network</h1>
          <p className="text-sm text-slate-400 font-medium">Connect with friends, find study partners, and chat globally.</p>
        </div>
        <div className="flex bg-[#0a0c10]/80 backdrop-blur-md border border-white/10 rounded-xl p-1 shadow-inner">
          <button 
            onClick={() => setActiveTab('directory')}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'directory' ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Directory
          </button>
          <button 
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
              activeTab === 'chat' ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Global Chat
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          </button>
        </div>
      </div>

      <div className={`flex-1 flex flex-col min-h-0 w-full ${activeTab === 'directory' ? 'overflow-y-auto custom-scrollbar scroll-smooth' : 'overflow-hidden'}`}>
        {activeTab === 'directory' ? (
          <div className="p-6">
            <div className="flex items-center justify-between mb-8">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search members by name or role..." 
                  className="w-full bg-slate-900/50 border border-white/10 text-white rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:border-emerald-500/50 transition-all text-sm placeholder-slate-500"
                />
              </div>
              <button 
                onClick={handleFindMatch}
                disabled={isMatchmaking}
                className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 font-bold px-4 py-2 rounded-xl hover:bg-emerald-500/20 disabled:opacity-50 transition-all text-sm"
              >
                {isMatchmaking ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
                {isMatchmaking ? 'Matching...' : 'Find Match'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {displayedUsers.map(user => (
                <div key={user.id} className="flex items-center justify-between p-4 bg-slate-900/30 border border-white/5 rounded-2xl hover:bg-white/[0.02] transition-colors group">
                  <div className="flex items-center gap-4 cursor-pointer" onClick={() => { setViewedUserId(user.id); setCurrentView('Profile'); }}>
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-lg font-bold text-white overflow-hidden">
                        {user.profileImage ? (
                          <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                          (user.name || '?')[0]
                        )}
                      </div>
                      <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900 ${
                        user.status === 'online' ? 'bg-emerald-500' :
                        user.status === 'studying' ? 'bg-indigo-500' : 'bg-slate-500'
                      }`}></div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-bold text-white text-[15px] group-hover:text-emerald-400 transition-colors">{user.name}</h3>
                        <span className="text-slate-500 text-xs">{user.handle}</span>
                      </div>
                      <p className="text-sm text-slate-400">{user.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleChatWithUser(user)}
                      className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-full transition-colors"
                    >
                      <MessageCircle size={18} />
                    </button>
                    {user.isFriend ? (
                      <button 
                        onClick={() => toggleFriend(user.id)}
                        className="p-2 text-emerald-400 hover:bg-emerald-500/10 rounded-full transition-colors"
                      >
                        <Star size={18} className="fill-current" />
                      </button>
                    ) : (
                      <button 
                        onClick={() => toggleFriend(user.id)}
                        className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-full transition-colors"
                      >
                        <UserPlus size={18} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 min-h-0 overflow-hidden w-full">
            {/* Chat Sidebar */}
            <div className="w-64 bg-[#0a0c10] border-r border-white/5 p-4 flex flex-col gap-4 overflow-y-auto">
              
              {/* Public Channels */}
              <div>
                <div className="flex items-center justify-between text-slate-500 hover:text-slate-300 transition-colors mb-2 px-2 cursor-pointer group">
                  <div className="flex items-center gap-1">
                    <ChevronDown size={14} />
                    <span className="text-xs font-bold uppercase tracking-wider">Channels</span>
                  </div>
                  <Plus size={14} className="opacity-0 group-hover:opacity-100" />
                </div>
                <div className="space-y-0.5">
                  {(Array.isArray(publicChannels) ? publicChannels : []).map(ch => (
                    <div 
                      key={ch.id}
                      onClick={() => { setActiveChannelId(ch.id); setActiveDmHandle(null); }}
                      className={`px-3 py-1.5 rounded-md flex items-center justify-between cursor-pointer transition-colors ${
                        activeChannelId === ch.id 
                          ? 'bg-white/10 text-white font-medium' 
                          : 'hover:bg-white/5 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Hash size={16} className={activeChannelId === ch.id ? 'text-white' : 'text-slate-500'} />
                        {ch.name}
                      </div>
                      {ch.unread > 0 && (
                        <span className="bg-emerald-500 text-slate-900 text-[10px] font-black px-1.5 py-0.5 rounded-full">{ch.unread}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Direct Messages List */}
              {directMessages && directMessages.length > 0 && (
                <div>
                  <div className="flex items-center justify-between text-slate-500 hover:text-slate-300 transition-colors mb-2 px-2 cursor-pointer group">
                    <div className="flex items-center gap-1">
                      <ChevronDown size={14} />
                      <span className="text-xs font-bold uppercase tracking-wider">Direct Messages</span>
                    </div>
                    <Plus size={14} className="opacity-0 group-hover:opacity-100" />
                  </div>
                  <div className="space-y-0.5">
                    {directMessages.map(dm => (
                      <div 
                        key={dm.handle}
                        onClick={() => { setActiveDmHandle(dm.handle); setActiveChannelId(null); }}
                        className={`px-3 py-1.5 rounded-md flex items-center justify-between cursor-pointer transition-colors ${
                          activeDmHandle === dm.handle 
                            ? 'bg-indigo-500/20 text-indigo-300 font-medium' 
                            : 'hover:bg-white/5 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <MessageCircle size={14} className={activeDmHandle === dm.handle ? 'text-indigo-400' : 'text-slate-500'} />
                          {dm.handle}
                        </div>
                        {dm.unread > 0 && (
                          <span className="bg-indigo-500 text-slate-900 text-[10px] font-black px-1.5 py-0.5 rounded-full">{dm.unread}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* If DM is active but not in list yet, show it temporarily */}
              {activeDmHandle && (!directMessages || !directMessages.some(dm => dm.handle === activeDmHandle)) && (
                <>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 mt-6 px-2">New Message</div>
                  <div className="px-3 py-2 bg-indigo-500/20 text-indigo-300 font-bold rounded-lg flex items-center gap-2">
                    <MessageCircle size={16} />
                    {activeDmHandle}
                  </div>
                </>
              )}

              {/* Friends List */}
              {friendsList && friendsList.length > 0 && (
                <div>
                  <div className="flex items-center justify-between text-slate-500 hover:text-slate-300 transition-colors mb-2 px-2 cursor-pointer group mt-4">
                    <div className="flex items-center gap-1">
                      <ChevronDown size={14} />
                      <span className="text-xs font-bold uppercase tracking-wider">Friends</span>
                    </div>
                    <Plus size={14} className="opacity-0 group-hover:opacity-100" />
                  </div>
                  <div className="space-y-0.5">
                    {friendsList.map(friend => (
                      <div 
                        key={friend.id}
                        onClick={() => openDmPanel(friend.handle)}
                        className="px-3 py-1.5 rounded-md flex items-center justify-between cursor-pointer transition-colors hover:bg-white/5 text-slate-400 group"
                      >
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-[9px] font-bold text-white overflow-hidden">
                              {friend.profileImage ? (
                                <img src={friend.profileImage} alt={friend.name} className="w-full h-full object-cover" />
                              ) : (
                                (friend.name || '?')[0]
                              )}
                            </div>
                            <div className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-[#0a0c10] ${
                              friend.status === 'online' ? 'bg-emerald-500' :
                              friend.status === 'studying' ? 'bg-indigo-500' : 'bg-slate-500'
                            }`}></div>
                          </div>
                          <span className="group-hover:text-white transition-colors text-sm">{friend.handle}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* Chat Area */}
            <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#0e1115] relative">
              {/* Chat Header */}
              <div className="px-6 py-4 border-b border-white/5 bg-[#0e1115] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  {activeChannelId ? (
                    <>
                      <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300 shrink-0">
                        <Hash size={20} />
                      </div>
                      <div>
                        <h2 className="font-bold text-white text-lg flex items-center gap-2">
                          {activeChannel?.name}
                          <span className="text-xs font-normal text-slate-500 px-2 py-0.5 rounded-full bg-white/5">Public</span>
                        </h2>
                        <div className="text-sm text-slate-400 flex items-center gap-3">
                          <span className="flex items-center gap-1"><Users size={12}/> 24 online</span>
                          <span className="w-1 h-1 rounded-full bg-slate-600"></span>
                          <span>Company-wide announcements and work discussions.</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold shrink-0">
                        @
                      </div>
                      <div>
                        <h2 className="font-bold text-white text-lg flex items-center gap-2">
                          {activeDmHandle}
                          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                        </h2>
                        <p className="text-sm text-slate-400">Direct Message</p>
                      </div>
                    </>
                  )}
                </div>

                {/* Header Actions */}
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                    <input 
                      type="text" 
                      placeholder="Search" 
                      className="w-48 bg-[#0a0c10] border border-white/5 text-white rounded-lg pl-9 pr-3 py-1.5 focus:outline-none focus:border-white/20 transition-all text-sm placeholder-slate-600"
                    />
                  </div>
                  <div className="h-6 w-px bg-white/10 mx-1"></div>
                  <button className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5"><Pin size={18}/></button>
                  <button className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5"><Bell size={18}/></button>
                  <button className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5"><Settings size={18}/></button>
                </div>
              </div>

              {/* Messages Area */}
              <div ref={messagesContainerRef} className="flex-1 overflow-y-auto pt-6 pb-2 space-y-0.5">
                {(activeChannelId ? activeChannel?.messages : activeDm.messages)?.map((msg, index, arr) => {
                  const prevMsg = arr[index - 1];
                  const isConsecutive = prevMsg && prevMsg.sender === msg.sender;
                  
                  return (
                    <div key={msg.id} className={`group flex gap-4 px-6 py-1 hover:bg-white/[0.02] transition-colors relative ${isConsecutive ? 'mt-0' : 'mt-4'}`}>
                      {/* Hover Actions */}
                      <div className="absolute right-6 top-0 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-[#0a0c10] border border-white/10 rounded-lg shadow-lg flex items-center z-10 overflow-hidden">
                        <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"><Smile size={16}/></button>
                        <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"><Reply size={16}/></button>
                        <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"><MoreHorizontal size={16}/></button>
                      </div>

                      {/* Avatar Area */}
                      <div className="w-10 shrink-0 flex justify-center">
                        {isConsecutive ? (
                           <span className="text-[10px] text-slate-600 opacity-0 group-hover:opacity-100 mt-1">{msg.time}</span>
                        ) : (
                          <div 
                            onClick={() => { if(msg.isMe) { setViewedUserId(null); setCurrentView('Profile'); } }}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-sm overflow-hidden ${msg.isMe ? 'cursor-pointer' : ''} ${
                              msg.isMe ? 'bg-emerald-500 text-slate-900' : 'bg-indigo-500 text-white'
                            }`}
                          >
                            {msg.isMe && currentUser.profileImage ? (
                              <img src={currentUser.profileImage} alt="Me" className="w-full h-full object-cover" />
                            ) : msg.senderProfileImage ? (
                              <img src={msg.senderProfileImage} alt={msg.sender} className="w-full h-full object-cover" />
                            ) : (
                              (msg.sender || '?')[0]
                            )}
                          </div>
                        )}
                      </div>

                      {/* Content Area */}
                      <div className="flex-1 min-w-0">
                        {!isConsecutive && (
                          <div className="flex items-baseline gap-2 mb-1">
                            <span 
                              onClick={() => { if(msg.isMe) { setViewedUserId(null); setCurrentView('Profile'); } }}
                              className="text-[15px] font-bold text-slate-200 hover:underline cursor-pointer"
                            >
                              {msg.sender}
                            </span>
                            <span className="text-[11px] text-slate-500">{msg.time}</span>
                          </div>
                        )}
                        <div className="text-[15px] text-slate-300 leading-relaxed">
                          {renderMessageContent(msg)}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Empty State for DMs */}
                {!activeChannelId && activeDm.messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500 py-10">
                    <MessageCircle size={48} className="mb-4 opacity-20" />
                    <p>Start of your direct message history with {activeDmHandle}.</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-6 pt-0 bg-[#0e1115]">
                <div className="bg-[#0a0c10] border border-white/10 rounded-xl flex flex-col focus-within:border-white/20 transition-colors shadow-sm">
                  
                  {/* Rich Text Toolbar */}
                  <div className="flex items-center gap-1 px-2 py-1.5 border-b border-white/5">
                    <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"><Bold size={14}/></button>
                    <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"><Italic size={14}/></button>
                    <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"><LinkIcon size={14}/></button>
                    <div className="w-px h-4 bg-white/10 mx-1"></div>
                    <button className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"><List size={14}/></button>
                  </div>

                  {/* Input Area */}
                  <div className="p-3">
                    {/* Pending Attachment Preview */}
                    {pendingAttachment && (
                      <div className="flex items-center gap-3 p-2 bg-white/5 border border-white/10 rounded-lg w-fit mb-3">
                        <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center text-slate-300">
                          {pendingAttachment.type === 'image' && <ImageIcon size={16} />}
                          {pendingAttachment.type === 'video' && <Video size={16} />}
                          {pendingAttachment.type === 'file' && <FileText size={16} />}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-white truncate max-w-[200px]">{pendingAttachment.file.name}</span>
                          <span className="text-xs text-slate-400">{(pendingAttachment.file.size / 1024 / 1024).toFixed(2)} MB</span>
                        </div>
                        <button 
                          onClick={() => setPendingAttachment(null)}
                          className="p-1 hover:bg-white/10 rounded text-slate-400 transition-colors ml-2"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}

                    {isRecording ? (
                      <VoiceRecorder 
                        isDark={true}
                        onCancel={() => setIsRecording(false)}
                        onSend={handleSendVoice}
                      />
                    ) : (
                      <form onSubmit={handleSendMessage} className="flex items-end gap-2">
                        <textarea
                          value={chatInput}
                          onChange={e => setChatInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSendMessage(e);
                            }
                          }}
                          placeholder={activeChannelId ? `Message #${activeChannel?.name}` : `Message ${activeDmHandle}`}
                          className="flex-1 bg-transparent text-white placeholder-slate-500 resize-none max-h-32 min-h-[40px] focus:outline-none text-[15px]"
                          rows={1}
                        />
                      </form>
                    )}
                  </div>

                  {/* Bottom Toolbar Actions */}
                  <div className="flex items-center justify-between px-2 py-1.5 bg-white/[0.02] rounded-b-xl border-t border-white/5">
                    <div className="flex items-center gap-1">
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileSelect} 
                        className="hidden" 
                      />
                      <button 
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                      >
                        <Paperclip size={16} />
                      </button>
                      <button 
                        type="button"
                        onClick={() => setIsRecording(true)}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                      >
                        <Mic size={16} />
                      </button>
                    </div>
                    <button 
                      onClick={handleSendMessage}
                      disabled={!chatInput.trim() && !pendingAttachment}
                      className="p-1.5 bg-emerald-500 text-slate-950 rounded hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 transition-colors"
                    >
                      <Send size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
