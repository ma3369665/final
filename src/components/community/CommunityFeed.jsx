import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Heart, Repeat2, Share, Image as ImageIcon, Smile, BarChart2, MoreHorizontal, Send, BadgeCheck, Search, Sparkles, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useCommunityStore from '../../store/useCommunityStore';
import { useAuthStore } from '../../store/useAuthStore';

const EMOJIS = ['🚀', '🔥', '💻', '☕', '🌟', '🧠', '⚡', '💯', '🎯', '✨', '📚', '💪', '🎮', '💡', '🎉'];

function EmojiPickerPopover({ onSelect, onClose }) {
  return (
    <div className="absolute z-50 bottom-full mb-2 bg-slate-900 border border-white/10 rounded-xl shadow-2xl p-3 w-64">
      <div className="grid grid-cols-5 gap-2">
        {EMOJIS.map(emoji => (
          <button 
            key={emoji} 
            onClick={() => { onSelect(emoji); onClose(); }}
            className="text-2xl hover:bg-white/10 rounded-lg p-2 transition-colors flex items-center justify-center"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}

const useAutosizeTextArea = (textAreaRef, value) => {
  useEffect(() => {
    if (textAreaRef.current) {
      textAreaRef.current.style.height = "0px";
      const scrollHeight = textAreaRef.current.scrollHeight;
      textAreaRef.current.style.height = scrollHeight + "px";
    }
  }, [textAreaRef, value]);
};

function PostCard({ post }) {
  const { toggleLikePost, repostPost, addCommentToPost, setCurrentView, setViewedUserId } = useCommunityStore();
  const { user: currentUser } = useAuthStore();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const isVerified = post.author.id === 'u2' || post.author.id === 'me' || post.author.id === 'sys';

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addCommentToPost(post.id, commentText);
    setCommentText('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, backgroundColor: 'rgba(255,255,255,0.03)' }}
      className="bg-[#0a0c10]/40 border border-white/5 rounded-3xl p-6 mb-4 cursor-pointer flex gap-4 shadow-lg transition-all relative overflow-hidden group"
    >
      {/* Background Hover Glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 transition-opacity pointer-events-none" />
      
      {/* Avatar Column */}
      <div className="flex flex-col items-center relative z-10">
        <div 
          onClick={(e) => { e.stopPropagation(); setViewedUserId(post.author.id === currentUser.id || post.author.id === 'me' ? null : post.author.id); setCurrentView('Profile'); }}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-600 shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center justify-center text-white font-bold text-sm shrink-0 cursor-pointer hover:scale-105 transition-transform overflow-hidden border-2 border-[#0a0c10]"
        >
          {post.author.id === currentUser?.id || post.author.id === 'me' ? (
            currentUser?.profileImage ? <img src={currentUser.profileImage} alt="Me" className="w-full h-full object-cover" /> : (currentUser?.avatar || (currentUser?.name || '?')[0])
          ) : (
            post.author.profileImage ? <img src={post.author.profileImage} alt={post.author.name} className="w-full h-full object-cover" /> : (post.author.avatar || (post.author.name || '?')[0])
          )}
        </div>
        {showComments && <div className="w-0.5 flex-1 bg-gradient-to-b from-white/10 to-transparent mt-3 rounded-full"></div>}
      </div>

      {/* Content Column */}
      <div className="flex-1 min-w-0 pb-1">
        {/* Header */}
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5 truncate">
            <span 
              onClick={(e) => { e.stopPropagation(); setViewedUserId(post.author.id === currentUser.id || post.author.id === 'me' ? null : post.author.id); setCurrentView('Profile'); }}
              className="font-bold text-white text-[16px] hover:underline cursor-pointer truncate tracking-tight"
            >
              {post.author.id === currentUser.id || post.author.id === 'me' ? currentUser.name : post.author.name}
            </span>
            {isVerified && <BadgeCheck size={16} className="text-emerald-400 fill-current shrink-0" />}
            <span className="text-slate-400 text-sm truncate font-medium">{post.author.handle}</span>
            <span className="text-slate-500 text-sm mx-0.5">·</span>
            <span className="text-slate-500 text-xs font-medium hover:underline shrink-0">{post.timestamp}</span>
          </div>
          <button className="text-slate-400 hover:text-emerald-400 p-2 rounded-xl hover:bg-white/5 transition-colors">
            <MoreHorizontal size={18} />
          </button>
        </div>

        {/* Post Body */}
        <p className="text-slate-200 text-[15px] leading-relaxed mb-4 whitespace-pre-wrap font-medium">
          {post.content}
        </p>

        {/* Post Image Attachment */}
        {post.imageUrl && (
          <div className="mb-4 rounded-2xl overflow-hidden border border-white/10">
            <img src={post.imageUrl} alt="Post attachment" className="w-full max-h-96 object-cover" />
          </div>
        )}

        {/* Action Bar */}
        <div className="flex justify-between text-slate-400 pr-8 md:pr-16 max-w-lg">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowComments(!showComments); }}
            className="flex items-center gap-2 group transition-colors hover:text-cyan-400"
          >
            <div className="p-2 rounded-full group-hover:bg-cyan-500/20 transition-colors">
              <MessageCircle size={18} />
            </div>
            <span className="text-sm font-medium">{(post.comments || []).length > 0 ? (post.comments || []).length : ''}</span>
          </button>

          <button 
            onClick={(e) => { e.stopPropagation(); repostPost(post.id); }}
            className={`flex items-center gap-2 group transition-colors ${post.isRepostedByMe ? 'text-emerald-400' : 'hover:text-emerald-400'}`}
          >
            <div className={`p-2 rounded-full transition-colors ${post.isRepostedByMe ? 'bg-emerald-500/20' : 'group-hover:bg-emerald-500/20'}`}>
              <Repeat2 size={18} />
            </div>
            <span className="text-sm font-medium">{post.reposts > 0 ? post.reposts : ''}</span>
          </button>

          <button 
            onClick={(e) => { e.stopPropagation(); toggleLikePost(post.id); }}
            className={`flex items-center gap-2 group transition-colors ${post.isLikedByMe ? 'text-pink-500' : 'hover:text-pink-500'}`}
          >
            <div className={`p-2 rounded-full transition-colors ${post.isLikedByMe ? 'bg-pink-500/20' : 'group-hover:bg-pink-500/20'}`}>
              <Heart size={18} className={post.isLikedByMe ? 'fill-current' : ''} />
            </div>
            <span className="text-sm font-medium">{post.likes > 0 ? post.likes : ''}</span>
          </button>

          <button onClick={(e) => e.stopPropagation()} className="flex items-center gap-2 hover:text-emerald-400 group transition-colors">
            <div className="p-2 rounded-full group-hover:bg-emerald-500/20 transition-colors">
              <BarChart2 size={18} />
            </div>
            <span className="text-sm font-medium">{post.views > 0 ? post.views : ''}</span>
          </button>
        </div>

        {/* Threaded Comments */}
        <AnimatePresence>
          {showComments && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mt-4"
              onClick={(e) => e.stopPropagation()}
            >
              {(post.comments || []).length > 0 && (
                <div className="space-y-4 mb-4">
                  {(post.comments || []).map(c => (
                    <div key={c.id} className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0 mt-1 overflow-hidden">
                        {c.authorId === currentUser?.id || c.authorId === 'me' ? (
                          currentUser?.profileImage ? <img src={currentUser.profileImage} alt="Me" className="w-full h-full object-cover" /> : (currentUser?.avatar || (currentUser?.name || '?')[0])
                        ) : (
                          c.profileImage ? <img src={c.profileImage} alt={c.authorName} className="w-full h-full object-cover" /> : (c.authorAvatar || (c.authorName || '?')[0])
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="font-bold text-[14px] text-white hover:underline cursor-pointer">
                            {c.authorId === currentUser.id || c.authorId === 'me' ? currentUser.name : c.authorName}
                          </span>
                          <span className="text-sm text-slate-400">{c.authorId === currentUser.id || c.authorId === 'me' ? currentUser.handle : c.handle}</span>
                          <span className="text-xs text-slate-500 mx-0.5">·</span>
                          <span className="text-xs text-slate-400 hover:underline">{c.timestamp}</span>
                        </div>
                        <p className="text-[14px] text-slate-200 font-medium">{c.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <form onSubmit={handleCommentSubmit} className="flex gap-3 items-center pt-2">
                <div className="w-8 h-8 rounded-full border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-xs font-bold text-emerald-400 shrink-0 overflow-hidden">
                  {currentUser?.profileImage ? (
                    <img src={currentUser.profileImage} alt="Me" className="w-full h-full object-cover" />
                  ) : (
                    currentUser?.avatar || (currentUser?.name || '?')[0]
                  )}
                </div>
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Post your reply"
                  className="flex-1 bg-slate-900/50 rounded-full px-4 py-2 text-sm text-white border border-white/5 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors"
                />
                <button 
                  type="submit" 
                  disabled={!commentText.trim()}
                  className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-full disabled:opacity-50 transition-colors text-sm"
                >
                  Reply
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </motion.div>
  );
}

function RightSidebar() {
  const { posts } = useCommunityStore();
  
  const hashtags = {};
  (posts || []).forEach(post => {
    if (!post || !post.content) return;
    const tags = post.content.match(/#[\w]+/g);
    if (tags) {
      tags.forEach(tag => {
        hashtags[tag] = (hashtags[tag] || 0) + 1;
      });
    }
  });
  
  const trending = Object.entries(hashtags)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([tag, count]) => ({ tag, count }));

  const displayTrends = trending.length > 0 ? trending : [
    { tag: '#DeepWork', count: 14 },
    { tag: '#React19', count: 8 },
    { tag: '#GlobalFocus', count: 1 }
  ];

  return (
    <div className="hidden lg:block w-[340px] shrink-0 p-6 overflow-y-auto">
      {/* Search Bar */}
      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input 
          type="text" 
          placeholder="Search Community" 
          className="w-full bg-slate-900/50 border border-white/10 text-white rounded-full pl-10 pr-4 py-2.5 focus:outline-none focus:border-emerald-500/50 transition-all text-sm placeholder-slate-500"
        />
      </div>

      {/* Premium Callout */}
      <div className="bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 rounded-2xl p-5 mb-8">
        <h2 className="text-lg font-black text-white mb-2 flex items-center gap-2">
          <Sparkles size={18} className="text-emerald-400" /> PRO Access
        </h2>
        <p className="text-sm font-medium text-slate-300 mb-4 leading-relaxed">Unlock advanced focus analytics, exclusive pets, and a verified badge.</p>
        <button className="w-full bg-emerald-500 hover:bg-emerald-400 transition-all font-bold text-slate-950 py-2 rounded-xl text-sm shadow-lg shadow-emerald-500/20">
          Upgrade Now
        </button>
      </div>

      {/* Trending Topics */}
      <div className="bg-slate-900/30 border border-white/5 rounded-2xl overflow-hidden">
        <h2 className="text-sm font-bold text-slate-400 px-5 py-4 border-b border-white/5 uppercase tracking-wider">Trending Now</h2>
        <div className="flex flex-col">
          {displayTrends.map((trend, idx) => (
            <div key={idx} className="px-5 py-4 hover:bg-white/[0.02] cursor-pointer transition-colors border-b border-white/5 last:border-0">
              <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider mb-1">Community Topic</div>
              <div className="font-bold text-white text-[15px] mb-0.5">{trend.tag}</div>
              <div className="text-[12px] text-slate-400">{trend.count} discussions</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CommunityFeed() {
  const { posts, addPost, addToast, friends, setCurrentView, setViewedUserId } = useCommunityStore();
  const { user: currentUser } = useAuthStore();
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [feedTab, setFeedTab] = useState('foryou'); // foryou, following
  const textAreaRef = useRef(null);
  const fileInputRef = useRef(null);

  useAutosizeTextArea(textAreaRef, newPostContent);

  const handlePostSubmit = () => {
    if (!newPostContent.trim() && !selectedImage) return;
    addPost(newPostContent, selectedImage);
    setNewPostContent('');
    setSelectedImage(null);
    setShowEmojiPicker(false);
    // addPost already toasts
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInsightsClick = () => {
    addToast({ id: Date.now(), text: 'Analytics are only available for your own published posts.', type: 'info' });
  };

  const handleEmojiSelect = (emoji) => {
    const cursor = textAreaRef.current?.selectionStart || newPostContent.length;
    const newText = newPostContent.slice(0, cursor) + emoji + newPostContent.slice(cursor);
    setNewPostContent(newText);
  };

  // Extract friend IDs safely
  const friendIds = (Array.isArray(friends) ? friends : []).map(f => f.id);
  // Filter out any malformed posts from legacy cache
  const validPosts = (posts || []).filter(p => p && p.author && p.author.id);
  
  // Following tab shows posts from friends or me
  const displayedPosts = feedTab === 'foryou' 
    ? validPosts 
    : validPosts.filter(post => friendIds.includes(post.author.id) || post.author.id === 'me');

  return (
    <div className="h-full flex overflow-hidden">
      
      {/* Main Feed Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full bg-transparent">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 bg-[#0a0c10]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between shadow-sm">
          <h1 className="text-xl font-bold font-heading tracking-tight text-white">The Feed</h1>
          <div className="flex items-center gap-4 text-sm font-bold">
            <button 
              onClick={() => setFeedTab('foryou')}
              className={`transition-colors ${feedTab === 'foryou' ? 'text-emerald-400 border-b-2 border-emerald-400 pb-4 -mb-4' : 'text-slate-500 hover:text-slate-300'}`}
            >
              For You
            </button>
            <button 
              onClick={() => setFeedTab('following')}
              className={`transition-colors ${feedTab === 'following' ? 'text-emerald-400 border-b-2 border-emerald-400 pb-4 -mb-4' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Following
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar scroll-smooth px-4 lg:px-8 py-6">
          <div className="max-w-2xl mx-auto">
            {/* Composer */}
            <div className="bg-[#0a0c10]/60 backdrop-blur-xl border border-white/10 rounded-[32px] p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)] mb-8 relative group overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[60px] pointer-events-none transition-opacity group-focus-within:opacity-100 opacity-0" />
              
              <div className="flex gap-4 relative z-10">
                <div 
                  onClick={() => { setViewedUserId(null); setCurrentView('Profile'); }}
                  className="w-12 h-12 rounded-full bg-emerald-500/20 border-2 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)] flex items-center justify-center text-emerald-400 font-bold text-lg shrink-0 cursor-pointer hover:scale-105 transition-transform overflow-hidden"
                >
                  {currentUser.profileImage ? (
                    <img src={currentUser.profileImage} alt="Me" className="w-full h-full object-cover" />
                  ) : (
                    currentUser?.avatar || (currentUser?.name || '?')[0]
                  )}
                </div>
            <div className="flex-1 flex flex-col">
              <textarea
                ref={textAreaRef}
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="Share your progress..."
                rows={1}
                className="w-full bg-transparent text-lg font-medium text-white placeholder-slate-500 resize-none outline-none mb-4 overflow-y-auto min-h-[28px] max-h-40"
              />
              
              {/* Image Preview Area */}
              {selectedImage && (
                <div className="relative w-max mb-4">
                  <img src={selectedImage} alt="Preview" className="h-32 rounded-lg border border-white/10 object-cover" />
                  <button 
                    onClick={() => setSelectedImage(null)}
                    className="absolute -top-2 -right-2 bg-slate-900 border border-white/20 text-white rounded-full p-1 hover:bg-slate-800 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-white/5 relative">
                <div className="flex gap-1 text-emerald-400 relative">
                  <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageUpload} />
                  <button onClick={() => fileInputRef.current?.click()} className="p-2 hover:bg-emerald-500/10 rounded-full transition-colors"><ImageIcon size={18} /></button>
                  <button onClick={handleInsightsClick} className="p-2 hover:bg-emerald-500/10 rounded-full transition-colors"><BarChart2 size={18} /></button>
                  <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="p-2 hover:bg-emerald-500/10 rounded-full transition-colors"><Smile size={18} /></button>
                  
                  {showEmojiPicker && (
                    <EmojiPickerPopover onSelect={handleEmojiSelect} onClose={() => setShowEmojiPicker(false)} />
                  )}
                </div>
                <button 
                  onClick={handlePostSubmit}
                  disabled={!newPostContent.trim() && !selectedImage}
                  className="px-6 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-full disabled:opacity-50 disabled:bg-emerald-500/50 transition-all text-sm"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
            </div>

            {/* Posts Stream */}
            <div className="flex flex-col gap-2">
              <AnimatePresence>
              {displayedPosts.length > 0 ? (
                displayedPosts.map(post => (
                  <PostCard key={post.id} post={post} />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                  <Sparkles size={48} className="mb-4 opacity-20" />
                  <h3 className="text-lg font-bold text-white mb-2">No posts here yet</h3>
                  <p>Follow some users to see their updates here!</p>
                </div>
              )}
            </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar */}
      <RightSidebar />
      
    </div>
  );
}
