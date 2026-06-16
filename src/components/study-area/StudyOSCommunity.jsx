import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Hash, Volume2, Plus, Smile, Image as ImageIcon, Send, FileText, 
  BrainCircuit, Mic, MicOff, Video, VideoOff, MonitorUp, Settings, MoreVertical, 
  X, Check, ChevronRight, ChevronLeft, Sparkles, MessageSquare, PhoneOff, Share2, Layers, Search, Maximize2, Minimize2, BookmarkPlus, Lightbulb
} from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

// Initial Mock Data for Professional Experience
const INITIAL_TEAMS = [
  { id: 'team-1', name: 'Biology 101 Group', icon: '🧬', unread: true, desc: 'Genetics & Cell Biology focus group' },
  { id: 'team-2', name: 'CS Senior Project', icon: '💻', unread: false, desc: 'Capstone project collaboration' },
  { id: 'team-3', name: 'Study Buddies', icon: '☕', unread: false, desc: 'Casual coworking & accountability' },
];

const INITIAL_CHANNELS = {
  'team-1': [
    { id: 'general', name: 'general', type: 'text' },
    { id: 'resources', name: 'resources', type: 'text' },
    { id: 'midterm-prep', name: 'midterm-prep', type: 'text' },
  ],
  'team-2': [
    { id: 'general-cs', name: 'general-cs', type: 'text' },
    { id: 'architecture', name: 'architecture', type: 'text' },
    { id: 'pr-reviews', name: 'pr-reviews', type: 'text' },
  ],
  'team-3': [
    { id: 'lounge', name: 'lounge', type: 'text' },
    { id: 'lofi-beats', name: 'lofi-beats', type: 'text' },
  ]
};

const INITIAL_VOICE_ROOMS = {
  'team-1': [
    { id: 'v1', name: 'Pomodoro Room 1', users: ['Alex', 'Sarah', 'Mike'] },
    { id: 'v2', name: 'Casual Study', users: ['Jessica'] },
  ],
  'team-2': [
    { id: 'v3', name: 'Sprint Planning', users: ['David', 'Elena'] },
    { id: 'v4', name: 'Silent Debugging', users: [] },
  ],
  'team-3': [
    { id: 'v5', name: 'Coffee & Chill', users: ['Rachel', 'Tom'] },
  ]
};

const INITIAL_MESSAGES = {
  'general': [
    { id: 'm1', sender: 'Sarah Jenkins', avatar: 'from-emerald-400 to-teal-500', time: '10:42 AM', text: 'Hey guys! I just finished the notes for Chapter 4. I embedded them below.' },
    { id: 'm2', sender: 'Sarah Jenkins', avatar: 'from-emerald-400 to-teal-500', time: '10:43 AM', embedType: 'notebook', title: 'Biology 101: Cell Structure', snippet: '"Cells are the basic structural, functional, and biological units of all known living organisms..."', content: 'Cells are the basic structural, functional, and biological units of all known living organisms. A cell is the smallest unit of life. Cells are often called the "building blocks of life". The study of cells is called cell biology, cellular biology, or cytology.' },
    { id: 'm3', sender: 'Mike Ross', avatar: 'from-orange-400 to-rose-500', time: '11:15 AM', text: 'Thanks Sarah! I ran the AI tutor over your notes and generated this flashcard deck. Let\'s review it tonight.', embedType: 'flashcard', title: 'Midterm Prep Deck', snippet: '42 Flashcards • AI Generated', cards: [
      { q: 'What is the powerhouse of the cell?', a: 'Mitochondria' },
      { q: 'What is the primary function of ribosomes?', a: 'Protein synthesis' },
      { q: 'What process do plants use to convert sunlight into energy?', a: 'Photosynthesis' }
    ]}
  ],
  'resources': [
    { id: 'm4', sender: 'Professor Davis', avatar: 'from-blue-400 to-indigo-500', time: 'Yesterday', text: 'Here is the syllabus and the required reading list for the upcoming midterm exam. Please ensure you review all slides prior to Friday.' }
  ],
  'midterm-prep': [
    { id: 'm5', sender: 'Alex Rivera', avatar: 'from-purple-400 to-pink-500', time: '9:00 AM', text: 'Anyone want to do a mock exam session at 2 PM today in Pomodoro Room 1?' }
  ],
  'general-cs': [
    { id: 'm6', sender: 'David Chen', avatar: 'from-cyan-400 to-blue-500', time: '12:30 PM', text: 'Pushed the latest GraphQL resolvers to the main branch. Check the PR and let me know if anyone sees bottleneck issues.' }
  ],
  'architecture': [
    { id: 'm7', sender: 'Elena Rostova', avatar: 'from-fuchsia-400 to-rose-500', time: '1:00 PM', text: 'We should consider moving from a REST monolith to micro-services for the ingestion engine.' }
  ],
  'lounge': [
    { id: 'm8', sender: 'Jessica Wong', avatar: 'from-rose-400 to-orange-500', time: '1:15 PM', text: 'Hope everyone is having a productive week! 🚀 Remember to take breaks and hydrate!' }
  ]
};

const MOCK_NOTEBOOKS = [
  { id: 'n1', title: 'Biology 101: Cell Structure', snippet: 'Cells are the basic structural, functional, and biological units...' },
  { id: 'n2', title: 'World History: WW2 Causes', snippet: 'An analysis of the geopolitical shifts post Treaty of Versailles...' },
  { id: 'n3', title: 'Calculus: Taylor Series', snippet: 'Representation of a function as an infinite sum of terms...' }
];

const MOCK_FLASHCARDS = [
  { id: 'f1', title: 'Midterm Prep Deck', count: 42, cards: [{ q: 'Powerhouse of cell?', a: 'Mitochondria' }, { q: 'Ribosome function?', a: 'Protein synthesis' }] },
  { id: 'f2', title: 'CS Data Structures', count: 28, cards: [{ q: 'Time complexity of QuickSort?', a: 'O(n log n) average' }, { q: 'What is a HashMap?', a: 'Key-value associative array' }] },
  { id: 'f3', title: 'Spanish Vocab: Chapter 3', count: 55, cards: [{ q: 'El desayuno', a: 'Breakfast' }, { q: 'La biblioteca', a: 'Library' }] }
];

export default function StudyOSCommunity() {
  const { focusMode, maximizedView, setMaximizedView, addSource } = useStudyStore();
  
  // Navigation & Core State
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [activeTeamId, setActiveTeamId] = useState('team-1');
  const [channels, setChannels] = useState(INITIAL_CHANNELS);
  const [activeChannelId, setActiveChannelId] = useState('general');
  const [voiceRooms, setVoiceRooms] = useState(INITIAL_VOICE_ROOMS);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputMessage, setInputMessage] = useState('');

  // Active Voice Room State
  const [activeVoiceRoomId, setActiveVoiceRoomId] = useState('v1');
  const [isConnected, setIsConnected] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  // Modern Toast & Modal States
  const [toastMessage, setToastMessage] = useState(null);
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamIcon, setNewTeamIcon] = useState('🚀');
  const [newTeamDesc, setNewTeamDesc] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Modals & Popups State
  const [isCreateChannelOpen, setIsCreateChannelOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');

  // Attachment / Embed Menus
  const [isEmbedMenuOpen, setIsEmbedMenuOpen] = useState(false);
  const [embedType, setEmbedType] = useState('notebook'); // 'notebook' | 'flashcard'
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);

  // Interactive Viewers State
  const [practiceDeck, setPracticeDeck] = useState(null); // Deck object when open
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  const [previewNote, setPreviewNote] = useState(null); // Note object when open

  const messagesEndRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeChannelId]);

  // Handle Team Switch
  const handleTeamSwitch = (teamId) => {
    setActiveTeamId(teamId);
    const teamChannels = channels[teamId] || [];
    if (teamChannels.length > 0) {
      setActiveChannelId(teamChannels[0].id);
    }
  };

  // Handle Send Message
  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!inputMessage.trim()) return;

    const newMsg = {
      id: Date.now().toString(),
      sender: 'You',
      avatar: 'from-indigo-500 to-purple-600',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: inputMessage.trim()
    };

    setMessages(prev => ({
      ...prev,
      [activeChannelId]: [...(prev[activeChannelId] || []), newMsg]
    }));
    setInputMessage('');
    setIsEmojiPickerOpen(false);
  };

  // Handle Embed Attachment Selection
  const handleSelectEmbed = (item, type) => {
    const newMsg = {
      id: Date.now().toString(),
      sender: 'You',
      avatar: 'from-indigo-500 to-purple-600',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      embedType: type,
      title: item.title,
      snippet: type === 'notebook' ? item.snippet : `${item.count} Flashcards • Shared Deck`,
      content: item.content || item.snippet,
      cards: item.cards
    };

    setMessages(prev => ({
      ...prev,
      [activeChannelId]: [...(prev[activeChannelId] || []), newMsg]
    }));
    setIsEmbedMenuOpen(false);
  };

  // Handle Create Channel
  const handleCreateChannel = (e) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;
    const channelId = newChannelName.toLowerCase().replace(/\s+/g, '-');
    const newChan = { id: channelId, name: newChannelName.trim(), type: 'text' };

    setChannels(prev => ({
      ...prev,
      [activeTeamId]: [...(prev[activeTeamId] || []), newChan]
    }));
    setActiveChannelId(channelId);
    setNewChannelName('');
    setIsCreateChannelOpen(false);
  };

  // Handle Create Study Room
  const handleCreateRoom = (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    const roomId = 'room-' + Date.now();
    const newRoom = { id: roomId, name: newRoomName.trim(), users: ['You'] };

    setVoiceRooms(prev => ({
      ...prev,
      [activeTeamId]: [...(prev[activeTeamId] || []), newRoom]
    }));
    setActiveVoiceRoomId(roomId);
    setIsConnected(true);
    setNewRoomName('');
    setIsCreateRoomOpen(false);
  };

  // Handle Joining Voice Room
  const handleJoinVoiceRoom = (roomId) => {
    setActiveVoiceRoomId(roomId);
    setIsConnected(true);
    setIsMuted(false);
    setIsVideoOff(false);
    setIsScreenSharing(false);
  };

  const activeTeam = INITIAL_TEAMS.find(t => t.id === activeTeamId) || INITIAL_TEAMS[0];
  const activeTeamChannels = channels[activeTeamId] || [];
  const activeTeamRooms = voiceRooms[activeTeamId] || [];
  const currentMessages = messages[activeChannelId] || [];
  const activeRoomObj = activeTeamRooms.find(r => r.id === activeVoiceRoomId) || activeTeamRooms[0] || { name: 'Study Room', users: [] };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={maximizedView === 'community' ? "fixed inset-0 z-[300] w-full h-full flex overflow-hidden font-sans text-slate-200 bg-[#0a0c10]" : "w-full h-full flex overflow-hidden font-sans text-slate-200 relative bg-[#0a0c10]"}
    >
      {/* --- FAR LEFT: TEAM SWITCHER BAR --- */}
      <div className="w-20 shrink-0 bg-[#050505] border-r border-white/5 flex flex-col items-center py-4 gap-4 z-20">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 text-white font-black text-xl mb-2">
          GG
        </div>
        <div className="w-8 h-px bg-white/10" />

        <div className="flex-1 w-full flex flex-col items-center gap-3 overflow-y-auto scrollbar-hide px-2">
          {teams.map(team => {
            const isActive = team.id === activeTeamId;
            return (
              <button
                key={team.id}
                onClick={() => handleTeamSwitch(team.id)}
                className={`relative group flex items-center justify-center w-12 h-12 rounded-2xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-white/10 ring-2 ring-indigo-500 shadow-xl shadow-indigo-500/20 scale-105' 
                    : 'bg-white/[0.03] hover:bg-white/10 hover:scale-105'
                }`}
              >
                <span className="text-2xl">{team.icon}</span>
                {team.unread && !isActive && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-indigo-500 border-2 border-[#050505] rounded-full" />
                )}
                {/* Tooltip */}
                <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-900 border border-white/10 rounded-xl text-xs font-bold text-white whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity shadow-xl z-50 flex flex-col">
                  <span>{team.name}</span>
                  <span className="text-[10px] text-slate-400 font-normal">{team.desc}</span>
                </div>
              </button>
            );
          })}

          <button 
            onClick={() => setIsCreateTeamOpen(true)}
            className="w-12 h-12 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-indigo-500/50 flex items-center justify-center text-slate-400 hover:text-white hover:scale-105 transition-all group"
            title="Create New Team"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>
      </div>

      {/* --- INNER LEFT: CHANNELS & ROOMS --- */}
      <div className="w-64 shrink-0 bg-white/[0.02] border-r border-white/5 flex flex-col relative z-10 overflow-hidden">
        {/* Team Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/5 shrink-0 bg-white/[0.01]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl">{activeTeam.icon}</span>
            <h2 className="font-bold text-white text-base tracking-tight truncate">{activeTeam.name}</h2>
          </div>

        </div>

        {/* Channels & Rooms Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
          {/* Text Channels */}
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 px-1 flex items-center justify-between">
              <span>Text Channels</span>
              <button 
                onClick={() => setIsCreateChannelOpen(true)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors text-slate-400 hover:text-white"
              >
                <Plus size={14} />
              </button>
            </div>
            <div className="space-y-1">
              {activeTeamChannels.map(chan => {
                const isActive = chan.id === activeChannelId;
                return (
                  <button 
                    key={chan.id}
                    onClick={() => setActiveChannelId(chan.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all ${
                      isActive 
                        ? 'bg-indigo-500/15 text-indigo-400 font-bold border border-indigo-500/30 shadow-sm' 
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Hash size={16} className={isActive ? 'text-indigo-400' : 'text-slate-500'} /> 
                      <span className="truncate">{chan.name}</span>
                    </div>
                    {isActive && <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.8)]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice Study Rooms */}
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 px-1 flex items-center justify-between">
              <span>Study Rooms</span>
              <button 
                onClick={() => setIsCreateRoomOpen(true)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors text-slate-400 hover:text-white"
              >
                <Plus size={14} />
              </button>
            </div>
            <div className="space-y-2">
              {activeTeamRooms.map(vc => {
                const isCurrentRoom = isConnected && vc.id === activeVoiceRoomId;
                const roomUsers = isCurrentRoom && !vc.users.includes('You') ? ['You', ...vc.users] : vc.users;
                
                return (
                  <div 
                    key={vc.id} 
                    className={`flex flex-col rounded-xl border transition-all overflow-hidden ${
                      isCurrentRoom 
                        ? 'bg-emerald-500/10 border-emerald-500/30 shadow-lg shadow-emerald-500/5' 
                        : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                    }`}
                  >
                    <button 
                      onClick={() => handleJoinVoiceRoom(vc.id)}
                      className="w-full flex items-center justify-between p-3 text-left transition-colors group"
                    >
                      <div className="flex items-center gap-2 truncate font-medium text-sm text-slate-300 group-hover:text-white">
                        <Volume2 size={16} className={isCurrentRoom ? 'text-emerald-400 animate-pulse' : 'text-slate-500'} /> 
                        <span className="truncate">{vc.name}</span>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${isCurrentRoom ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-white/5 text-slate-500'}`}>
                        {roomUsers.length}
                      </span>
                    </button>

                    {/* Users inside Room */}
                    {roomUsers.length > 0 && (
                      <div className="px-3 pb-3 pt-0 flex flex-col gap-1.5 border-t border-white/5 bg-black/20">
                        {roomUsers.map((user, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-slate-300 font-medium pt-1.5">
                            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white shadow">
                              {user[0]}
                            </div>
                            <span className="truncate flex-1">{user}</span>
                            {user === 'You' && isMuted && <MicOff size={12} className="text-red-400" />}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* User Quick Profile Bar */}
        <div className="p-4 border-t border-white/5 bg-black/40 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md shrink-0">
              Y
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-white truncate">You</span>
              <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online
              </span>
            </div>
          </div>
          <button className="p-2 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors">
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* --- CENTER: COLLABORATION CHAT FEED --- */}
      <div className="flex-1 flex flex-col relative z-10 bg-[#050505]/60 border-r border-white/5 overflow-hidden">
        {/* Channel Header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-white/5 shrink-0 bg-white/[0.01]">
          <div className="flex items-center gap-3">
            <Hash size={20} className="text-indigo-400" />
            <h3 className="font-bold text-white text-lg">{activeChannelId}</h3>
            <span className="text-slate-500 text-sm ml-2 px-3 border-l border-white/10 hidden md:inline font-medium">
              Collaboration & discussion for {activeTeam.name}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search messages..." 
                className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 w-48 transition-all focus:w-64"
              />
            </div>
            <button 
              onClick={() => {
                const summaryText = `AI Summary of #${activeChannelId}: Key topics include collaborative note sharing, flashcard deck generation, and scheduling mock exam sessions.`;
                addSource({
                  title: `Channel Summary: #${activeChannelId}`,
                  type: 'text',
                  snippet: summaryText
                });
                triggerToast("AI Summary generated and exported to Study Hub Sources!");
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-fuchsia-500/20 to-purple-500/20 hover:from-fuchsia-500/30 hover:to-purple-500/30 text-fuchsia-300 border border-fuchsia-500/30 rounded-xl text-xs font-bold transition-all shadow-md"
              title="Generate AI Summary of this channel and export to Study Hub"
            >
              <Sparkles size={14} className="text-fuchsia-400" />
              <span className="hidden sm:inline">AI Summarize</span>
            </button>

          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col justify-start scrollbar-hide">
          <div className="text-center my-2">
             <span className="text-xs font-bold text-slate-500 bg-white/5 px-4 py-1.5 rounded-full border border-white/10 shadow-sm">
               Welcome to #{activeChannelId}! This is the start of your collaboration history.
             </span>
          </div>

          {currentMessages.map((msg) => (
            <div key={msg.id} className="flex items-start gap-4 hover:bg-white/[0.02] p-3 rounded-2xl transition-colors group relative">
              <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${msg.avatar} shrink-0 flex items-center justify-center text-white font-bold shadow-md`}>
                {msg.sender[0]}
              </div>
              <div className="flex flex-col min-w-0 w-full gap-1">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{msg.sender}</span>
                    <span className="text-xs text-slate-500 font-medium">{msg.time}</span>
                  </div>
                  <button 
                    onClick={() => {
                      addSource({
                        title: `Saved from #${activeChannelId} (${msg.sender})`,
                        type: 'text',
                        snippet: msg.text || msg.snippet || 'Shared attachment.'
                      });
                      triggerToast("Message saved to Study Hub Sources!");
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white flex items-center gap-1 text-xs font-bold"
                    title="Bookmark message to Study Hub Sources"
                  >
                    <BookmarkPlus size={14} className="text-indigo-400" />
                    <span className="hidden sm:inline">Save to Study Hub</span>
                  </button>
                </div>

                {/* Regular Text */}
                {msg.text && (
                  <p className="text-slate-300 text-[15px] leading-relaxed font-normal">{msg.text}</p>
                )}

                {/* Notebook Embed */}
                {msg.embedType === 'notebook' && (
                  <div 
                    onClick={() => setPreviewNote(msg)}
                    className="mt-2 w-full max-w-lg bg-white/[0.03] border border-white/10 rounded-2xl p-4 shadow-lg hover:border-indigo-500/40 hover:bg-white/[0.05] transition-all cursor-pointer group/embed"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl group-hover/embed:scale-105 transition-transform">
                        <FileText size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-white text-sm group-hover/embed:text-indigo-400 transition-colors truncate">{msg.title}</h4>
                        <p className="text-xs text-slate-400">Notebook Embed • Click to read full note</p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-300 line-clamp-2 pl-3 border-l-2 border-indigo-500/50 italic bg-white/[0.01] py-1">
                      {msg.snippet}
                    </p>
                  </div>
                )}

                {/* Flashcard Embed */}
                {msg.embedType === 'flashcard' && (
                  <div className="mt-2 w-full max-w-lg bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-4 shadow-lg hover:border-emerald-500/40 transition-all group/embed">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl group-hover/embed:scale-105 transition-transform">
                        <BrainCircuit size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-white text-sm group-hover/embed:text-emerald-400 transition-colors truncate">{msg.title}</h4>
                        <p className="text-xs text-slate-400">{msg.snippet}</p>
                      </div>
                      <button 
                        onClick={() => {
                          setPracticeDeck({ title: msg.title, cards: msg.cards || [{ q: 'Sample Q', a: 'Sample A' }] });
                          setCurrentCardIndex(0);
                          setIsCardFlipped(false);
                        }}
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 hover:scale-105 transition-all flex items-center gap-1.5"
                      >
                        <Sparkles size={14} /> Practice
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 pt-0 shrink-0 relative">
          {/* Emoji Picker Popover */}
          <AnimatePresence>
            {isEmojiPickerOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute bottom-full left-6 mb-3 bg-slate-900 border border-white/10 rounded-2xl p-4 shadow-2xl z-50 flex flex-wrap gap-2 w-72 ring-1 ring-white/5"
              >
                {['👍', '🔥', '🚀', '❤️', '🙌', '💡', '🎉', '🧠', '✅', '✨', '👀', '💯'].map(emoji => (
                  <button 
                    key={emoji} 
                    onClick={() => { setInputMessage(prev => prev + emoji); setIsEmojiPickerOpen(false); }}
                    className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-xl transition-transform hover:scale-110"
                  >
                    {emoji}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Embed Attachment Menu Popover */}
          <AnimatePresence>
            {isEmbedMenuOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute bottom-full left-16 mb-3 bg-slate-900 border border-white/10 rounded-2xl p-4 shadow-2xl z-50 w-80 ring-1 ring-white/5 flex flex-col gap-4"
              >
                {/* Tabs */}
                <div className="flex bg-white/5 border border-white/10 p-1 rounded-xl">
                  <button 
                    onClick={() => setEmbedType('notebook')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${embedType === 'notebook' ? 'bg-indigo-500 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                  >
                    Notebooks
                  </button>
                  <button 
                    onClick={() => setEmbedType('flashcard')}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${embedType === 'flashcard' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                  >
                    AI Flashcards
                  </button>
                </div>

                {/* Items List */}
                <div className="flex flex-col gap-2 max-h-60 overflow-y-auto scrollbar-hide">
                  {(embedType === 'notebook' ? MOCK_NOTEBOOKS : MOCK_FLASHCARDS).map(item => (
                    <div 
                      key={item.id}
                      onClick={() => handleSelectEmbed(item, embedType)}
                      className="p-3 bg-white/[0.03] hover:bg-white/10 border border-white/5 hover:border-white/20 rounded-xl flex items-center justify-between cursor-pointer transition-all group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-2 rounded-lg ${embedType === 'notebook' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                          {embedType === 'notebook' ? <FileText size={16} /> : <BrainCircuit size={16} />}
                        </div>
                        <div className="min-w-0">
                          <h5 className="font-bold text-white text-xs truncate group-hover:text-indigo-400 transition-colors">{item.title}</h5>
                          <p className="text-[10px] text-slate-400 truncate">{embedType === 'notebook' ? item.snippet : `${item.count} Cards`}</p>
                        </div>
                      </div>
                      <Share2 size={14} className="text-slate-500 group-hover:text-white shrink-0 ml-2" />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Input Box */}
          <form onSubmit={handleSendMessage} className="bg-white/5 border border-white/10 rounded-2xl p-2 flex flex-col focus-within:border-indigo-500/50 focus-within:bg-white/10 transition-colors shadow-2xl">
            <input 
              type="text" 
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={`Message #${activeChannelId}...`} 
              className="w-full bg-transparent border-none text-[15px] text-white placeholder-slate-500 focus:outline-none p-3 focus:ring-0"
            />
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5 px-1">
              <div className="flex items-center gap-1 text-slate-400">
                <button 
                  type="button"
                  onClick={() => setIsEmbedMenuOpen(!isEmbedMenuOpen)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${isEmbedMenuOpen ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'hover:bg-white/10 hover:text-white'}`}
                  title="Attach Embeds"
                >
                  <Plus size={18} />
                </button>
                <button 
                  type="button"
                  onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${isEmojiPickerOpen ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'hover:bg-white/10 hover:text-white'}`}
                  title="Insert Emoji"
                >
                  <Smile size={18} />
                </button>
                <div className="w-px h-6 bg-white/10 mx-1" />
                <button 
                  type="button"
                  onClick={() => { setEmbedType('notebook'); setIsEmbedMenuOpen(true); }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 hover:text-white transition-colors" 
                  title="Embed Notebook"
                >
                  <FileText size={18} />
                </button>
                <button 
                  type="button"
                  onClick={() => { setEmbedType('flashcard'); setIsEmbedMenuOpen(true); }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 hover:text-white transition-colors" 
                  title="Embed Flashcards"
                >
                  <BrainCircuit size={18} />
                </button>
              </div>
              <button 
                type="submit" 
                disabled={!inputMessage.trim()}
                className="w-9 h-9 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:hover:bg-indigo-50 text-white flex items-center justify-center shadow-lg hover:scale-105 transition-all"
              >
                <Send size={15} className="translate-x-0.5 -translate-y-0.5" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* --- RIGHT: ACTIVE STUDY ROOM / VIDEO COLLABORATION --- */}
      <div className="w-[320px] shrink-0 bg-white/[0.02] flex flex-col relative z-10 overflow-hidden">
        {/* Room Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/5 shrink-0 bg-[#050505]">
          <div className="flex items-center gap-2 min-w-0">
            <Volume2 size={18} className={isConnected ? "text-emerald-400 animate-pulse" : "text-slate-500"} />
            <h2 className="font-bold text-white text-sm truncate">
              {isConnected ? activeRoomObj.name : 'No Active Room'}
            </h2>
          </div>
          {isConnected && (
            <span className="text-[10px] font-bold text-emerald-400 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
              Connected
            </span>
          )}
        </div>

        {/* Video Grid / Room Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
          {isConnected ? (
            <>
              {/* Local User Video Feed */}
              <div className="aspect-video w-full rounded-2xl bg-[#0a0c10] border border-emerald-500/40 overflow-hidden relative group shadow-lg shadow-emerald-500/5">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10 pointer-events-none" />
                
                {/* Camera Feed / Avatar Simulation */}
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-500/20 to-purple-500/20">
                  {isVideoOff ? (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-2xl font-black shadow-xl">
                      Y
                    </div>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/30 via-purple-600/20 to-emerald-500/20 flex items-center justify-center animate-pulse">
                      <span className="text-xs font-bold text-white/50 bg-black/40 px-3 py-1 rounded-full backdrop-blur-md">📷 Camera Active</span>
                    </div>
                  )}
                </div>

                <div className="absolute bottom-3 left-3 z-20 flex items-center gap-2">
                  <span className="text-xs font-bold text-white px-2.5 py-1 bg-black/60 rounded-xl backdrop-blur-md border border-white/10 flex items-center gap-1.5">
                    You {isMuted && <MicOff size={12} className="text-red-400" />}
                  </span>
                </div>

                {/* Interactive Room Controls Overlay */}
                <div className="absolute inset-0 z-30 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2.5 backdrop-blur-sm">
                  <button 
                    onClick={() => setIsMuted(!isMuted)} 
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-lg ${isMuted ? 'bg-red-500 text-white' : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-md'}`}
                    title={isMuted ? "Unmute Mic" : "Mute Mic"}
                  >
                    {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
                  </button>
                  <button 
                    onClick={() => setIsVideoOff(!isVideoOff)} 
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-lg ${isVideoOff ? 'bg-red-500 text-white' : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-md'}`}
                    title={isVideoOff ? "Start Video" : "Stop Video"}
                  >
                    {isVideoOff ? <VideoOff size={18} /> : <Video size={18} />}
                  </button>
                  <button 
                    onClick={() => setIsScreenSharing(!isScreenSharing)} 
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-lg ${isScreenSharing ? 'bg-blue-500 text-white' : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-md'}`}
                    title="Toggle Screen Share"
                  >
                    <MonitorUp size={18} />
                  </button>
                  <button 
                    onClick={() => setIsConnected(false)} 
                    className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-400 shadow-lg"
                    title="Disconnect"
                  >
                    <PhoneOff size={18} />
                  </button>
                </div>
              </div>

              {/* Simulated Screen Share Feed */}
              {isScreenSharing && (
                <div className="aspect-video w-full rounded-2xl bg-[#0a0c10] border-2 border-blue-500/50 overflow-hidden relative shadow-[0_0_20px_rgba(59,130,246,0.2)]">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10 pointer-events-none" />
                  <div className="absolute inset-0 bg-[#1e1f22] p-3 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="w-full h-2.5 bg-white/10 rounded" />
                      <div className="w-4/5 h-2.5 bg-white/10 rounded" />
                      <div className="w-1/2 h-2.5 bg-white/10 rounded" />
                    </div>
                    <div className="w-full h-12 bg-blue-500/20 border border-blue-500/30 rounded-xl flex items-center justify-center text-xs font-bold text-blue-400">
                      ⚡ Screen Share Feed
                    </div>
                  </div>
                  <div className="absolute top-3 right-3 z-20">
                    <span className="text-[10px] font-bold text-blue-400 px-2.5 py-1 bg-blue-500/20 border border-blue-500/30 rounded-xl backdrop-blur-md flex items-center gap-1.5">
                      <MonitorUp size={12} /> Your Screen
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 z-20">
                    <span className="text-xs font-bold text-white px-2.5 py-1 bg-black/60 rounded-xl backdrop-blur-md border border-white/10">
                      You (Screen)
                    </span>
                  </div>
                </div>
              )}

              {/* Remote Participants */}
              {activeRoomObj.users.filter(u => u !== 'You').map((userName, idx) => {
                const bgGradients = ['from-emerald-500 to-teal-600', 'from-orange-500 to-rose-600', 'from-blue-500 to-indigo-600'];
                const grad = bgGradients[idx % bgGradients.length];

                return (
                  <div key={idx} className="aspect-video w-full rounded-2xl bg-[#0a0c10] border border-white/10 overflow-hidden relative shadow-md">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10 pointer-events-none" />
                    <div className="absolute inset-0 flex items-center justify-center bg-white/[0.02]">
                      <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${grad} text-white flex items-center justify-center text-2xl font-black shadow-lg`}>
                        {userName[0]}
                      </div>
                    </div>
                    <div className="absolute bottom-3 left-3 z-20 flex items-center gap-2">
                      <span className="text-xs font-bold text-white px-2.5 py-1 bg-black/60 rounded-xl backdrop-blur-md border border-white/10">
                        {userName}
                      </span>
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center gap-4 px-4 bg-white/[0.01] border border-white/5 rounded-2xl">
              <div className="w-16 h-16 rounded-full bg-white/5 text-slate-500 flex items-center justify-center">
                <Volume2 size={28} />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm mb-1">Not Connected</h4>
                <p className="text-xs text-slate-400 leading-relaxed">Join a study room from the sidebar to collaborate with video, voice, and screen share.</p>
              </div>
              <button 
                onClick={() => handleJoinVoiceRoom(activeTeamRooms[0]?.id || 'v1')}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 hover:scale-105 transition-all"
              >
                Join {activeTeamRooms[0]?.name || 'Pomodoro Room 1'}
              </button>
            </div>
          )}
        </div>

        {/* Global Focus Timer Widget */}
        <div className="p-5 bg-gradient-to-t from-[#050505] to-transparent shrink-0">
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex flex-col items-center justify-center shadow-2xl relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <span>Community Focus Timer</span>
            </span>
            <span className={`text-3xl font-black font-mono tracking-tight ${focusMode.isRunning ? 'text-emerald-400' : 'text-white'}`}>
              {String(Math.floor(focusMode.timeLeft / 60)).padStart(2, '0')}:{String(focusMode.timeLeft % 60).padStart(2, '0')}
            </span>
            {focusMode.isRunning ? (
              <span className="text-[10px] text-emerald-400 mt-1 animate-pulse font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> Active Focus
              </span>
            ) : (
              <span className="text-[10px] text-slate-400 mt-1 font-bold">Paused</span>
            )}
          </div>
        </div>
      </div>

      {/* --- PORTALED MODALS FOR PERFECT FULL-SCREEN SIZING --- */}

      {/* Create Channel Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isCreateChannelOpen && (
            <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="font-bold text-white text-base">Create Text Channel</h3>
                  <button onClick={() => setIsCreateChannelOpen(false)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleCreateChannel} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Channel Name</label>
                    <input 
                      type="text" 
                      value={newChannelName} 
                      onChange={(e) => setNewChannelName(e.target.value)}
                      placeholder="e.g. exam-discussion"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                      required
                      autoFocus 
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button 
                      type="button" 
                      onClick={() => setIsCreateChannelOpen(false)} 
                      className="flex-1 py-3 border border-white/10 rounded-xl font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-colors text-xs"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="flex-1 py-3 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all text-xs"
                    >
                      Create Channel
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* Create Study Room Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isCreateRoomOpen && (
            <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="font-bold text-white text-base">Create Voice Study Room</h3>
                  <button onClick={() => setIsCreateRoomOpen(false)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleCreateRoom} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Room Name</label>
                    <input 
                      type="text" 
                      value={newRoomName} 
                      onChange={(e) => setNewRoomName(e.target.value)}
                      placeholder="e.g. Silent Reading Room"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                      required 
                      autoFocus
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button 
                      type="button" 
                      onClick={() => setIsCreateRoomOpen(false)} 
                      className="flex-1 py-3 border border-white/10 rounded-xl font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-colors text-xs"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-xs"
                    >
                      Create Room
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* Interactive Flashcard Practice Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {practiceDeck && (
            <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-8 max-w-xl w-full shadow-2xl flex flex-col gap-6 relative overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <BrainCircuit className="text-emerald-400" size={22} />
                    <h3 className="font-bold text-white text-base">{practiceDeck.title}</h3>
                  </div>
                  <button onClick={() => setPracticeDeck(null)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>

                {/* Flip Card Area */}
                <div 
                  onClick={() => setIsCardFlipped(!isCardFlipped)}
                  className="w-full h-64 bg-white/[0.03] hover:bg-white/[0.05] border border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all shadow-inner relative group"
                >
                  <span className="absolute top-4 right-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-white/5 px-3 py-1 rounded-full">
                    {isCardFlipped ? 'Answer' : 'Question'} (Click to Flip)
                  </span>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={isCardFlipped ? 'ans' : 'q'}
                      initial={{ rotateX: 90, opacity: 0 }}
                      animate={{ rotateX: 0, opacity: 1 }}
                      exit={{ rotateX: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col items-center justify-center gap-4"
                    >
                      <p className={`text-xl font-bold leading-relaxed ${isCardFlipped ? 'text-emerald-400' : 'text-white'}`}>
                        {isCardFlipped ? practiceDeck.cards[currentCardIndex].a : practiceDeck.cards[currentCardIndex].q}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  <div className="absolute bottom-4 left-4 text-xs text-slate-500 font-medium">
                    Card {currentCardIndex + 1} of {practiceDeck.cards.length}
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-between pt-2">
                  <button 
                    onClick={() => {
                      setCurrentCardIndex(prev => Math.max(0, prev - 1));
                      setIsCardFlipped(false);
                    }}
                    disabled={currentCardIndex === 0}
                    className="px-5 py-2.5 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5 rounded-xl font-bold text-white transition-colors flex items-center gap-2 text-xs"
                  >
                    <ChevronLeft size={16} /> Previous
                  </button>
                  <button 
                    onClick={() => setIsCardFlipped(!isCardFlipped)}
                    className="px-6 py-2.5 bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 text-emerald-400 font-bold rounded-xl transition-colors text-xs shadow"
                  >
                    {isCardFlipped ? 'Show Question' : 'Show Answer'}
                  </button>
                  <button 
                    onClick={() => {
                      if (currentCardIndex < practiceDeck.cards.length - 1) {
                        setCurrentCardIndex(prev => prev + 1);
                        setIsCardFlipped(false);
                      } else {
                        triggerToast("Deck complete! Great job!");
                        setPracticeDeck(null);
                      }
                    }}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2 text-xs"
                  >
                    {currentCardIndex === practiceDeck.cards.length - 1 ? 'Finish' : 'Next'} <ChevronRight size={16} />
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* Notebook Preview Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {previewNote && (
            <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-8 max-w-2xl w-full max-h-[80vh] shadow-2xl flex flex-col gap-6 relative overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl shrink-0">
                      <FileText size={20} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-white text-base truncate">{previewNote.title}</h3>
                      <p className="text-xs text-slate-400">Shared by {previewNote.sender}</p>
                    </div>
                  </div>
                  <button onClick={() => setPreviewNote(null)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-slate-300 text-sm leading-relaxed scrollbar-hide">
                  <div className="p-6 bg-white/[0.02] border border-white/5 rounded-2xl whitespace-pre-wrap font-serif text-base leading-loose">
                    {previewNote.content || previewNote.snippet}
                  </div>
                </div>

                <div className="flex justify-end pt-2 border-t border-white/10 shrink-0">
                  <button 
                    onClick={() => setPreviewNote(null)}
                    className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all text-xs"
                  >
                    Close Preview
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* Create New Team Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isCreateTeamOpen && (
            <div className="fixed inset-0 z-[700] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <Users size={20} className="text-indigo-400" /> Create New Community Team
                  </h3>
                  <button onClick={() => setIsCreateTeamOpen(false)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-300">Team Name</label>
                    <input 
                      type="text" 
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      placeholder="e.g., Organic Chemistry, Hackathon Crew..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 transition-colors shadow-inner"
                      autoFocus
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-300">Team Emoji Icon</label>
                    <input 
                      type="text" 
                      value={newTeamIcon}
                      onChange={(e) => setNewTeamIcon(e.target.value)}
                      placeholder="e.g., 🧪, 🚀, 📚"
                      maxLength={2}
                      className="w-16 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-base text-center text-white focus:outline-none focus:border-indigo-500/50 transition-colors shadow-inner"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-300">Description</label>
                    <textarea 
                      value={newTeamDesc}
                      onChange={(e) => setNewTeamDesc(e.target.value)}
                      placeholder="What is this team about?"
                      rows={2}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 transition-colors shadow-inner resize-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
                  <button 
                    onClick={() => setIsCreateTeamOpen(false)}
                    className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all text-xs"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      if (newTeamName.trim()) {
                        const newTeamId = `team-${Date.now()}`;
                        setTeams(prev => [...prev, {
                          id: newTeamId,
                          name: newTeamName.trim(),
                          icon: newTeamIcon || '🚀',
                          unread: false,
                          desc: newTeamDesc.trim() || 'Community study group'
                        }]);
                        setChannels(prev => ({
                          ...prev,
                          [newTeamId]: [
                            { id: 'general', name: 'general', type: 'text' },
                            { id: 'resources', name: 'resources', type: 'text' }
                          ]
                        }));
                        setVoiceRooms(prev => ({
                          ...prev,
                          [newTeamId]: [
                            { id: `v-${Date.now()}`, name: 'Lounge', users: [] }
                          ]
                        }));
                        setActiveTeamId(newTeamId);
                        setActiveChannelId('general');
                        setNewTeamName('');
                        setNewTeamDesc('');
                        setIsCreateTeamOpen(false);
                        triggerToast("New community team created successfully!");
                      }
                    }}
                    disabled={!newTeamName.trim()}
                    className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all text-xs"
                  >
                    Create Team
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* Modern Toast Notification */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="fixed bottom-8 right-8 z-[800] bg-slate-900/95 backdrop-blur-xl border border-indigo-500/30 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 ring-1 ring-white/10"
            >
              <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 shadow-inner">
                <Sparkles size={16} />
              </div>
              <span className="text-xs font-bold text-white">{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

    </motion.div>
  );
}
