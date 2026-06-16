import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  Camera, Edit2, MapPin, Calendar, GraduationCap, Mail, 
  Trophy, Flame, Star, Target, Users, Check, X, Image as ImageIcon,
  Send, Heart, MessageCircle, Repeat, Award, Medal, Shield,
  Briefcase, Home, Link as LinkIcon, Info
} from 'lucide-react';
import { useGamificationStore } from '../store/useGamificationStore';
import useCommunityStore from '../store/useCommunityStore';
import { useAuthStore } from '../store/useAuthStore';
import PetGrowthWidget from '../components/dashboard/PetGrowthWidget';
import apiClient from '../api/client.js';

export default function ProfilePage() {
  const { xp, petId, ownedPets, ownedThemes } = useGamificationStore();
  const { addToast, viewedUserId } = useCommunityStore();
  const { user: currentUser, updateUser } = useAuthStore();
  
  // Parallax Scroll for Cover
  const scrollRef = useRef(null);
  const { scrollY } = useScroll({ container: scrollRef });
  const coverY = useTransform(scrollY, [0, 500], [0, 150]);
  
  const isMe = !viewedUserId || viewedUserId === currentUser.id;

  const [fetchedUser, setFetchedUser] = useState(null);

  useEffect(() => {
    if (!isMe && viewedUserId) {
      apiClient.get(`/users/${viewedUserId}`)
        .then(res => setFetchedUser(res.data))
        .catch(err => console.error(err));
    }
  }, [isMe, viewedUserId]);

  const sourceData = isMe ? (currentUser || {}) : (fetchedUser || { name: 'Loading Profile...' });

  // Profile data mapped from global store or mock database
  const profileData = {
    name: sourceData.name || 'Unknown',
    bio: sourceData.bio || '',
    location: sourceData.location || '',
    hometown: sourceData.hometown || '',
    dateOfBirth: sourceData.dateOfBirth || '',
    education: sourceData.education || '',
    work: sourceData.work || '',
    email: sourceData.email || '',
    website: sourceData.website || '',
    gender: sourceData.gender || '',
    lifeEvents: sourceData.lifeEvents || [],
    coverPhoto: sourceData.coverImage || 'https://images.unsplash.com/photo-1506744626753-1116bf1e1112?q=80&w=2000&auto=format&fit=crop',
    profilePhoto: sourceData.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=500&auto=format&fit=crop',
  };

  const [activeTab, setActiveTab] = useState('Posts');
  const tabs = ['Posts', 'About', 'Friends', 'Photos', 'Progress'];

  const [aboutSubTab, setAboutSubTab] = useState('Overview');
  const aboutTabs = ['Overview', 'Work and Education', 'Places Lived', 'Contact and Basic Info', 'Life Events'];

  const [editMode, setEditMode] = useState({
    name: false,
    bio: false,
    details: false,
    about: false
  });

  const [tempData, setTempData] = useState({ ...profileData, newEventTitle: '', newEventYear: '' });

  useEffect(() => {
    setTempData({ ...profileData, newEventTitle: '', newEventYear: '' });
  }, [currentUser]);

  const coverInputRef = useRef(null);
  const profileInputRef = useRef(null);

  // Mock Friends
  const friends = [
    { id: 1, name: 'Alice Chen', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop' },
    { id: 2, name: 'Bob Smith', avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=150&auto=format&fit=crop' },
    { id: 3, name: 'Charlie Davis', avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=150&auto=format&fit=crop' },
    { id: 4, name: 'Diana Prince', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150&auto=format&fit=crop' },
    { id: 5, name: 'Evan Wright', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop' },
  ];

  // Mock Posts
  const [localPosts, setLocalPosts] = useState([
    { id: 1, text: 'Excited to start my new learning journey on Growgress! 🚀', time: '2 hours ago', likes: 12, comments: 2, isLiked: false, commentList: [], showCommentInput: false },
    { id: 2, text: 'Just completed a 4-hour pomodoro session. The Focus Pact feature is incredible.', time: '1 day ago', likes: 24, comments: 5, isLiked: true, commentList: [], showCommentInput: false },
  ]);
  const [newPostText, setNewPostText] = useState('');
  
  const [userStory, setUserStory] = useState(null);
  const [viewingStory, setViewingStory] = useState(null);
  const storyInputRef = useRef(null);

  const handleAddStory = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserStory(reader.result);
        addToast?.("Story uploaded successfully!", "success");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLikePost = (postId) => {
    setLocalPosts(localPosts.map(post => 
      post.id === postId 
        ? { ...post, likes: post.isLiked ? post.likes - 1 : post.likes + 1, isLiked: !post.isLiked }
        : post
    ));
  };

  const toggleCommentInput = (postId) => {
    setLocalPosts(localPosts.map(post => 
      post.id === postId ? { ...post, showCommentInput: !post.showCommentInput } : post
    ));
  };

  const handleAddComment = (postId, commentText) => {
    if (!commentText.trim()) return;
    setLocalPosts(localPosts.map(post => 
      post.id === postId 
        ? { ...post, comments: post.comments + 1, commentList: [...post.commentList, { text: commentText, user: profileData.name }], showCommentInput: false }
        : post
    ));
  };

  const handleSharePost = () => {
    addToast?.("Post shared to your timeline!", "success");
  };

  const handleCreatePost = () => {
    if (!newPostText.trim()) return;
    setLocalPosts([{ id: Date.now(), text: newPostText, time: 'Just now', likes: 0, comments: 0, isLiked: false, commentList: [], showCommentInput: false }, ...localPosts]);
    setNewPostText('');
  };

  // Calculate Level
  const level = Math.floor(xp / 1000) + 1;
  const currentLevelXp = xp % 1000;
  
  const getRank = (lvl) => {
    if (lvl >= 10) return { title: 'Legend 🏆', color: 'text-yellow-400', bg: 'bg-yellow-400/20', border: 'border-yellow-400' };
    if (lvl >= 5) return { title: 'Master 👑', color: 'text-purple-400', bg: 'bg-purple-400/20', border: 'border-purple-400' };
    if (lvl >= 3) return { title: 'Scholar 📚', color: 'text-blue-400', bg: 'bg-blue-400/20', border: 'border-blue-400' };
    return { title: 'Novice 🌱', color: 'text-green-400', bg: 'bg-green-400/20', border: 'border-green-400' };
  };
  const rank = getRank(level);

  // GitHub Style Heatmap Data
  const heatmapWeeks = 12;
  const heatmapDaysPerWeek = 7;
  const [heatmapData] = useState(() => {
    const todayDate = new Date();
    return Array.from({ length: heatmapWeeks * heatmapDaysPerWeek }).map((_, i) => {
      const d = new Date(todayDate);
      d.setDate(todayDate.getDate() - (heatmapWeeks * heatmapDaysPerWeek - 1 - i));
      const isActive = Math.random() > 0.4;
      const intensity = isActive ? Math.floor(Math.random() * 4) + 1 : 0;
      const minutes = intensity * 45; // dummy minutes
      return { date: d, intensity, minutes };
    });
  });

  const getHeatmapColor = (intensity) => {
    if (intensity === 0) return 'bg-[#161b22] border-white/5';
    if (intensity === 1) return 'bg-[#0e4429] border-[#0e4429]'; 
    if (intensity === 2) return 'bg-[#006d32] border-[#006d32]';
    if (intensity === 3) return 'bg-[#26a641] border-[#26a641]';
    return 'bg-[#39d353] border-[#39d353] shadow-[0_0_8px_rgba(57,211,83,0.5)]';
  };

  // Mock Trophies
  const trophies = [
    { id: 1, title: 'Early Adopter', desc: 'Joined Beta', icon: <Medal size={32} className="text-yellow-400" />, glow: 'shadow-[0_0_20px_rgba(250,204,21,0.3)]' },
    { id: 2, title: '7-Day Streak', desc: 'Consistency', icon: <Flame size={32} className="text-orange-500" />, glow: 'shadow-[0_0_20px_rgba(249,115,22,0.3)]' },
    { id: 3, title: 'Top 1%', desc: 'Elite Learner', icon: <Shield size={32} className="text-blue-400" />, glow: 'shadow-[0_0_20px_rgba(96,165,250,0.3)]' },
    { id: 4, title: 'Social', desc: '100+ Friends', icon: <Users size={32} className="text-purple-400" />, glow: 'shadow-[0_0_20px_rgba(192,132,252,0.3)]' },
  ];

  const handleSaveBio = () => {
    updateUser({ bio: tempData.bio });
    setEditMode(prev => ({ ...prev, bio: false }));
  };

  const handleImageUpload = (e, type) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        if (type === 'coverPhoto') updateUser({ coverImage: base64String });
        else updateUser({ profileImage: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  // --- RENDERING HELPERS ---

  const renderIntroCard = () => (
    <div className="glass-effect border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-colors">
      <h2 className="text-xl font-bold font-heading mb-4">Intro</h2>
      <div className="mb-6 text-center">
        {editMode.bio ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-2">
            <textarea 
              value={tempData.bio}
              onChange={(e) => setTempData({...tempData, bio: e.target.value})}
              className="w-full bg-black/20 border border-white/10 rounded-xl p-3 text-sm text-center resize-none focus:outline-none focus:border-[var(--color-brand-primary)]"
              rows={3}
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditMode({...editMode, bio: false})} className="p-1.5 rounded-md hover:bg-white/10 text-white/60"><X size={16} /></button>
              <button onClick={handleSaveBio} className="p-1.5 rounded-md hover:bg-green-500/20 text-green-400"><Check size={16} /></button>
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="text-sm text-white/80 mb-3 leading-relaxed">{profileData.bio || "No bio added."}</p>
            {isMe && (
              <button onClick={() => setEditMode({...editMode, bio: true})} className="w-full bg-white/5 hover:bg-white/10 py-2 rounded-lg text-sm font-semibold transition-colors">
                Edit Bio
              </button>
            )}
          </motion.div>
        )}
      </div>

      <hr className="border-white/10 my-4" />

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 text-sm">
          <Briefcase size={18} className="text-white/40" />
          <span>Works at <span className="font-semibold">{profileData.work || 'Add workplace'}</span></span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <GraduationCap size={18} className="text-white/40" />
          <span>Studied at <span className="font-semibold">{profileData.education || 'Add education'}</span></span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <MapPin size={18} className="text-white/40" />
          <span>Lives in <span className="font-semibold">{profileData.location || 'Add location'}</span></span>
        </div>
        <button 
          onClick={() => {
            setActiveTab('About');
            setAboutSubTab('Overview');
            setEditMode({...editMode, about: true});
          }}
          className="w-full mt-2 bg-white/5 hover:bg-white/10 py-2 rounded-lg text-sm font-semibold transition-colors"
        >
          Edit Details
        </button>
      </div>
    </div>
  );

  const renderAboutTab = () => (
    <div className="glass-effect border border-white/10 rounded-2xl flex flex-col md:flex-row overflow-hidden min-h-[500px]">
      {/* About Sidebar */}
      <div className="w-full md:w-64 bg-black/20 border-r border-white/10 p-4 flex flex-col gap-1">
        <h2 className="text-xl font-bold font-heading mb-4 px-3">About</h2>
        {aboutTabs.map(tab => (
          <button 
            key={tab}
            onClick={() => setAboutSubTab(tab)}
            className={`text-left px-4 py-3 rounded-xl text-sm font-bold transition-colors ${aboutSubTab === tab ? 'bg-[var(--color-brand-primary)]/20 text-[var(--color-brand-primary)]' : 'hover:bg-white/5 text-white/70 hover:text-white'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* About Content Area */}
      <div className="flex-1 p-6 md:p-10">
        <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
           <h3 className="text-2xl font-bold font-heading">{aboutSubTab}</h3>
           {isMe && (
             !editMode.about ? (
               <button onClick={() => setEditMode({...editMode, about: true})} className="text-[var(--color-brand-primary)] hover:bg-[var(--color-brand-primary)]/10 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors">
                 <Edit2 size={16} /> Edit
               </button>
             ) : (
               <div className="flex gap-2">
                 <button onClick={() => setEditMode({...editMode, about: false})} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm font-bold transition-colors">Cancel</button>
                 <button onClick={() => { 
                   // Clean up data before sending to backend
                   const updatePayload = { ...tempData };
                   delete updatePayload.profilePhoto;
                   delete updatePayload.coverPhoto;
                   delete updatePayload.newEventTitle;
                   delete updatePayload.newEventYear;
                   
                   updateUser(updatePayload); 
                   setEditMode({...editMode, about: false}); 
                   addToast?.('About info updated!', 'success');
                 }} className="bg-[var(--color-brand-primary)] text-[#0e1115] px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow-[0_0_15px_rgba(34,197,94,0.3)]">Save</button>
               </div>
             )
           )}
        </div>

        {/* Content based on subtab */}
        <div className="flex flex-col gap-8 max-w-2xl">
          {aboutSubTab === 'Overview' && (
            <>
               <div className="flex items-start gap-4">
                  <Briefcase className="text-white/40 mt-1" />
                  <div className="flex-1">
                     <p className="text-xs text-white/50 uppercase font-bold mb-1 tracking-wider">Work</p>
                     {editMode.about ? <input value={tempData.work} onChange={e => setTempData({...tempData, work: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)]" placeholder="Add a workplace" /> : <p className="font-semibold text-white/90 text-lg">{profileData.work || 'No workplace added'}</p>}
                  </div>
               </div>
               <div className="flex items-start gap-4">
                  <GraduationCap className="text-white/40 mt-1" />
                  <div className="flex-1">
                     <p className="text-xs text-white/50 uppercase font-bold mb-1 tracking-wider">Education</p>
                     {editMode.about ? <input value={tempData.education} onChange={e => setTempData({...tempData, education: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)]" placeholder="Add a school" /> : <p className="font-semibold text-white/90 text-lg">{profileData.education || 'No schools added'}</p>}
                  </div>
               </div>
               <div className="flex items-start gap-4">
                  <MapPin className="text-white/40 mt-1" />
                  <div className="flex-1">
                     <p className="text-xs text-white/50 uppercase font-bold mb-1 tracking-wider">Current City</p>
                     {editMode.about ? <input value={tempData.location} onChange={e => setTempData({...tempData, location: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)]" placeholder="Add current city" /> : <p className="font-semibold text-white/90 text-lg">{profileData.location || 'No location added'}</p>}
                  </div>
               </div>
            </>
          )}

          {aboutSubTab === 'Contact and Basic Info' && (
            <>
               <div className="flex items-start gap-4">
                  <Mail className="text-white/40 mt-1" />
                  <div className="flex-1">
                     <p className="text-xs text-white/50 uppercase font-bold mb-1 tracking-wider">Email</p>
                     {editMode.about ? <input value={tempData.email} onChange={e => setTempData({...tempData, email: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)]" placeholder="Add email" /> : <p className="font-semibold text-white/90 text-lg">{profileData.email || 'No email added'}</p>}
                  </div>
               </div>
               <div className="flex items-start gap-4">
                  <LinkIcon className="text-white/40 mt-1" />
                  <div className="flex-1">
                     <p className="text-xs text-white/50 uppercase font-bold mb-1 tracking-wider">Website</p>
                     {editMode.about ? <input value={tempData.website} onChange={e => setTempData({...tempData, website: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)]" placeholder="Add website link" /> : <p className="font-semibold text-blue-400 text-lg hover:underline cursor-pointer">{profileData.website || 'No website added'}</p>}
                  </div>
               </div>
               <div className="flex items-start gap-4">
                  <Calendar className="text-white/40 mt-1" />
                  <div className="flex-1">
                     <p className="text-xs text-white/50 uppercase font-bold mb-1 tracking-wider">Birth Date</p>
                     {editMode.about ? <input type="date" value={tempData.dateOfBirth} onChange={e => setTempData({...tempData, dateOfBirth: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)] color-scheme-dark" placeholder="Add birth date" /> : <p className="font-semibold text-white/90 text-lg">{profileData.dateOfBirth || 'No birth date added'}</p>}
                  </div>
               </div>
               <div className="flex items-start gap-4">
                  <Info className="text-white/40 mt-1" />
                  <div className="flex-1">
                     <p className="text-xs text-white/50 uppercase font-bold mb-1 tracking-wider">Gender</p>
                     {editMode.about ? <input value={tempData.gender} onChange={e => setTempData({...tempData, gender: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)]" placeholder="Add gender" /> : <p className="font-semibold text-white/90 text-lg">{profileData.gender || 'Not specified'}</p>}
                  </div>
               </div>
            </>
          )}

          {aboutSubTab === 'Places Lived' && (
            <>
               <div className="flex items-start gap-4">
                  <MapPin className="text-white/40 mt-1" />
                  <div className="flex-1">
                     <p className="text-xs text-white/50 uppercase font-bold mb-1 tracking-wider">Current City</p>
                     {editMode.about ? <input value={tempData.location} onChange={e => setTempData({...tempData, location: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)]" placeholder="Add current city" /> : <p className="font-semibold text-white/90 text-lg">{profileData.location || 'No location added'}</p>}
                  </div>
               </div>
               <div className="flex items-start gap-4">
                  <Home className="text-white/40 mt-1" />
                  <div className="flex-1">
                     <p className="text-xs text-white/50 uppercase font-bold mb-1 tracking-wider">Hometown</p>
                     {editMode.about ? <input value={tempData.hometown} onChange={e => setTempData({...tempData, hometown: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)]" placeholder="Add hometown" /> : <p className="font-semibold text-white/90 text-lg">{profileData.hometown || 'No hometown added'}</p>}
                  </div>
               </div>
            </>
          )}

          {aboutSubTab === 'Work and Education' && (
            <>
               <div className="flex items-start gap-4">
                  <Briefcase className="text-white/40 mt-1" />
                  <div className="flex-1">
                     <p className="text-xs text-white/50 uppercase font-bold mb-1 tracking-wider">Work</p>
                     {editMode.about ? <input value={tempData.work} onChange={e => setTempData({...tempData, work: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)]" placeholder="Add a workplace" /> : <p className="font-semibold text-white/90 text-lg">{profileData.work || 'No workplace added'}</p>}
                  </div>
               </div>
               <div className="flex items-start gap-4">
                  <GraduationCap className="text-white/40 mt-1" />
                  <div className="flex-1">
                     <p className="text-xs text-white/50 uppercase font-bold mb-1 tracking-wider">Education</p>
                     {editMode.about ? <input value={tempData.education} onChange={e => setTempData({...tempData, education: e.target.value})} className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-brand-primary)]" placeholder="Add a school" /> : <p className="font-semibold text-white/90 text-lg">{profileData.education || 'No schools added'}</p>}
                  </div>
               </div>
            </>
          )}

          {aboutSubTab === 'Life Events' && (
            <div className="flex flex-col h-full w-full max-w-2xl">
              {profileData.lifeEvents && profileData.lifeEvents.length > 0 ? (
                <div className="relative border-l-2 border-white/10 ml-4 md:ml-6 space-y-8 pb-8">
                  {profileData.lifeEvents.map((event, idx) => (
                    <div key={idx} className="relative pl-6 md:pl-8">
                      <div className="absolute -left-[11px] top-1 w-5 h-5 rounded-full bg-[var(--color-brand-primary)] border-4 border-[#0e1115] shadow-[0_0_10px_var(--color-brand-primary)]"></div>
                      <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                        <span className="text-[var(--color-brand-primary)] font-bold text-sm">{event.year}</span>
                        <h4 className="text-white font-bold text-lg mt-1">{event.title}</h4>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Star className="text-yellow-400 mb-6 drop-shadow-lg" size={64} />
                  <h4 className="text-2xl font-bold font-heading mb-3">No Life Events to Show</h4>
                  <p className="text-white/50 text-base max-w-md">When you add major milestones, they will appear here as a timeline.</p>
                </div>
              )}

              {editMode.about && (
                <div className="mt-8 bg-black/20 border border-white/10 p-6 rounded-2xl flex flex-col gap-4">
                  <h4 className="text-lg font-bold text-white">Add New Life Event</h4>
                  <div className="flex gap-4">
                    <input 
                      value={tempData.newEventYear} 
                      onChange={e => setTempData({...tempData, newEventYear: e.target.value})} 
                      className="w-1/3 bg-black/40 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[var(--color-brand-primary)]" 
                      placeholder="Year (e.g. 2024)" 
                    />
                    <input 
                      value={tempData.newEventTitle} 
                      onChange={e => setTempData({...tempData, newEventTitle: e.target.value})} 
                      className="flex-1 bg-black/40 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[var(--color-brand-primary)]" 
                      placeholder="Event Title" 
                    />
                  </div>
                  <button 
                    onClick={() => {
                      if (tempData.newEventTitle && tempData.newEventYear) {
                        const newEvents = [...(tempData.lifeEvents || []), { title: tempData.newEventTitle, year: tempData.newEventYear }];
                        setTempData({ ...tempData, lifeEvents: newEvents, newEventTitle: '', newEventYear: '' });
                      }
                    }}
                    className="border-2 border-[var(--color-brand-primary)] text-[var(--color-brand-primary)] px-8 py-2 rounded-xl font-bold text-sm hover:bg-[var(--color-brand-primary)]/10 transition-colors w-max"
                  >
                    Add to Timeline
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );

  const renderPhotosTab = () => {
    // Generate dummy photos of different aspect ratios for Masonry
    const dummyPhotos = [
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop",
    ];

    return (
      <div className="glass-effect border border-white/10 rounded-2xl p-6 min-h-[500px]">
        <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
          <h2 className="text-2xl font-bold font-heading">Photos</h2>
          <div className="flex gap-2">
            <button className="text-white/70 hover:text-white font-bold text-sm px-4 py-2 rounded-lg hover:bg-white/5 transition-colors">Photos of You</button>
            <button className="bg-[var(--color-brand-primary)]/20 text-[var(--color-brand-primary)] font-bold text-sm px-4 py-2 rounded-lg">Your Photos</button>
          </div>
        </div>
        
        {/* Masonry Layout Approximation using Columns */}
        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
           {dummyPhotos.map((photo, i) => (
             <div key={i} className="break-inside-avoid group relative rounded-xl overflow-hidden cursor-pointer shadow-lg border border-white/10">
                <img src={photo} alt="Gallery" className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300" />
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-md p-2 rounded-lg hover:bg-[var(--color-brand-primary)] hover:text-[#0e1115] text-white">
                   <Edit2 size={16} />
                </div>
             </div>
           ))}
        </div>
      </div>
    );
  };

  const renderProgressSection = () => (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="h-80 relative group">
          <PetGrowthWidget />
          <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white/70 border border-white/10">
            3D Pet Viewer
          </div>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="glass-effect border border-white/10 rounded-3xl p-6 relative overflow-hidden flex flex-col">
          <div className="absolute -top-10 -right-10 p-8 opacity-5 pointer-events-none">
            <Award size={200} />
          </div>
          <h2 className="text-xl font-bold font-heading flex items-center gap-2 mb-6">
            <Trophy className="text-yellow-400" /> Trophy Case
          </h2>
          <div className="grid grid-cols-2 gap-4 flex-1">
            {trophies.map((trophy, i) => (
              <div 
                key={i} 
                className={`bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center text-center hover:bg-white/10 transition-all duration-300 group cursor-help ${trophy.glow} hover:-translate-y-2`}
                title={`${trophy.title}: ${trophy.desc}`}
                style={{ perspective: 1000 }}
              >
                <div className="mb-3 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500" style={{ transformStyle: 'preserve-3d' }}>
                  {trophy.icon}
                </div>
                <h3 className="font-bold text-sm tracking-tight">{trophy.title}</h3>
                <p className="text-[10px] text-white/50 uppercase font-semibold mt-1 opacity-0 group-hover:opacity-100 transition-opacity">{trophy.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="glass-effect border border-white/10 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold font-heading flex items-center gap-2">
            <Calendar className="text-[var(--color-brand-primary)]" /> Activity Contributions
          </h2>
          <span className="text-sm font-semibold text-white/50">{heatmapWeeks * heatmapDaysPerWeek} Days</span>
        </div>
        
        <div className="overflow-x-auto pb-4 no-scrollbar">
          <div className="min-w-max">
            <div className="flex gap-1.5">
              {Array.from({ length: heatmapWeeks }).map((_, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-1.5">
                  {Array.from({ length: heatmapDaysPerWeek }).map((_, dayIndex) => {
                    const dataIndex = weekIndex * heatmapDaysPerWeek + dayIndex;
                    const data = heatmapData[dataIndex];
                    return (
                      <div 
                        key={dayIndex} 
                        title={`${data.date.toDateString()}: ${data.minutes} focus minutes`}
                        className={`w-4 h-4 rounded-[3px] border ${getHeatmapColor(data.intensity)} transition-transform hover:scale-150 hover:z-10 cursor-help group relative`}
                      >
                         <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black/90 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                            {data.minutes} mins on {data.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                         </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 mt-4 text-[10px] font-bold text-white/50 uppercase tracking-wider">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-[2px] bg-[#161b22] border border-white/5" />
            <div className="w-3 h-3 rounded-[2px] bg-[#0e4429] border border-[#0e4429]" />
            <div className="w-3 h-3 rounded-[2px] bg-[#006d32] border border-[#006d32]" />
            <div className="w-3 h-3 rounded-[2px] bg-[#26a641] border border-[#26a641]" />
            <div className="w-3 h-3 rounded-[2px] bg-[#39d353] border border-[#39d353]" />
          </div>
          <span>More</span>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div 
      ref={scrollRef}
      className="h-full w-full flex flex-col text-white overflow-y-auto custom-scrollbar bg-transparent"
    >
      <main className="flex-1 pb-12 w-full max-w-full">
        <div className="max-w-6xl mx-auto w-full">
          
          {/* Header Section */}
          <div className="relative bg-[#18181A] rounded-b-3xl shadow-2xl border-b border-white/10 mb-8 z-10">
            <div className="relative h-64 md:h-80 w-full overflow-hidden rounded-b-xl group cursor-move">
              <motion.img 
                style={{ y: coverY }}
                src={profileData.coverPhoto} 
                alt="Cover" 
                className="w-full h-[150%] object-cover origin-top"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-[#18181A] opacity-80 pointer-events-none" />
              {isMe && (
                <button 
                  onClick={() => coverInputRef.current?.click()}
                  className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-105"
                >
                  <Camera size={16} /> Edit Cover
                </button>
              )}
              <input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'coverPhoto')} />
            </div>

            <div className="px-6 md:px-12 pb-6 relative flex flex-col md:flex-row items-center md:items-end gap-6 -mt-20 md:-mt-24">
              <div className="relative group">
                <div className={`w-36 h-36 md:w-44 md:h-44 rounded-full border-4 border-[#18181A] bg-black/50 flex items-center justify-center overflow-hidden z-10 relative shadow-[0_0_30px_rgba(0,0,0,0.5)]`}>
                  <img src={profileData.profilePhoto} alt="Profile" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {isMe && (
                    <button onClick={() => profileInputRef.current?.click()} className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                      <Camera size={28} className="text-white mb-2" />
                      <span className="text-sm font-bold tracking-wider uppercase">Update</span>
                    </button>
                  )}
                </div>
                <div className={`absolute bottom-2 right-2 md:bottom-4 md:right-4 w-max px-4 py-1.5 rounded-full text-xs font-black ${rank.bg} ${rank.color} border border-white/20 z-20 shadow-[0_0_15px_currentColor] uppercase tracking-wider`}>
                  LVL {level}
                </div>
                <input type="file" ref={profileInputRef} className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'profilePhoto')} />
              </div>

              <div className="flex-1 text-center md:text-left pt-20 md:pt-0 mb-2 md:mb-4">
                {editMode.name && isMe ? (
                  <div className="flex flex-col md:flex-row items-center gap-3">
                    <input 
                      type="text" 
                      value={tempData.name} 
                      onChange={(e) => setTempData({...tempData, name: e.target.value})}
                      className="bg-black/40 border border-white/20 rounded-xl px-4 py-2 text-3xl md:text-5xl font-black font-heading tracking-tight text-white focus:outline-none focus:border-emerald-500 w-full max-w-sm"
                      autoFocus
                    />
                    <div className="flex gap-2 mt-2 md:mt-0">
                      <button onClick={() => { updateUser({ name: tempData.name }); setEditMode({...editMode, name: false}); addToast?.('Name updated successfully!', 'success'); }} className="p-2 bg-emerald-500 rounded-lg text-slate-900 hover:bg-emerald-400 transition-colors"><Check size={24} /></button>
                      <button onClick={() => setEditMode({...editMode, name: false})} className="p-2 bg-white/10 rounded-lg text-white hover:bg-white/20 transition-colors"><X size={24} /></button>
                    </div>
                  </div>
                ) : (
                  <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight drop-shadow-lg flex items-center justify-center md:justify-start gap-3 group">
                    {profileData.name}
                    {isMe && (
                      <button onClick={() => setEditMode({...editMode, name: true})} className="opacity-0 group-hover:opacity-100 p-2 hover:bg-white/10 rounded-lg transition-all text-slate-400 hover:text-white">
                        <Edit2 size={24} />
                      </button>
                    )}
                  </h1>
                )}
                <p className={`text-base font-bold mt-2 ${rank.color} drop-shadow-md`}>{friends.length} Friends • {rank.title}</p>
              </div>

              <div className="flex gap-3 w-full md:w-auto mt-6 md:mt-0 pb-2">
                {isMe ? (
                  <>
                    <button onClick={() => storyInputRef.current?.click()} className="flex-1 md:flex-none bg-gradient-to-r from-[var(--color-brand-primary)] to-emerald-400 hover:from-emerald-400 hover:to-[var(--color-brand-primary)] text-[#0e1115] px-6 py-3 rounded-xl font-bold text-sm transition-all duration-500 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:shadow-[0_0_30px_rgba(34,197,94,0.5)] transform hover:-translate-y-0.5">
                      <ImageIcon size={18} /> Add Story
                    </button>
                    <input type="file" ref={storyInputRef} className="hidden" accept="image/*" onChange={handleAddStory} />
                    <button 
                      onClick={() => {
                        setActiveTab('About');
                        setAboutSubTab('Overview');
                        setEditMode({...editMode, about: true});
                        window.scrollTo({ top: 500, behavior: 'smooth' });
                      }}
                      className="flex-1 md:flex-none bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/10 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      <Edit2 size={18} /> Edit Profile
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => addToast?.("Friend Request Sent!", "success")} className="flex-1 md:flex-none bg-gradient-to-r from-[var(--color-brand-primary)] to-emerald-400 hover:from-emerald-400 hover:to-[var(--color-brand-primary)] text-[#0e1115] px-6 py-3 rounded-xl font-bold text-sm transition-all duration-500 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,197,94,0.3)] transform hover:-translate-y-0.5">
                      <Users size={18} /> Add Friend
                    </button>
                    <button onClick={() => addToast?.("Messaging coming soon!", "info")} className="flex-1 md:flex-none bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/10 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 transform hover:-translate-y-0.5">
                      <MessageCircle size={18} /> Message
                    </button>
                  </>
                )}
              </div>
            </div>
            
            <div className="border-t border-white/5 px-6 md:px-12 flex gap-2 overflow-x-auto no-scrollbar pt-2">
              {tabs.map((tab) => (
                <button 
                  key={tab} 
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-4 text-sm font-bold whitespace-nowrap border-b-4 transition-colors relative ${activeTab === tab ? 'border-[var(--color-brand-primary)] text-[var(--color-brand-primary)]' : 'border-transparent text-white/60 hover:bg-white/5 hover:text-white rounded-t-xl'}`}
                >
                  {tab}
                  {activeTab === tab && (
                    <motion.div layoutId="profileTab" className="absolute inset-0 bg-[var(--color-brand-primary)]/10 rounded-t-xl z-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Content */}
          <div className="px-4 md:px-0">
            <AnimatePresence mode="wait">
              <motion.div 
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                
                {/* --- POSTS TAB --- */}
                {activeTab === 'Posts' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column */}
                    <div className="lg:col-span-1 flex flex-col gap-6">
                      {renderIntroCard()}
                      
                      <div className="glass-effect border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-colors">
                         <h2 className="text-xl font-bold font-heading mb-4 flex items-center gap-2">
                           <Medal className="text-yellow-400" size={20} /> Latest Badges
                         </h2>
                         <div className="flex gap-3">
                            {trophies.slice(0, 3).map((t, i) => (
                               <div key={i} className="flex-1 bg-white/5 rounded-xl p-3 flex justify-center hover:bg-white/10 transition-colors shadow-[0_0_10px_rgba(250,204,21,0.1)]">
                                  {t.icon}
                               </div>
                            ))}
                         </div>
                      </div>
                    </div>

                    {/* Right Column (Timeline) */}
                    <div className="lg:col-span-2 flex flex-col gap-6">
                      
                      {/* Stories Section */}
                      <div className="grid grid-cols-3 md:grid-cols-5 gap-3 pb-2">
                         <div onClick={() => userStory ? setViewingStory(userStory || profileData.profilePhoto) : storyInputRef.current?.click()} className="h-48 rounded-2xl relative overflow-hidden group cursor-pointer border border-white/10 shadow-lg">
                            <img src={userStory || profileData.profilePhoto} alt="Story" className={`w-full h-full object-cover transition-transform duration-500 ${!userStory ? 'group-hover:scale-110 opacity-50' : 'group-hover:scale-105'}`} />
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90" />
                            {!userStory ? (
                              <div className="absolute bottom-3 left-0 w-full flex flex-col items-center z-10">
                                 <div className="w-8 h-8 rounded-full bg-[var(--color-brand-primary)] flex items-center justify-center text-[#0e1115] mb-1.5 border-[3px] border-[#18181A] shadow-md transform group-hover:scale-110 transition-transform">
                                    <ImageIcon size={14} className="font-bold" />
                                 </div>
                                 <span className="text-xs font-bold text-white">Create Story</span>
                              </div>
                            ) : (
                              <>
                                <div className="absolute top-3 left-3 w-10 h-10 rounded-full border-2 border-[var(--color-brand-primary)] overflow-hidden shadow-lg z-10">
                                   <img src={profileData.profilePhoto} alt="User" className="w-full h-full object-cover" />
                                </div>
                                <span className="absolute bottom-3 left-3 text-xs font-bold text-white shadow-sm z-10">Your Story</span>
                              </>
                            )}
                         </div>

                         {friends.slice(0, 4).map((friend, i) => (
                           <div key={i} onClick={() => setViewingStory(friend.avatar)} className={`h-48 rounded-2xl relative overflow-hidden group cursor-pointer border border-white/10 shadow-lg ${i >= 2 ? 'hidden md:block' : ''}`}>
                              <img src={friend.avatar} alt="Story" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80" />
                              <div className="absolute top-3 left-3 w-10 h-10 rounded-full border-2 border-blue-400 overflow-hidden shadow-lg z-10">
                                 <img src={friend.avatar} alt="User" className="w-full h-full object-cover" />
                              </div>
                              <span className="absolute bottom-3 left-3 text-xs font-bold text-white shadow-sm z-10">{friend.name.split(' ')[0]}</span>
                           </div>
                         ))}
                      </div>

                      {/* Create Post Input */}
                      <div className="glass-effect border border-white/10 rounded-2xl p-5 shadow-lg">
                        <div className="flex gap-3 items-center">
                          <img src={profileData.profilePhoto} alt="User" className="w-12 h-12 rounded-full object-cover border border-white/10" />
                          <input 
                            value={newPostText}
                            onChange={e => setNewPostText(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleCreatePost()}
                            placeholder="Share your progress or thoughts..."
                            className="flex-1 bg-white/5 focus:bg-white/10 transition-colors rounded-full px-5 py-3 text-white text-sm focus:outline-none border border-white/5 focus:border-[var(--color-brand-primary)]/50"
                          />
                          <button onClick={handleCreatePost} disabled={!newPostText.trim()} className="bg-[var(--color-brand-primary)] disabled:opacity-50 text-[#0e1115] p-3 rounded-full hover:scale-105 transition-transform">
                            <Send size={18} />
                          </button>
                        </div>
                      </div>

                      {/* Posts Feed */}
                      <div className="flex flex-col gap-4">
                        {localPosts.map(post => (
                          <div key={post.id} className="glass-effect border border-white/10 rounded-2xl p-5 shadow-md hover:border-white/20 transition-colors">
                            <div className="flex items-center gap-3 mb-4">
                              <img src={profileData.profilePhoto} alt="User" className="w-10 h-10 rounded-full object-cover" />
                              <div>
                                <h3 className="font-bold text-sm font-heading">{profileData.name}</h3>
                                <p className="text-xs text-white/40">{post.time}</p>
                              </div>
                            </div>
                            <p className="text-sm text-white/90 mb-5 leading-relaxed">{post.text}</p>
                            <div className="flex items-center gap-6 pt-4 border-t border-white/10 text-white/60">
                              <button onClick={() => handleLikePost(post.id)} className={`flex items-center gap-2 hover:text-[var(--color-brand-primary)] transition-colors text-sm font-semibold ${post.isLiked ? 'text-[var(--color-brand-primary)]' : ''}`}>
                                <Heart size={18} className={post.isLiked ? 'fill-current' : ''} /> {post.likes}
                              </button>
                              <button onClick={() => toggleCommentInput(post.id)} className="flex items-center gap-2 hover:text-blue-400 transition-colors text-sm font-semibold">
                                <MessageCircle size={18} /> {post.comments}
                              </button>
                              <button onClick={handleSharePost} className="flex items-center gap-2 hover:text-green-400 transition-colors text-sm font-semibold ml-auto">
                                <Repeat size={18} /> Share
                              </button>
                            </div>

                            <AnimatePresence>
                              {post.showCommentInput && (
                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                  <div className="pt-4 flex gap-3">
                                    <input 
                                      placeholder="Write a comment... (press Enter)" 
                                      className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-[var(--color-brand-primary)]"
                                      onKeyDown={e => {
                                        if (e.key === 'Enter') handleAddComment(post.id, e.target.value);
                                      }}
                                      autoFocus
                                    />
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                            
                            {post.commentList && post.commentList.length > 0 && (
                              <div className="mt-4 flex flex-col gap-2">
                                {post.commentList.map((c, i) => (
                                  <div key={i} className="bg-white/5 rounded-xl p-3 text-sm">
                                    <span className="font-bold mr-2 text-[var(--color-brand-primary)]">{c.user}</span>
                                    <span className="text-white/80">{c.text}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* --- ABOUT TAB --- */}
                {activeTab === 'About' && (
                  <div className="max-w-6xl mx-auto">
                    {renderAboutTab()}
                  </div>
                )}

                {/* --- FRIENDS TAB --- */}
                {activeTab === 'Friends' && (
                  <div className="glass-effect border border-white/10 rounded-2xl p-6">
                    <h2 className="text-2xl font-bold font-heading mb-6 border-b border-white/10 pb-4">All Friends</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      {friends.map(friend => (
                        <div key={friend.id} className="bg-white/5 border border-white/5 rounded-xl p-4 flex flex-col items-center text-center hover:bg-white/10 transition-colors group cursor-pointer shadow-lg">
                          <img src={friend.avatar} alt={friend.name} className="w-24 h-24 rounded-full object-cover mb-3 group-hover:scale-105 transition-transform shadow-lg border-2 border-transparent group-hover:border-[var(--color-brand-primary)]" />
                          <span className="font-bold font-heading text-sm">{friend.name}</span>
                          <span className="text-xs text-white/50 mt-1">Mutual Friends</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* --- PHOTOS TAB --- */}
                {activeTab === 'Photos' && (
                  <div className="max-w-6xl mx-auto">
                    {renderPhotosTab()}
                  </div>
                )}

                {/* --- PROGRESS TAB --- */}
                {activeTab === 'Progress' && (
                  <div className="max-w-6xl mx-auto">
                    {renderProgressSection()}
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Story Viewer Lightbox */}
      <AnimatePresence>
        {viewingStory && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewingStory(null)}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <button onClick={() => setViewingStory(null)} className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors">
              <X size={24} />
            </button>
            <motion.img 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              src={viewingStory} 
              alt="Story" 
              className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
