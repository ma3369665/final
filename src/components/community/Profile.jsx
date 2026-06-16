import React, { useState } from 'react';
import { Settings, BarChart2, Zap, Clock, Gamepad2, ShieldCheck, Target, Flame, MapPin, Mail, Globe, Code, MessageCircle, X, Camera, Check, Link as LinkIcon, Image as ImageIcon, Video, Smile, MoreHorizontal, UserPlus, Edit3, Briefcase, LayoutGrid, UserCircle, Users } from 'lucide-react';
import useCommunityStore from '../../store/useCommunityStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useStudyStore } from '../../store/useStudyStore';
import { useGamificationStore } from '../../store/useGamificationStore';
import { motion, AnimatePresence } from 'framer-motion';

const CHART_DATA = [
  { day: 'Mon', hours: 2.5 },
  { day: 'Tue', hours: 3.8 },
  { day: 'Wed', hours: 1.5 },
  { day: 'Thu', hours: 4.2 },
  { day: 'Fri', hours: 5.0 },
  { day: 'Sat', hours: 2.1 },
  { day: 'Sun', hours: 1.2 },
];

export default function Profile() {
  const { currentUser, posts, dailyGamePlays, updateUser: updateCommunityUser } = useCommunityStore();
  const { user, updateUser: updateAuthUser } = useAuthStore();
  const { focusMode } = useStudyStore();
  const { level, streak } = useGamificationStore();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('Posts');

  const handleShare = () => {
    navigator.clipboard.writeText(`https://growgress.io/u/${currentUser.handle}`);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'profile') updateAuthUser({ profileImage: reader.result });
        if (type === 'cover') updateAuthUser({ coverImage: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };
  const [formData, setFormData] = useState({
    name: user?.name || currentUser.name || '',
    handle: user?.handle || currentUser.handle || '',
    location: user?.location || currentUser.location || '',
    bio: user?.bio || currentUser.bio || '',
    profileImage: user?.profileImage || currentUser.profileImage || '',
    coverImage: user?.coverImage || currentUser.coverImage || '',
    contactInfo: {
      email: user?.email || currentUser.contactInfo?.email || '',
      website: user?.contactInfo?.website || currentUser.contactInfo?.website || '',
      github: user?.contactInfo?.github || currentUser.contactInfo?.github || '',
      twitter: user?.contactInfo?.twitter || currentUser.contactInfo?.twitter || ''
    }
  });

  const handleSave = () => {
    updateAuthUser(formData);
    setIsEditing(false);
  };

  const handleContactChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        [field]: value
      }
    }));
  };

  const handleFormImageUpload = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, [field]: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };
  
  const myPosts = posts.filter(p => p.author.id === currentUser.id);
  const totalFocusMinutes = focusMode.history.filter(h => h.type === 'work').reduce((acc, curr) => acc + curr.duration, 0) / 60;
  const totalHours = (totalFocusMinutes / 60).toFixed(1);
  const maxHours = Math.max(...CHART_DATA.map(d => d.hours));

  return (
    <div className="w-full h-full flex flex-col pb-20 overflow-y-auto">
      
      {/* Profile Header Container */}
      <div className="bg-[#0e1115] shadow-sm w-full">
        <div className="max-w-5xl mx-auto relative px-0 lg:px-4">
          
          {/* Cover Photo */}
          <label className="h-64 sm:h-[350px] relative overflow-hidden block cursor-pointer group/banner rounded-b-xl border border-white/5 border-t-0">
             <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, 'cover')} accept="image/*" />
             {user?.coverImage || currentUser.coverImage ? (
                <img src={user?.coverImage || currentUser.coverImage} alt="Cover" className="w-full h-full object-cover group-hover/banner:opacity-90 transition-opacity" />
             ) : (
               <div className="absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-900"></div>
             )}
             <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/banner:opacity-100 transition-opacity flex items-end justify-end p-4">
               <div className="flex items-center gap-2 text-white font-bold bg-black/60 px-4 py-2 rounded-lg backdrop-blur-md text-sm">
                 <Camera size={16} /> Edit cover photo
               </div>
             </div>
          </label>
          
          {/* Profile Info Section */}
          <div className="px-6 pb-4 relative flex flex-col md:flex-row items-center md:items-end justify-between -mt-20 md:-mt-8 gap-4">
            
            <div className="flex flex-col md:flex-row items-center md:items-end gap-4 md:gap-6 w-full">
               {/* Avatar */}
               <label className="w-40 h-40 rounded-full relative shrink-0 group border-4 border-[#0e1115] bg-[#0a0c10] overflow-hidden cursor-pointer block shadow-lg">
                  <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, 'profile')} accept="image/*" />
                  {user?.profileImage || currentUser.profileImage ? (
                    <img src={user?.profileImage || currentUser.profileImage} alt="Profile" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-5xl font-bold text-white group-hover:scale-105 transition-transform duration-300">
                      {currentUser.name?.[0] || 'U'}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                    <Camera size={28} className="text-white" />
                  </div>
               </label>
               
               {/* Name & Friends */}
               <div className="flex-1 text-center md:text-left mb-2 md:mb-4">
                 <h1 className="text-3xl font-bold text-white tracking-tight flex items-center justify-center md:justify-start gap-2">
                   {currentUser.name}
                 </h1>
                 <div className="text-slate-400 text-[15px] font-medium mt-1">
                   1.2K friends
                 </div>
                 {/* Visual mutual friends avatars placeholder */}
                 <div className="flex items-center justify-center md:justify-start mt-2">
                   {[1,2,3,4].map(i => (
                     <div key={i} className="w-8 h-8 rounded-full bg-slate-800 border-2 border-[#0e1115] -ml-2 first:ml-0 z-10" style={{ zIndex: 10 - i }}></div>
                   ))}
                 </div>
               </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 mb-2 md:mb-4 shrink-0">
               <button className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg font-bold transition-all text-[15px] flex items-center justify-center gap-2">
                  <UserPlus size={18} /> Add Friend
               </button>
               <button className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-bold transition-all text-[15px] flex items-center justify-center gap-2">
                  <MessageCircle size={18} /> Message
               </button>
               <button onClick={() => setIsEditing(true)} className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-bold transition-all">
                  <Edit3 size={18} />
               </button>
            </div>
          </div>

          {/* Floating Navigation Tabs (Segmented Control) */}
          <div className="flex justify-center -mb-8 relative z-20 mt-4 md:mt-0 pb-6 pointer-events-none">
             <div className="flex items-center gap-1 md:gap-2 bg-[#0a0c10]/80 backdrop-blur-2xl p-1.5 rounded-[2rem] border border-white/10 shadow-2xl overflow-x-auto custom-scrollbar pointer-events-auto max-w-full">
               {[
                 { id: 'Posts', icon: LayoutGrid },
                 { id: 'About', icon: UserCircle },
                 { id: 'Friends', icon: Users },
                 { id: 'Photos', icon: ImageIcon },
                 { id: 'Videos', icon: Video }
               ].map((tab) => {
                 const isActive = activeTab === tab.id;
                 const Icon = tab.icon;
                 
                 return (
                   <button 
                     key={tab.id} 
                     onClick={() => setActiveTab(tab.id)}
                     className={`relative px-4 md:px-6 py-2.5 md:py-3 font-bold text-[14px] md:text-[15px] rounded-[1.5rem] flex-shrink-0 z-10 group outline-none ${
                       isActive ? 'text-white drop-shadow-md' : 'text-slate-400'
                     }`}
                   >
                     {/* Active Background Pill */}
                     {isActive && (
                       <motion.div
                         layoutId="floatingProfileTab"
                         className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[1.5rem] shadow-[0_4px_20px_rgba(99,102,241,0.4)]"
                         initial={false}
                         transition={{ type: "spring", stiffness: 400, damping: 25, mass: 0.8 }}
                       />
                     )}
                     
                     {/* Text and Icon Container */}
                     <motion.div 
                       className="relative z-10 flex items-center justify-center gap-2"
                       animate={{ y: isActive ? 0 : 0 }}
                       whileHover={{ y: isActive ? 0 : -2 }}
                       transition={{ type: "spring", stiffness: 400, damping: 25 }}
                     >
                       <Icon size={16} className={isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300 transition-colors"} />
                       <span className={!isActive ? "group-hover:text-slate-200 transition-colors" : ""}>{tab.id}</span>
                     </motion.div>
                   </button>
                 );
               })}
             </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto w-full mt-4 px-4 relative min-h-[500px]">
        <AnimatePresence mode="wait">
          {activeTab === 'Posts' && (
            <motion.div 
              key="posts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4"
            >
        
        {/* Left Column: Contact & Stats */}
        <div className="lg:col-span-1 space-y-6">
           
           {/* Intro Card */}
           <div className="bg-[#0e1115] rounded-xl border border-white/5 p-4 shadow-sm">
             <h2 className="text-[20px] font-bold text-white mb-3">Intro</h2>
             {currentUser.bio && (
               <div className="text-center pb-4 mb-4 border-b border-white/5">
                 <span className="text-[15px] text-slate-300">{currentUser.bio}</span>
               </div>
             )}
             
             <div className="flex flex-col gap-4 mb-4">
               <div className="flex items-center gap-3 text-[15px]">
                 <Briefcase size={20} className="text-slate-400" />
                 <span className="text-slate-300">Software Engineer</span>
               </div>
               {currentUser.location && (
                 <div className="flex items-center gap-3 text-[15px]">
                   <MapPin size={20} className="text-slate-400" />
                   <span className="text-slate-300">Lives in <span className="font-semibold text-white">{currentUser.location}</span></span>
                 </div>
               )}
               {currentUser.contactInfo?.website && (
                 <div className="flex items-center gap-3 text-[15px]">
                   <Globe size={20} className="text-slate-400" />
                   <a href={`https://${currentUser.contactInfo.website}`} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">{currentUser.contactInfo.website}</a>
                 </div>
               )}
               {currentUser.contactInfo?.github && (
                 <div className="flex items-center gap-3 text-[15px]">
                   <Code size={20} className="text-slate-400" />
                   <a href={`https://${currentUser.contactInfo.github}`} target="_blank" rel="noreferrer" className="text-slate-300 hover:underline">{currentUser.contactInfo.github}</a>
                 </div>
               )}
               {currentUser.contactInfo?.twitter && (
                 <div className="flex items-center gap-3 text-[15px]">
                   <MessageCircle size={20} className="text-slate-400" />
                   <a href={`https://twitter.com/${currentUser.contactInfo.twitter.replace('@', '')}`} target="_blank" rel="noreferrer" className="text-slate-300 hover:underline">{currentUser.contactInfo.twitter}</a>
                 </div>
               )}
             </div>
             
             <button onClick={() => setIsEditing(true)} className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-md font-semibold text-white transition-colors text-[15px]">
               Edit details
             </button>
           </div>
           
           {/* Photos Placeholder */}
           <div className="bg-[#0e1115] rounded-xl border border-white/5 p-4 shadow-sm">
             <div className="flex items-center justify-between mb-3">
               <h2 className="text-[20px] font-bold text-white">Photos</h2>
               <span className="text-blue-400 hover:underline cursor-pointer text-[15px]">See all photos</span>
             </div>
             <div className="grid grid-cols-3 gap-1 rounded-lg overflow-hidden">
               {[1,2,3,4,5,6].map(i => (
                 <div key={i} className="aspect-square bg-slate-800"></div>
               ))}
             </div>
           </div>
           
           {/* Friends Placeholder */}
           <div className="bg-[#0e1115] rounded-xl border border-white/5 p-4 shadow-sm">
             <div className="flex items-center justify-between mb-1">
               <h2 className="text-[20px] font-bold text-white">Friends</h2>
               <span className="text-blue-400 hover:underline cursor-pointer text-[15px]">See all friends</span>
             </div>
             <p className="text-[15px] text-slate-400 mb-3">1,245 friends</p>
             <div className="grid grid-cols-3 gap-3">
               {[1,2,3,4,5,6].map(i => (
                 <div key={i} className="flex flex-col gap-1">
                   <div className="aspect-square rounded-lg bg-slate-800"></div>
                   <span className="text-[13px] font-semibold text-white leading-tight">Friend Name</span>
                 </div>
               ))}
             </div>
           </div>

           {/* Quick Stats Bento Box */}
           <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col bg-[#0e1115] p-4 rounded-xl border border-white/5 relative overflow-hidden group">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 z-10"><Clock size={14} className="text-indigo-400"/> Focus</span>
                <span className="text-2xl font-black text-white z-10">{totalHours}<span className="text-sm font-medium text-slate-500 ml-1">h</span></span>
              </div>
              <div className="flex flex-col bg-[#0e1115] p-4 rounded-xl border border-white/5 relative overflow-hidden group">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 z-10"><Flame size={14} className="text-orange-400"/> Streak</span>
                <span className="text-2xl font-black text-white z-10">{streak} <span className="text-sm font-medium text-slate-500 ml-1">Days</span></span>
              </div>
              <div className="flex flex-col bg-[#0e1115] p-4 rounded-xl border border-white/5 relative overflow-hidden group">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 z-10"><Target size={14} className="text-emerald-400"/> Level</span>
                <span className="text-2xl font-black text-emerald-400 z-10">{level}</span>
              </div>
              <div className="flex flex-col bg-[#0e1115] p-4 rounded-xl border border-white/5 relative overflow-hidden group">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 z-10"><Gamepad2 size={14} className="text-purple-400"/> Games</span>
                <span className="text-2xl font-black text-purple-400 z-10">{dailyGamePlays}<span className="text-sm font-medium text-purple-400/50 ml-1">/3</span></span>
              </div>
           </div>

        </div>

        {/* Right Column: Analytics & Posts */}
        <div className="lg:col-span-2 flex flex-col gap-4">
           
           {/* Composer Block */}
           <div className="bg-[#0e1115] rounded-xl border border-white/5 p-4 shadow-sm flex flex-col gap-3">
              <div className="flex gap-3 items-center">
                 <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-[#0a0c10] border border-white/5">
                   {user?.profileImage || currentUser.profileImage ? (
                     <img src={user?.profileImage || currentUser.profileImage} alt="avatar" className="w-full h-full object-cover" />
                   ) : (
                     <span className="w-full h-full flex items-center justify-center text-white font-bold">{currentUser.name?.[0] || 'U'}</span>
                   )}
                 </div>
                 <div className="flex-1 bg-white/5 hover:bg-white/10 transition-colors rounded-full px-4 py-2.5 cursor-pointer text-slate-400 text-[15px]">
                   What's on your mind?
                 </div>
              </div>
              <div className="flex border-t border-white/5 pt-3">
                 <button className="flex-1 flex items-center justify-center gap-2 py-2 text-slate-400 hover:bg-white/5 rounded-lg transition-colors font-semibold text-[15px]">
                    <Video size={20} className="text-rose-500" /> Live video
                 </button>
                 <button className="flex-1 flex items-center justify-center gap-2 py-2 text-slate-400 hover:bg-white/5 rounded-lg transition-colors font-semibold text-[15px]">
                    <Image size={20} className="text-emerald-500" /> Photo/video
                 </button>
                 <button className="flex-1 flex items-center justify-center gap-2 py-2 text-slate-400 hover:bg-white/5 rounded-lg transition-colors font-semibold text-[15px] hidden sm:flex">
                    <Smile size={20} className="text-yellow-500" /> Feeling/activity
                 </button>
              </div>
           </div>

           {/* 7-Day Analytics Chart (Moved below composer) */}
           <div className="bg-[#0e1115] rounded-2xl border border-white/5 p-6 relative overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-3xl rounded-full -mr-20 -mt-20 pointer-events-none"></div>
              
              <div className="flex items-center justify-between mb-8 relative z-10">
                <h3 className="font-bold text-white flex items-center gap-2"><BarChart2 className="text-emerald-400" size={18}/> Activity Overview</h3>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider bg-white/5 px-3 py-1 rounded-full">Past 7 Days</span>
              </div>
              
              <div className="h-44 flex items-end justify-between gap-2 mt-auto relative z-10 w-full pl-6">
                 {/* Y Axis Guides */}
                 <div className="absolute left-0 top-0 bottom-6 w-full flex flex-col justify-between text-slate-600 text-[10px] font-bold font-mono pointer-events-none">
                    <div className="w-full border-t border-white/5 flex items-center justify-start"><span className="-ml-6">{maxHours}h</span></div>
                    <div className="w-full border-t border-white/5 flex items-center justify-start"><span className="-ml-6">{Math.round(maxHours/2)}h</span></div>
                    <div className="w-full border-t border-white/5 flex items-center justify-start"><span className="-ml-6">0h</span></div>
                 </div>

                 {CHART_DATA.map((d, i) => {
                   const heightPercent = Math.max((d.hours / maxHours) * 100, 5);
                   const isToday = i === 4;
                   return (
                     <div key={i} className="flex flex-col items-center gap-3 w-full relative h-full justify-end group cursor-pointer z-10">
                       <div className="absolute -top-10 bg-[#0a0c10] border border-white/10 shadow-xl font-bold text-white text-xs px-2 py-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
                         {d.hours} hrs
                       </div>
                       
                       <motion.div 
                         initial={{ height: 0 }}
                         animate={{ height: `${heightPercent}%` }}
                         transition={{ delay: i * 0.1, type: "spring", stiffness: 100 }}
                         className={`w-full max-w-[40px] rounded-t-lg transition-all duration-300 ${isToday ? 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]' : 'bg-slate-800 group-hover:bg-slate-700'}`}
                       ></motion.div>
                       
                       <div className={`text-[10px] uppercase font-bold tracking-wider text-center ${isToday ? 'text-emerald-400' : 'text-slate-500'}`}>
                         {d.day}
                       </div>
                     </div>
                   );
                 })}
              </div>
           </div>

           {/* User Posts Timeline Feed */}
           <div className="flex flex-col gap-4 mt-2">
             <div className="flex items-center justify-between px-2">
               <h3 className="font-bold text-white text-[20px]">Posts</h3>
               <button className="px-4 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-md font-semibold text-[15px] transition-colors flex items-center gap-2">
                 <Settings size={16} /> Filters
               </button>
             </div>
             
             {myPosts.length > 0 ? (
               myPosts.map(post => (
                 <div key={post.id} className="bg-[#0e1115] rounded-xl border border-white/5 shadow-sm overflow-hidden group">
                    <div className="p-4 flex gap-3">
                       <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-[#0a0c10] border border-white/5 cursor-pointer hover:opacity-80 transition-opacity">
                         {user?.profileImage ? (
                           <img src={user?.profileImage} alt="avatar" className="w-full h-full object-cover" />
                         ) : (
                           <span className="w-full h-full flex items-center justify-center text-white font-bold">{user?.name?.[0] || 'U'}</span>
                         )}
                       </div>
                       <div className="flex-1">
                         <div className="flex justify-between items-start">
                           <div className="flex flex-col">
                             <span className="font-bold text-[15px] text-slate-200 hover:underline cursor-pointer leading-tight">{currentUser.name}</span>
                             <span className="text-slate-500 text-[13px] hover:underline cursor-pointer">{post.timestamp} • <Globe size={12} className="inline ml-0.5 relative -top-[1px]" /></span>
                           </div>
                           <button className="w-8 h-8 rounded-full hover:bg-white/5 flex items-center justify-center text-slate-400 transition-colors">
                             <MoreHorizontal size={20} />
                           </button>
                         </div>
                       </div>
                    </div>
                    <div className="px-4 pb-3">
                       <p className="text-[15px] text-slate-200 leading-relaxed">{post.content}</p>
                    </div>
                    {/* Placeholder for engagement actions */}
                    <div className="px-4 py-2 border-t border-white/5 flex">
                       <button className="flex-1 py-1.5 flex items-center justify-center gap-2 text-slate-400 hover:bg-white/5 rounded-md font-semibold text-[15px] transition-colors">
                         Like
                       </button>
                       <button className="flex-1 py-1.5 flex items-center justify-center gap-2 text-slate-400 hover:bg-white/5 rounded-md font-semibold text-[15px] transition-colors">
                         Comment
                       </button>
                       <button className="flex-1 py-1.5 flex items-center justify-center gap-2 text-slate-400 hover:bg-white/5 rounded-md font-semibold text-[15px] transition-colors">
                         Share
                       </button>
                    </div>
                 </div>
               ))
             ) : (
               <div className="bg-[#0e1115] rounded-xl border border-white/5 shadow-sm p-10 text-center flex flex-col items-center justify-center h-48">
                 <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4"><Zap size={24} className="text-white/20"/></div>
                 <p className="text-white/50 text-[15px] mb-5">No posts available.</p>
               </div>
             )}
           </div>

        </div>
            </motion.div>
          )}

          {/* --- PLACEHOLDERS FOR OTHER TABS --- */}
          {activeTab === 'About' && (
            <motion.div 
              key="about"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="bg-[#0e1115] rounded-xl border border-white/5 p-8 shadow-sm"
            >
               <h2 className="text-2xl font-bold text-white mb-6">About {currentUser.name}</h2>
               <p className="text-slate-400 leading-relaxed max-w-2xl">Detailed bio and information goes here. This tab could be expanded to include all your gamification stats and badges in a larger format.</p>
            </motion.div>
          )}

          {activeTab === 'Friends' && (
            <motion.div 
              key="friends"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="bg-[#0e1115] rounded-xl border border-white/5 p-8 shadow-sm"
            >
               <h2 className="text-2xl font-bold text-white mb-6">Friends</h2>
               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                 {[1,2,3,4,5,6,7,8].map(i => (
                   <div key={i} className="flex flex-col items-center gap-3 p-4 border border-white/5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
                     <div className="w-20 h-20 rounded-full bg-slate-800 group-hover:scale-105 transition-transform"></div>
                     <span className="font-bold text-white text-sm">Friend #{i}</span>
                   </div>
                 ))}
               </div>
            </motion.div>
          )}

          {activeTab === 'Photos' && (
            <motion.div 
              key="photos"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="bg-[#0e1115] rounded-xl border border-white/5 p-8 shadow-sm"
            >
               <h2 className="text-2xl font-bold text-white mb-6">Photos</h2>
               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                 {[1,2,3,4,5,6,7,8,9,10,11,12].map(i => (
                   <div key={i} className="aspect-square bg-slate-800 rounded-lg hover:opacity-80 cursor-pointer transition-opacity"></div>
                 ))}
               </div>
            </motion.div>
          )}

          {activeTab === 'Videos' && (
            <motion.div 
              key="videos"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="bg-[#0e1115] rounded-xl border border-white/5 p-8 shadow-sm text-center flex flex-col items-center py-20"
            >
               <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-4"><Video size={32} className="text-slate-500" /></div>
               <h2 className="text-xl font-bold text-white mb-2">No Videos Yet</h2>
               <p className="text-slate-400">When you post videos, they'll appear here.</p>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsEditing(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-effect bg-[#0e1115]/95 border border-white/10 rounded-3xl shadow-2xl p-6 md:p-8 custom-scrollbar"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black text-white font-heading">Edit Profile</h2>
                <button onClick={() => setIsEditing(false)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white/50 uppercase tracking-wider">Display Name</label>
                    <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)] transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white/50 uppercase tracking-wider">Username Handle</label>
                    <input type="text" value={formData.handle} onChange={e => setFormData({...formData, handle: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)] transition-all" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-white/50 uppercase tracking-wider">Location</label>
                  <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)] transition-all" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-white/50 uppercase tracking-wider">Bio</label>
                  <textarea rows="3" value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)] transition-all resize-none"></textarea>
                </div>

                {/* Images */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white/50 uppercase tracking-wider">Profile Image</label>
                    <div className="flex items-center gap-3">
                      {formData.profileImage && <img src={formData.profileImage} alt="Profile Preview" className="w-10 h-10 rounded-full object-cover border border-white/10" />}
                      <input type="file" accept="image/*" onChange={e => handleFormImageUpload(e, 'profileImage')} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)] transition-all text-sm file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[var(--color-brand-primary)] file:text-black hover:file:bg-emerald-500 cursor-pointer" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white/50 uppercase tracking-wider">Cover Banner</label>
                    <div className="flex items-center gap-3">
                      {formData.coverImage && <img src={formData.coverImage} alt="Cover Preview" className="w-16 h-10 rounded object-cover border border-white/10" />}
                      <input type="file" accept="image/*" onChange={e => handleFormImageUpload(e, 'coverImage')} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)] transition-all text-sm file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[var(--color-brand-primary)] file:text-black hover:file:bg-emerald-500 cursor-pointer" />
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Contact Links</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/30"><Mail size={16} /></div>
                      <input type="email" placeholder="Email" value={formData.contactInfo.email} onChange={e => handleContactChange('email', e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)] transition-all" />
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/30"><Globe size={16} /></div>
                      <input type="text" placeholder="Website Domain" value={formData.contactInfo.website} onChange={e => handleContactChange('website', e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)] transition-all" />
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/30"><Code size={16} /></div>
                      <input type="text" placeholder="GitHub Username" value={formData.contactInfo.github} onChange={e => handleContactChange('github', e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)] transition-all" />
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-white/30"><MessageCircle size={16} /></div>
                      <input type="text" placeholder="Twitter Username" value={formData.contactInfo.twitter} onChange={e => handleContactChange('twitter', e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white outline-none focus:border-[var(--color-brand-primary)] focus:ring-1 focus:ring-[var(--color-brand-primary)] transition-all" />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-white/5 mt-6">
                  <button onClick={() => setIsEditing(false)} className="px-6 py-2.5 rounded-xl font-bold text-white/70 hover:bg-white/10 transition-colors">Cancel</button>
                  <button onClick={handleSave} className="px-6 py-2.5 bg-[var(--color-brand-primary)] hover:bg-emerald-500 text-black rounded-xl font-black transition-colors shadow-[0_0_15px_rgba(33,197,94,0.3)]">Save Changes</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
