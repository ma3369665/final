import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Bell, FolderOpen, Calendar as CalendarIcon, MessageSquare, 
  Users, Send, FileText, Download, MoreVertical, Plus, Trash2, Eye, UserPlus,
  Link as LinkIcon, Check, Copy, Shield, Clock, Mic
} from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';
import useCommunityStore from '../../store/useCommunityStore';
import StudentGradesModal from './StudentGradesModal';
import AssistantPermissionsModal from './AssistantPermissionsModal';
import { MediaViewerModal, VoicePlayer, VoiceRecorder } from '../shared/ChatMediaComponents';

export default function SpaceDetailsModal({ space, onClose }) {
  const { environment, calendarEvents, addCalendarEvent } = useStudyStore();
  const { 
    members, assignments, inviteMember, removeMember,
    announcements, resources, chatMessages,
    addAnnouncement, addResource, addChatMessage
  } = useGrowthHubStore();
  const isDark = environment.isDarkMode;

  const spaceMembers = members.filter(m => m.spaceId === space.id);
  const spaceAssignments = assignments.filter(a => a.spaceId === space.id);
  const spaceAnnouncements = announcements.filter(a => a.spaceId === space.id);
  const spaceResources = resources.filter(r => r.spaceId === space.id);
  const spaceChatMessages = chatMessages.filter(c => c.spaceId === space.id);
  
  const [activeTab, setActiveTab] = useState('announcements');
  const [chatInput, setChatInput] = useState('');
  const [announcementInput, setAnnouncementInput] = useState('');
  const [showInviteUI, setShowInviteUI] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState('student');
  const [showEventUI, setShowEventUI] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0]);
  const [eventTime, setEventTime] = useState('10:00 AM');
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedAssistant, setSelectedAssistant] = useState(null);
  const [copied, setCopied] = useState(false);
  const [activeResource, setActiveResource] = useState(null);
  
  const [isRecordingAnnouncement, setIsRecordingAnnouncement] = useState(false);
  const [isRecordingChat, setIsRecordingChat] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://growgress.com/join/${space.id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePostAnnouncement = () => {
    if (announcementInput.trim()) {
      addAnnouncement(space.id, announcementInput.trim(), space.role === 'advisor' ? 'Advisor' : 'Student');
      setAnnouncementInput('');
    }
  };

  const handlePostVoiceAnnouncement = (text, duration, audioUrl) => {
    addAnnouncement(space.id, text, space.role === 'advisor' ? 'Advisor' : 'Student', { type: 'voice', duration, audioUrl });
    setIsRecordingAnnouncement(false);
  };

  const handleSendChat = () => {
    if (chatInput.trim()) {
      addChatMessage(space.id, chatInput.trim(), space.role === 'advisor' ? 'Advisor' : 'Student', space.role === 'advisor');
      setChatInput('');
    }
  };

  const handleSendVoiceChat = (text, duration, audioUrl) => {
    addChatMessage(space.id, text, space.role === 'advisor' ? 'Advisor' : 'Student', space.role === 'advisor', { type: 'voice', duration, audioUrl });
    setIsRecordingChat(false);
  };

  const handleUploadResource = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const type = file.name.split('.').pop().toLowerCase() || 'file';
      const sizeStr = (file.size / 1024 / 1024).toFixed(2) + ' MB';
      const url = URL.createObjectURL(file);
      addResource(space.id, file.name, type, sizeStr, url);
    }
  };

  const handleDownloadResource = (resource) => {
    const content = `Mock content for ${resource.name}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = resource.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAddEvent = () => {
    if (eventTitle.trim() && eventDate && eventTime) {
      let formattedTime = '10:00';
      const timeMatch = eventTime.match(/(\d+):(\d+)\s*(AM|PM)?/i);
      if (timeMatch) {
        let [_, hours, mins, modifier] = timeMatch;
        hours = parseInt(hours, 10);
        if (modifier && modifier.toUpperCase() === 'PM' && hours < 12) hours += 12;
        if (modifier && modifier.toUpperCase() === 'AM' && hours === 12) hours = 0;
        formattedTime = `${hours.toString().padStart(2, '0')}:${mins.padStart(2, '0')}`;
      }
      
      const dateObj = new Date(`${eventDate}T${formattedTime}`);
      addCalendarEvent({
        title: eventTitle.trim(),
        date: dateObj.toISOString(),
        type: 'Space Event'
      });
      useCommunityStore.getState().addNotification(`New event scheduled in ${space.name}: ${eventTitle.trim()}`, 'info');
      setEventTitle('');
      setEventTime('10:00 AM');
      setShowEventUI(false);
    }
  };

  const commonTimes = [
    '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
    '11:00 AM', '11:30 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM',
    '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'
  ];

  const quickDates = [
    { label: 'Today', value: new Date().toISOString().split('T')[0] },
    { label: 'Tomorrow', value: new Date(Date.now() + 86400000).toISOString().split('T')[0] },
    { label: 'In 3 Days', value: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0] },
    { label: 'Next Week', value: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0] },
  ];

  const handleInvite = () => {
    if (inviteName.trim()) {
      inviteMember(space.id, inviteName.trim(), inviteRole);
      setInviteName('');
      setShowInviteUI(false);
    }
  };

  const getMemberAnalytics = (memberId) => {
    const memberAssignments = spaceAssignments.filter(a => a.submissions?.some(s => s.memberId === memberId));
    const completedAssignments = memberAssignments.filter(a => {
      const sub = a.submissions.find(s => s.memberId === memberId);
      return sub && sub.status === 'completed';
    });
    
    const totalXp = completedAssignments.reduce((sum, a) => sum + a.xp, 0);
    const completionRate = memberAssignments.length > 0 
      ? Math.round((completedAssignments.length / memberAssignments.length) * 100) 
      : 0;

    return { totalXp, completionRate };
  };

  if (!space) return null;

  const tabs = [
    { id: 'announcements', label: 'Announcements', icon: Bell },
    { id: 'resources', label: 'Resources', icon: FolderOpen },
    { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
  ];

  if (space.role === 'advisor') {
    tabs.push({ id: 'members', label: 'Members', icon: Users });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={`w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden rounded-2xl shadow-2xl border ${
          isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div className={`p-6 border-b flex flex-col gap-4 relative shrink-0 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-blue-500" />
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                  isDark ? 'bg-white/10 text-white/70' : 'bg-slate-200 text-slate-600'
                }`}>
                  {space.role === 'advisor' ? 'Managing' : 'Member'}
                </span>
                <span className="flex items-center gap-1 text-xs font-bold text-slate-500">
                  <Users size={12} /> {space.members || 24} members
                </span>
              </div>
              <h2 className="text-3xl font-black">{space.name}</h2>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-black/10 hover:bg-black/20 transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all whitespace-nowrap ${
                    isActive 
                      ? (isDark ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30' : 'bg-emerald-50 text-emerald-600 border border-emerald-200')
                      : (isDark ? 'text-slate-400 hover:bg-white/5 border border-transparent' : 'text-slate-500 hover:bg-slate-50 border border-transparent')
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className={`flex-1 overflow-y-auto p-6 ${isDark ? 'bg-black/20' : 'bg-slate-50/50'}`}>
          <AnimatePresence mode="wait">
            
            {/* Announcements Tab */}
            {activeTab === 'announcements' && (
              <motion.div key="announcements" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4 max-w-3xl mx-auto">
                {space.role === 'advisor' && (
                  <div className={`p-4 rounded-xl border flex gap-3 ${isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
                    <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
                      <span className="text-white font-bold">A</span>
                    </div>
                    <div className="flex-1 flex flex-col">
                      {isRecordingAnnouncement ? (
                        <VoiceRecorder 
                          isDark={isDark} 
                          onCancel={() => setIsRecordingAnnouncement(false)} 
                          onSend={handlePostVoiceAnnouncement} 
                        />
                      ) : (
                        <div className="flex items-center gap-2">
                          <textarea 
                            placeholder="Post a new announcement to the space..." 
                            value={announcementInput}
                            onChange={(e) => setAnnouncementInput(e.target.value)}
                            className="w-full bg-transparent outline-none resize-none text-sm min-h-[40px] pt-2" 
                            rows={1} 
                          />
                          <button 
                            onClick={() => setIsRecordingAnnouncement(true)}
                            className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-800'}`}
                          >
                            <Mic size={18} />
                          </button>
                        </div>
                      )}
                      {!isRecordingAnnouncement && (
                        <div className="flex justify-end mt-2">
                          <button 
                            onClick={handlePostAnnouncement}
                            disabled={!announcementInput.trim()}
                            className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-sm transition-colors"
                          >
                            Post
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {spaceAnnouncements.length > 0 ? spaceAnnouncements.map(ann => (
                  <div key={ann.id} className={`p-5 rounded-xl border ${isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center font-bold">
                          {ann.author[0]}
                        </div>
                        <div>
                          <p className="font-bold text-sm">{ann.author}</p>
                          <p className="text-xs opacity-50">{ann.date}</p>
                        </div>
                      </div>
                      {space.role === 'advisor' && <button className="p-1 opacity-50 hover:opacity-100"><MoreVertical size={16} /></button>}
                    </div>
                    {ann.type === 'voice' ? (
                      <VoicePlayer isDark={isDark} duration={ann.duration} audioUrl={ann.audioUrl} />
                    ) : (
                      <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{ann.text}</p>
                    )}
                  </div>
                )) : (
                  <div className="text-center py-8 opacity-50 text-sm">No announcements yet.</div>
                )}
              </motion.div>
            )}

            {/* Resources Tab */}
            {activeTab === 'resources' && (
              <motion.div key="resources" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4 max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold">Shared Files & Links</h3>
                  {space.role === 'advisor' && (
                    <label className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/20 text-emerald-500 hover:bg-emerald-500/30 transition-colors rounded-lg text-sm font-bold cursor-pointer">
                      <Plus size={16} /> Upload Resource
                      <input type="file" className="hidden" onChange={handleUploadResource} />
                    </label>
                  )}
                </div>
                {spaceResources.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {spaceResources.map(res => (
                      <div 
                        key={res.id} 
                        onClick={() => setActiveResource(res)}
                        className={`p-4 rounded-xl border flex flex-col gap-4 group cursor-pointer transition-all ${
                          isDark ? 'bg-slate-900 border-white/10 hover:border-emerald-500/50' : 'bg-white border-slate-200 hover:border-emerald-400'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className={`p-3 rounded-lg ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
                            <FileText size={24} className="text-blue-500" />
                          </div>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownloadResource(res);
                            }}
                            className="p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity bg-emerald-500 text-white"
                          >
                            <Download size={16} />
                          </button>
                        </div>
                        <div>
                          <h4 className="font-bold text-sm truncate">{res.name}</h4>
                          <p className="text-xs opacity-50 mt-1 uppercase">{res.type} • {res.size}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 opacity-50 text-sm">No resources shared yet.</div>
                )}
              </motion.div>
            )}

            {/* Chat Tab */}
            {activeTab === 'chat' && (
              <motion.div key="chat" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-full max-w-3xl mx-auto flex flex-col bg-inherit rounded-xl border border-inherit shadow-sm overflow-hidden">
                <div className={`flex-1 p-4 overflow-y-auto flex flex-col gap-4 ${isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
                  <div className="text-center my-4 text-xs font-bold uppercase tracking-widest opacity-30">Beginning of chat</div>
                  {spaceChatMessages.map(msg => (
                    <div key={msg.id} className="flex flex-col">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className={`text-xs font-bold ${msg.isAdvisor ? 'text-emerald-500' : (isDark ? 'text-slate-300' : 'text-slate-700')}`}>
                          {msg.sender}
                        </span>
                        <span className="text-[10px] opacity-40">{msg.time}</span>
                      </div>
                      <div className={`w-fit max-w-[85%] p-3 rounded-2xl text-sm ${
                        msg.isAdvisor 
                          ? (isDark ? 'bg-emerald-500/20 text-emerald-100' : 'bg-emerald-100 text-emerald-900')
                          : (isDark ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-800')
                      } rounded-tl-sm`}>
                        {msg.type === 'voice' ? (
                          <VoicePlayer isDark={msg.isAdvisor ? isDark : isDark} duration={msg.duration} audioUrl={msg.audioUrl} />
                        ) : (
                          msg.text
                        )}
                      </div>
                    </div>
                  ))}
                  {spaceChatMessages.length === 0 && (
                    <div className="flex-1 flex items-center justify-center opacity-50 text-sm">Be the first to send a message!</div>
                  )}
                </div>
                <div className={`p-4 border-t flex items-center gap-2 ${isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
                  {isRecordingChat ? (
                    <VoiceRecorder 
                      isDark={isDark} 
                      onCancel={() => setIsRecordingChat(false)} 
                      onSend={handleSendVoiceChat} 
                    />
                  ) : (
                    <>
                      <input 
                        type="text"
                        placeholder="Message the space..."
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                        className={`flex-1 px-4 py-2.5 rounded-xl text-sm outline-none border transition-colors ${
                          isDark ? 'bg-black/50 border-white/10 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 focus:border-emerald-500'
                        }`}
                      />
                      <button 
                        onClick={() => setIsRecordingChat(true)}
                        className={`p-3 rounded-xl transition-colors ${isDark ? 'bg-white/5 hover:bg-white/10 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
                      >
                        <Mic size={18} />
                      </button>
                      <button 
                        onClick={handleSendChat}
                        disabled={!chatInput.trim()}
                        className="p-3 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-50 transition-colors"
                      >
                        <Send size={18} />
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            )}

            {/* Calendar Tab */}
            {activeTab === 'calendar' && (
              <motion.div key="calendar" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-4xl mx-auto space-y-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold">Upcoming Events</h3>
                  <div className="flex gap-2">
                    {showEventUI && (
                      <div className="flex items-center gap-2">
                        <input 
                          type="text" 
                          placeholder="Event Title..." 
                          value={eventTitle}
                          onChange={e => setEventTitle(e.target.value)}
                          className={`px-3 py-1.5 rounded-lg text-sm border outline-none ${isDark ? 'bg-black/50 border-white/10 text-white' : 'bg-slate-50 border-slate-200'}`}
                        />
                        <div className="relative">
                          <div className={`relative flex items-center gap-2 px-3 py-1.5 rounded-lg border focus-within:ring-2 focus-within:ring-emerald-500/50 transition-all ${isDark ? 'bg-black/50 border-white/10 text-white' : 'bg-slate-50 border-slate-200'}`}>
                            <CalendarIcon size={14} className="opacity-50 text-emerald-500" />
                            <input 
                              type="text" 
                              value={eventDate}
                              onChange={e => setEventDate(e.target.value)}
                              onFocus={() => setShowDateDropdown(true)}
                              onBlur={() => setTimeout(() => setShowDateDropdown(false), 200)}
                              placeholder="YYYY-MM-DD"
                              className="bg-transparent outline-none text-sm w-[110px] font-medium"
                            />
                          </div>
                          
                          <AnimatePresence>
                            {showDateDropdown && (
                              <motion.div 
                                initial={{ opacity: 0, y: 5, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 5, scale: 0.95 }}
                                className={`absolute top-full left-0 mt-2 w-48 p-2 rounded-xl border shadow-xl z-50 flex flex-col gap-1 ${
                                  isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-slate-200'
                                }`}
                              >
                                {quickDates.map(qd => (
                                  <button
                                    key={qd.label}
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      setEventDate(qd.value);
                                      setShowDateDropdown(false);
                                    }}
                                    className={`px-3 py-2 rounded-lg text-sm font-bold text-left transition-colors flex justify-between items-center ${
                                      eventDate === qd.value
                                        ? 'bg-emerald-500 text-white'
                                        : isDark ? 'hover:bg-white/10 text-slate-300' : 'hover:bg-slate-100 text-slate-700'
                                    }`}
                                  >
                                    {qd.label}
                                    <span className="opacity-50 text-xs font-normal">{new Date(qd.value).getDate()} {new Date(qd.value).toLocaleString('default', { month: 'short' })}</span>
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        <div className="relative">
                          <div className={`relative flex items-center gap-2 px-3 py-1.5 rounded-lg border focus-within:ring-2 focus-within:ring-emerald-500/50 transition-all ${isDark ? 'bg-black/50 border-white/10 text-white' : 'bg-slate-50 border-slate-200'}`}>
                            <Clock size={14} className="opacity-50 text-emerald-500" />
                            <input 
                              type="text" 
                              value={eventTime}
                              onChange={e => setEventTime(e.target.value)}
                              onFocus={() => setShowTimeDropdown(true)}
                              onBlur={() => setTimeout(() => setShowTimeDropdown(false), 200)}
                              placeholder="10:00 AM"
                              className="bg-transparent outline-none text-sm w-[90px] font-medium"
                            />
                          </div>

                          <AnimatePresence>
                            {showTimeDropdown && (
                              <motion.div 
                                initial={{ opacity: 0, y: 5, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 5, scale: 0.95 }}
                                className={`absolute top-full left-0 mt-2 w-48 p-2 rounded-xl border shadow-xl z-50 grid grid-cols-2 gap-1 max-h-48 overflow-y-auto ${
                                  isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-slate-200'
                                }`}
                              >
                                {commonTimes.map(time => (
                                  <button
                                    key={time}
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      setEventTime(time);
                                      setShowTimeDropdown(false);
                                    }}
                                    className={`px-2 py-1.5 rounded-lg text-sm font-bold text-center transition-colors ${
                                      eventTime === time
                                        ? 'bg-emerald-500 text-white'
                                        : isDark ? 'hover:bg-white/10 text-slate-300' : 'hover:bg-slate-100 text-slate-700'
                                    }`}
                                  >
                                    {time}
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                        <button onClick={handleAddEvent} className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-bold shadow transition-colors">
                          Add
                        </button>
                        <button onClick={() => setShowEventUI(false)} className="p-1.5 rounded-lg hover:bg-black/10">
                          <X size={16} />
                        </button>
                      </div>
                    )}
                    
                    {!showEventUI && space.role === 'advisor' && (
                      <button onClick={() => setShowEventUI(true)} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/20 text-emerald-500 hover:bg-emerald-500/30 transition-colors rounded-lg text-sm font-bold">
                        <Plus size={16} /> Add Event
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {calendarEvents.length > 0 ? calendarEvents.slice(0, 6).map((event, i) => {
                    const d = new Date(event.date);
                    const month = d.toLocaleString('default', { month: 'short' });
                    const day = d.getDate();
                    const timeString = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    return (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        key={event.id} 
                        className={`flex items-stretch rounded-2xl border overflow-hidden transition-all group cursor-pointer ${
                          isDark ? 'bg-slate-900/50 border-white/10 hover:border-emerald-500/50 hover:bg-slate-800 shadow-sm' : 'bg-white border-slate-200 hover:border-emerald-400 hover:bg-slate-50 hover:shadow-lg'
                        }`}
                      >
                        {/* Date Block */}
                        <div className={`w-20 shrink-0 flex flex-col items-center justify-center border-r transition-colors ${
                          isDark ? 'bg-black/40 border-white/10 group-hover:bg-emerald-500/20' : 'bg-slate-100 border-slate-200 group-hover:bg-emerald-50'
                        }`}>
                          <span className={`text-xs font-black uppercase tracking-widest ${isDark ? 'text-emerald-500' : 'text-emerald-600'}`}>{month}</span>
                          <span className="text-2xl font-black">{day}</span>
                        </div>
                        {/* Content */}
                        <div className="p-4 flex-1 flex flex-col justify-center overflow-hidden">
                          <h4 className="font-bold text-base mb-1 truncate group-hover:text-emerald-500 transition-colors">{event.title}</h4>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider truncate ${
                              isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-200 text-slate-600'
                            }`}>{event.type}</span>
                            <span className={`text-xs font-medium flex items-center gap-1 whitespace-nowrap ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              <Clock size={12} /> {timeString}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  }) : (
                    <div className="col-span-full py-12 text-center opacity-50 border-2 border-dashed rounded-2xl border-inherit">No upcoming events scheduled.</div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'members' && (
              <motion.div key="members" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-4xl mx-auto space-y-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="font-bold">Member Management</h3>
                    <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Track progress and manage access for all {spaceMembers.length} members.</p>
                  </div>
                  
                  <div className="flex gap-2">
                    {showInviteUI && (
                      <div className="flex flex-col gap-3 items-end">
                        <div className="flex items-center gap-2">
                          <input 
                            type="text" 
                            placeholder="User Name..." 
                            value={inviteName}
                            onChange={e => setInviteName(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleInvite()}
                            className={`px-3 py-1.5 rounded-lg text-sm border outline-none ${isDark ? 'bg-black/50 border-white/10 text-white' : 'bg-slate-50 border-slate-200'}`}
                          />
                          <div className={`flex items-center p-0.5 rounded-lg border ${isDark ? 'bg-black/50 border-white/10' : 'bg-slate-100 border-slate-200'}`}>
                            <button
                              onClick={() => setInviteRole('student')}
                              className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                                inviteRole === 'student'
                                  ? (isDark ? 'bg-slate-800 text-emerald-400 shadow' : 'bg-white text-emerald-600 shadow-sm')
                                  : 'opacity-50 hover:opacity-100'
                              }`}
                            >
                              Student
                            </button>
                            <button
                              onClick={() => setInviteRole('assistant')}
                              className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                                inviteRole === 'assistant'
                                  ? (isDark ? 'bg-slate-800 text-blue-400 shadow' : 'bg-white text-blue-600 shadow-sm')
                                  : 'opacity-50 hover:opacity-100'
                              }`}
                            >
                              Assistant
                            </button>
                          </div>
                          <button onClick={handleInvite} className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-bold shadow">
                            Add
                          </button>
                          <button onClick={() => setShowInviteUI(false)} className="p-1.5 rounded-lg hover:bg-black/10">
                            <X size={16} />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Or share link:</span>
                          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${isDark ? 'bg-black/50 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                            <LinkIcon size={14} className="text-emerald-500" />
                            <span className="text-xs font-mono opacity-70">growgress.com/join/{space.id}</span>
                            <button onClick={handleCopyLink} className="p-1 rounded hover:bg-emerald-500/20 text-emerald-500 ml-2 transition-colors">
                              {copied ? <Check size={14} /> : <Copy size={14} />}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {!showInviteUI && (
                      <button onClick={() => setShowInviteUI(true)} className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-bold shadow transition-colors">
                        <UserPlus size={16} /> Invite Members
                      </button>
                    )}
                  </div>
                </div>

                <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-white/10 bg-slate-900/50' : 'border-slate-200 bg-white'}`}>
                  <table className="w-full text-left">
                    <thead className={`border-b ${isDark ? 'border-white/10 bg-black/20' : 'border-slate-200 bg-slate-50'}`}>
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold tracking-wider uppercase opacity-70">Student</th>
                        <th className="px-6 py-4 text-xs font-bold tracking-wider uppercase opacity-70">Role</th>
                        <th className="px-6 py-4 text-xs font-bold tracking-wider uppercase opacity-70">Progress</th>
                        <th className="px-6 py-4 text-xs font-bold tracking-wider uppercase opacity-70">Total XP</th>
                        <th className="px-6 py-4 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-inherit">
                      {spaceMembers.length > 0 ? spaceMembers.map(member => {
                        const { totalXp, completionRate } = getMemberAnalytics(member.id);
                        return (
                          <tr key={member.id} className={`transition-colors ${isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'}`}>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center font-bold text-xs shrink-0">
                                  {member.name[0]}
                                </div>
                                <span className="font-bold text-sm">{member.name}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                                {member.role}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              {member.role === 'student' ? (
                                <div className="flex items-center gap-3">
                                  <div className={`flex-1 h-2 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                                    <div 
                                      className={`h-full rounded-full ${completionRate > 80 ? 'bg-emerald-500' : completionRate > 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                                      style={{ width: `${completionRate}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-bold opacity-70 w-8">{completionRate}%</span>
                                </div>
                              ) : (
                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>Staff</span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              {member.role === 'student' ? (
                                <span className="font-bold text-emerald-500 text-sm">+{totalXp}</span>
                              ) : (
                                <span className="font-bold text-slate-500 text-sm">N/A</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {member.role === 'student' ? (
                                  <button 
                                    onClick={() => setSelectedStudent(member)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 font-bold text-xs transition-colors"
                                  >
                                    <Eye size={14} /> Grades
                                  </button>
                                ) : (
                                  <button 
                                    onClick={() => setSelectedAssistant(member)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 font-bold text-xs transition-colors"
                                  >
                                    <Shield size={14} /> Permissions
                                  </button>
                                )}
                                <button 
                                  onClick={() => removeMember(member.id)}
                                  className="p-1.5 rounded text-red-500/50 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                                  title="Remove Member"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      }) : (
                        <tr><td colSpan="5" className="px-6 py-8 text-center opacity-50">No members currently in this space.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>

      <AnimatePresence>
        {selectedStudent && (
          <StudentGradesModal 
            student={selectedStudent} 
            space={space} 
            onClose={() => setSelectedStudent(null)} 
          />
        )}
        {selectedAssistant && (
          <AssistantPermissionsModal 
            assistant={members.find(m => m.id === selectedAssistant.id)} 
            space={space} 
            onClose={() => setSelectedAssistant(null)} 
          />
        )}
        {activeResource && (
          <MediaViewerModal resource={activeResource} isDark={isDark} onClose={() => setActiveResource(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
