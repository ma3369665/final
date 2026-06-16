import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudyStore } from '../../../store/useStudyStore';
import { FileText, Plus, ChevronRight, ChevronDown, X, Menu, Image as ImageIcon, Smile, Lock, Globe, Share2, Download, Clock, Check, LayoutList, Sparkles, UserPlus, Search, Star, Maximize2, Minimize2, Copy, Info, Calendar, Hash } from 'lucide-react';
import BlockEditor from './BlockEditor';

const COVER_OPTIONS = [
  { id: 'c1', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=2000', label: 'Cyberpunk Circuit' },
  { id: 'c2', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=2000', label: 'Deep Space Nebula' },
  { id: 'c3', url: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&q=80&w=2000', label: 'Minimalist Study Desk' },
  { id: 'c4', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=2000', label: 'Serene Sunset' },
  { id: 'c5', url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=2000', label: 'Microscopic Biology' },
  { id: 'c6', url: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&q=80&w=2000', label: 'Renaissance Architecture' }
];

const ICON_OPTIONS = ['📝', '🔬', '🏛️', '🚀', '💡', '🧠', '🧬', '📚', '🎯', '⚡', '💻', '🪐', '🎨', '🔥', '⭐', '🏆', '💎', '📌', '📁', '📊'];

export default function Workspace() {
  const { pages, activePageId, setActivePage, addPage, updatePage, deletePage } = useStudyStore();
  const [editingPageId, setEditingPageId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  
  // Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const showSidebar = isSidebarOpen || isHovered;
  const [sidebarSearch, setSidebarSearch] = useState('');
  
  // Focus Mode
  const [isFocusMode, setIsFocusMode] = useState(false);
  
  // TOC
  const [isTocCollapsed, setIsTocCollapsed] = useState(false);
  const [activeHeadingIdx, setActiveHeadingIdx] = useState(0);
  
  // Page Info Tooltip
  const [showPageInfo, setShowPageInfo] = useState(false);
  
  const activePage = pages.find(p => p.id === activePageId);

  // Filtered pages for sidebar search
  const documentPages = pages.filter(p => p.type === 'document');
  const favoritePages = documentPages.filter(p => p.isFavorite);
  const filteredPages = sidebarSearch.trim()
    ? documentPages.filter(p => (p.title || 'Untitled').toLowerCase().includes(sidebarSearch.toLowerCase()))
    : documentPages;

  // Modern Modal States
  const [isCoverModalOpen, setIsCoverModalOpen] = useState(false);
  const [customCoverUrl, setCustomCoverUrl] = useState('');
  const [isIconModalOpen, setIsIconModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [collaboratorEmail, setCollaboratorEmail] = useState('');
  const [collaboratorsList, setCollaboratorsList] = useState([
    { email: 'advisor@growgress.edu', role: 'Editor' },
    { email: 'peer.student@growgress.edu', role: 'Viewer' }
  ]);
  const [toastMessage, setToastMessage] = useState(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Time-ago helper
  const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleTitleChange = (e) => {
    updatePage(activePageId, { title: e.target.value });
  };

  // Helper to parse HTML content for stats & mini-map
  const getTextContent = (html) => {
    if (typeof document === 'undefined' || !html) return '';
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  const getHeadings = (html) => {
    if (typeof document === 'undefined' || !html) return [];
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const headingElements = tmp.querySelectorAll('h1, h2, h3');
    return Array.from(headingElements).map((el, idx) => ({
      id: el.id || `h-${idx}`,
      type: el.tagName.toLowerCase(),
      content: el.textContent || el.innerText || ''
    }));
  };

  const wordCount = activePage ? getTextContent(activePage.content).trim().split(/\s+/).filter(Boolean).length : 0;
  const readingTime = Math.ceil(wordCount / 200);
  const headings = activePage ? getHeadings(activePage.content) : [];

  return (
    <div className="flex w-full min-h-full bg-transparent pointer-events-auto relative font-sans text-slate-200">
      
      {/* Invisible Hover Trigger on Left Edge */}
      <div 
        className="absolute left-0 top-0 w-8 h-full cursor-e-resize z-40"
        onMouseEnter={() => setIsHovered(true)}
      />

      {/* Sidebar - Pages Navigation */}
      <motion.div 
        className="fixed md:sticky top-0 h-full min-h-screen border-r border-white/10 bg-[#050505] flex flex-col pt-14 z-50 overflow-hidden relative"
        initial={{ width: 0 }}
        animate={{ width: showSidebar && !isFocusMode ? 256 : 0 }}
        transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="w-64 h-full flex flex-col min-w-[256px]">
          <div className="p-4 border-b border-white/10 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={`p-1 rounded transition-colors ${
                  isSidebarOpen ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
                title={isSidebarOpen ? "Unlock Sidebar" : "Lock Sidebar"}
              >
                <Menu size={16} />
              </button>
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Notes</h3>
            </div>
            <div className="flex gap-1">
              <button 
                onClick={() => addPage('New Document', 'document')}
                className="p-1 hover:bg-white/10 rounded text-emerald-400 hover:text-emerald-300 transition-colors"
                title="Add Note"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Sidebar Search */}
          <div className="px-3 pt-3 pb-1">
            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 rounded-xl px-3 py-2 focus-within:border-emerald-500/40 transition-colors">
              <Search size={14} className="text-slate-500 shrink-0" />
              <input 
                type="text" 
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Search notes..." 
                className="flex-1 bg-transparent text-xs text-white placeholder-slate-500 outline-none min-w-0"
              />
              {sidebarSearch && (
                <button onClick={() => setSidebarSearch('')} className="text-slate-500 hover:text-white transition-colors">
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-hide">

            {/* Favorites Section */}
            {favoritePages.length > 0 && !sidebarSearch.trim() && (
              <div className="mb-3">
                <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold text-yellow-500/70 uppercase tracking-widest">
                  <Star size={10} className="fill-current" />
                  <span>Favorites</span>
                </div>
                {favoritePages.map(page => (
                  <div
                    key={`fav-${page.id}`}
                    onClick={() => setActivePage(page.id)}
                    className={`group w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm text-left transition-colors cursor-pointer ${
                      activePageId === page.id 
                        ? 'bg-emerald-500/20 text-emerald-400 font-medium' 
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Star size={12} className="text-yellow-500 fill-yellow-500 shrink-0" />
                    <span className="flex-1 truncate text-xs">{page.title || 'Untitled'}</span>
                  </div>
                ))}
                <div className="h-px bg-white/5 mx-2 mt-2" />
              </div>
            )}

            {/* All Pages */}
            {!sidebarSearch.trim() && (
              <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                <FileText size={10} />
                <span>All Documents</span>
              </div>
            )}
            {filteredPages.map(page => (
              <div
                key={page.id}
                onClick={() => setActivePage(page.id)}
                className={`group w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-left transition-all cursor-pointer ${
                  activePageId === page.id 
                    ? 'bg-emerald-500/15 text-emerald-400 font-medium ring-1 ring-emerald-500/20' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {page.icon ? (
                  <span className="w-4 h-4 flex items-center justify-center text-xs shrink-0">
                    {typeof page.icon === 'string' && (page.icon.startsWith('data:image') || page.icon.startsWith('http')) ? (
                      <img src={page.icon} alt="" className="w-4 h-4 object-cover rounded" />
                    ) : (
                      page.icon
                    )}
                  </span>
                ) : (
                  <FileText size={14} className="shrink-0 opacity-60" />
                )}
                <div className="flex-1 min-w-0">
                  {editingPageId === page.id ? (
                    <input
                      type="text"
                      autoFocus
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onBlur={() => {
                        updatePage(page.id, { title: editingTitle.trim() || 'Untitled' });
                        setEditingPageId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          updatePage(page.id, { title: editingTitle.trim() || 'Untitled' });
                          setEditingPageId(null);
                        } else if (e.key === 'Escape') {
                          setEditingPageId(null);
                        }
                      }}
                      className="w-full bg-black/40 border border-white/10 text-white px-2 py-0.5 rounded text-xs focus:outline-none focus:border-emerald-500 min-w-0"
                    />
                  ) : (
                    <>
                      <span 
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setEditingPageId(page.id);
                          setEditingTitle(page.title || 'Untitled');
                        }}
                        className="block truncate text-[13px]"
                      >
                        {page.title || 'Untitled'}
                      </span>
                      {page.updatedAt && (
                        <span className="block text-[10px] text-slate-600 mt-0.5">{timeAgo(page.updatedAt)}</span>
                      )}
                    </>
                  )}
                </div>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      updatePage(page.id, { isFavorite: !page.isFavorite });
                      triggerToast(page.isFavorite ? 'Removed from favorites' : 'Added to favorites');
                    }}
                    className={`p-1 rounded-md transition-all ${page.isFavorite ? 'text-yellow-500' : 'text-slate-500 hover:text-yellow-400'}`}
                    title={page.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star size={12} className={page.isFavorite ? 'fill-current' : ''} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePage(page.id);
                    }}
                    className="p-1 rounded-md text-slate-500 hover:bg-red-500/20 hover:text-red-400 transition-all"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>
            ))}

            {filteredPages.length === 0 && sidebarSearch.trim() && (
              <div className="px-3 py-6 text-center">
                <Search size={20} className="mx-auto text-slate-600 mb-2" />
                <p className="text-xs text-slate-500">No notes match "{sidebarSearch}"</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-transparent relative overflow-y-auto scrollbar-hide">
        
        <div className="flex items-center justify-between px-6 py-3 border-b border-white/5 bg-[#050505]/60 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-3 text-sm text-slate-400">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`p-1.5 rounded-lg transition-all ${
                isSidebarOpen ? 'bg-white/10 text-white shadow-inner' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              title="Toggle Sidebar"
            >
              <Menu size={16} />
            </button>
            <div className="flex items-center gap-1.5 font-medium text-xs">
              <span className="text-slate-500">Notes</span>
              <ChevronRight size={12} className="opacity-40" />
              <span className="text-slate-200 max-w-[180px] truncate">{activePage?.title || 'Untitled'}</span>
            </div>
          </div>

          {activePage && (
            <div className="flex items-center gap-2 flex-wrap">
              <div className="hidden sm:flex items-center gap-2.5 px-2.5 py-1 bg-white/[0.03] border border-white/8 rounded-lg text-[11px] font-bold text-slate-400">
                <span className="flex items-center gap-1"><Hash size={11} className="text-emerald-500" />{wordCount}</span>
                <span className="text-white/10">|</span>
                <span className="flex items-center gap-1"><Clock size={11} className="text-blue-400" />{readingTime}m</span>
              </div>

              {/* Copy All */}
              <button 
                onClick={() => {
                  const text = getTextContent(activePage.content);
                  navigator.clipboard.writeText(text);
                  triggerToast("Document copied to clipboard!");
                }}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                title="Copy All Text"
              >
                <Copy size={15} />
              </button>

              {/* Page Info */}
              <div className="relative">
                <button 
                  onClick={() => setShowPageInfo(!showPageInfo)}
                  className={`p-1.5 rounded-lg transition-all ${showPageInfo ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                  title="Page Info"
                >
                  <Info size={15} />
                </button>
                <AnimatePresence>
                  {showPageInfo && (
                    <motion.div
                      initial={{ opacity: 0, y: -5, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -5, scale: 0.95 }}
                      className="absolute right-0 top-10 w-56 bg-slate-900 border border-white/10 rounded-xl p-4 shadow-2xl z-50 space-y-2.5"
                    >
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-white/5 pb-2">Page Details</h4>
                      <div className="text-[11px] text-slate-300 flex items-center gap-2"><Calendar size={12} className="text-emerald-400" /><span>Created: {activePage.createdAt ? new Date(activePage.createdAt).toLocaleDateString() : 'Unknown'}</span></div>
                      <div className="text-[11px] text-slate-300 flex items-center gap-2"><Clock size={12} className="text-blue-400" /><span>Modified: {activePage.updatedAt ? timeAgo(activePage.updatedAt) : 'Unknown'}</span></div>
                      <div className="text-[11px] text-slate-300 flex items-center gap-2"><Hash size={12} className="text-fuchsia-400" /><span>{wordCount} words · {getTextContent(activePage.content).length} chars</span></div>
                      <div className="text-[11px] text-slate-300 flex items-center gap-2"><LayoutList size={12} className="text-yellow-400" /><span>{headings.length} headings</span></div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Focus Mode */}
              <button 
                onClick={() => setIsFocusMode(!isFocusMode)}
                className={`p-1.5 rounded-lg transition-all ${isFocusMode ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                title={isFocusMode ? "Exit Focus Mode" : "Focus Mode"}
              >
                {isFocusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>

              <div className="w-px h-5 bg-white/10 mx-0.5" />

              <button 
                onClick={() => {
                  const textContent = `# ${activePage.title || 'Untitled'}\n\n` + getTextContent(activePage.content);
                  const blob = new Blob([textContent], { type: 'text/markdown' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${(activePage.title || 'untitled').toLowerCase().replace(/\s+/g, '_')}.md`;
                  a.click();
                  triggerToast("Document exported as Markdown!");
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white/[0.04] hover:bg-white/10 text-white border border-white/8 rounded-lg text-[11px] font-bold transition-all"
                title="Export as Markdown"
              >
                <Download size={13} className="text-emerald-400" />
                <span className="hidden md:inline">Export</span>
              </button>

              <button 
                onClick={() => setIsShareModalOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-lg text-[11px] font-bold transition-all shadow-lg shadow-emerald-500/20"
                title="Share & Privacy Settings"
              >
                <Share2 size={13} />
                <span className="hidden md:inline">Share</span>
              </button>
            </div>
          )}
        </div>

        {/* Content Body */}
        {activePage ? (
          <div className="flex-1 flex flex-col relative">
            {/* Page Cover */}
            {activePage.cover && (
              <div className="w-full h-48 md:h-64 relative group flex-shrink-0 overflow-hidden">
                <img src={activePage.cover} alt="Cover" className="w-full h-full object-cover" />
                {/* Gradient overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] via-[#0a0a0b]/30 to-transparent pointer-events-none" />
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  <button 
                    onClick={() => setIsCoverModalOpen(true)}
                    className="bg-black/60 text-white px-3 py-1.5 rounded-lg text-xs backdrop-blur-md border border-white/10 hover:bg-black/80 font-bold flex items-center gap-1.5"
                  >
                    <ImageIcon size={14} className="text-emerald-400" /> Change Cover
                  </button>
                  <button 
                    onClick={() => updatePage(activePage.id, { cover: null })}
                    className="bg-black/60 text-white px-3 py-1.5 rounded-lg text-xs backdrop-blur-md border border-white/10 hover:bg-black/80 font-bold"
                  >
                    Remove Cover
                  </button>
                </div>
              </div>
            )}
            
            <div className="flex-1 w-full flex flex-col lg:flex-row gap-8 items-start max-w-7xl mx-auto px-8 lg:px-12 pb-32 relative">
              
              {/* Left/Main Column: Page Content */}
              <div className="flex-1 w-full flex flex-col relative min-w-0">
                {/* Page Icon */}
                {activePage.icon && (
                  <div className="relative group -mt-16 mb-4 z-10 w-fit cursor-pointer" onClick={() => setIsIconModalOpen(true)}>
                    <div className="w-20 h-20 md:w-24 md:h-24 text-5xl md:text-6xl flex items-center justify-center bg-[#131314] rounded-2xl md:rounded-3xl border-4 border-[#131314] shadow-2xl group-hover:bg-[#1e1f22] transition-colors">
                      {activePage.icon.startsWith('data:image') || activePage.icon.startsWith('http') ? (
                        <img src={activePage.icon} alt="Page Icon" className="w-full h-full object-cover rounded-2xl md:rounded-3xl shadow-lg" />
                      ) : (
                        activePage.icon
                      )}
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); updatePage(activePage.id, { icon: null }); }}
                      className="absolute -top-2 -right-2 bg-black/60 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-md border border-white/10 hover:bg-red-500/20 hover:text-red-400"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-4 text-slate-500 text-sm mb-4">
                  {!activePage.icon && (
                    <button onClick={() => setIsIconModalOpen(true)} className="hover:text-emerald-400 flex items-center gap-1.5 transition-colors font-medium">
                      <Smile size={14} /> Add Icon
                    </button>
                  )}
                  {!activePage.cover && (
                    <button onClick={() => setIsCoverModalOpen(true)} className="hover:text-emerald-400 flex items-center gap-1.5 transition-colors font-medium">
                      <ImageIcon size={14} /> Add Cover
                    </button>
                  )}
                </div>

                {/* Title Input */}
                <div className="flex items-center justify-between gap-4 mb-8 border-b border-white/10 pb-6">
                  <input
                    type="text"
                    value={activePage.title}
                    onChange={handleTitleChange}
                    placeholder="Untitled Note"
                    className="text-4xl lg:text-5xl font-black font-heading text-white bg-transparent outline-none border-none w-full placeholder-slate-600 focus:placeholder-slate-700 p-0"
                  />
                </div>
                
                {/* Render Editor */}
                <div className="flex-1 flex flex-col relative min-h-[400px]">
                  <BlockEditor pageId={activePage.id} initialContent={activePage.content} />
                </div>
              </div>

              {/* Right Column: Floating Table of Contents Mini-Map */}
              {!isFocusMode && (
                <div className="w-64 hidden lg:flex flex-col sticky top-24 shrink-0">
                  <div className="bg-white/[0.02] border border-white/10 rounded-2xl shadow-xl backdrop-blur-xl overflow-hidden">
                    <button 
                      onClick={() => setIsTocCollapsed(!isTocCollapsed)}
                      className="w-full flex items-center justify-between gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider p-4 hover:bg-white/[0.02] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <LayoutList size={14} className="text-emerald-400" />
                        <span>Contents</span>
                        <span className="text-[10px] text-slate-600 normal-case font-medium">({headings.length})</span>
                      </span>
                      <ChevronDown size={14} className={`transition-transform duration-200 ${isTocCollapsed ? '-rotate-90' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {!isTocCollapsed && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 flex">
                            {/* Reading Progress Line */}
                            <div className="w-0.5 bg-white/5 rounded-full mr-3 shrink-0 relative">
                              <motion.div 
                                className="w-full bg-emerald-500 rounded-full absolute top-0 left-0"
                                style={{ height: headings.length > 0 ? `${Math.min(100, ((activeHeadingIdx + 1) / headings.length) * 100)}%` : '0%' }}
                                transition={{ duration: 0.3 }}
                              />
                            </div>
                            <div className="flex flex-col gap-1 flex-1 max-h-[55vh] overflow-y-auto pr-1 scrollbar-hide">
                              {headings.length === 0 ? (
                                <span className="text-[11px] text-slate-600 italic py-2">Add headings (H1, H2, H3) to build your outline.</span>
                              ) : (
                                headings.map((h, idx) => {
                                  const isActive = idx === activeHeadingIdx;
                                  const indent = h.type === 'h1' ? 'pl-0' : h.type === 'h2' ? 'pl-3' : 'pl-6';
                                  const textStyle = h.type === 'h1' ? 'font-bold' : h.type === 'h2' ? 'font-medium' : 'text-[11px]';
                                  return (
                                    <div 
                                      key={idx} 
                                      onClick={() => {
                                        setActiveHeadingIdx(idx);
                                        const el = document.getElementById(h.id);
                                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                      }}
                                      className={`text-xs truncate cursor-pointer transition-all py-1.5 px-2 rounded-lg ${indent} ${textStyle} ${
                                        isActive 
                                          ? 'text-emerald-400 bg-emerald-500/10' 
                                          : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
                                      }`}
                                      title={h.content}
                                    >
                                      {h.content}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )}

            </div>
          </div>
        ) : (
          /* Premium Empty State */
          <div className="flex-1 flex items-center justify-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center gap-6 text-center max-w-sm px-6"
            >
              <div className="relative">
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-emerald-500/20 via-blue-500/10 to-fuchsia-500/20 flex items-center justify-center border border-white/10 shadow-2xl">
                  <FileText size={36} className="text-emerald-400" />
                </div>
                <motion.div 
                  className="absolute -top-2 -right-2 w-8 h-8 rounded-xl bg-yellow-500/20 flex items-center justify-center border border-yellow-500/20"
                  animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                >
                  <Sparkles size={14} className="text-yellow-400" />
                </motion.div>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">Start Writing</h3>
                <p className="text-sm text-slate-400 leading-relaxed">Select a document from the sidebar or create a new one to begin your study notes.</p>
              </div>
              <button 
                onClick={() => addPage('New Document', 'document')}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30"
              >
                <Plus size={16} />
                New Document
              </button>
            </motion.div>
          </div>
        )}
      </div>

      {/* --- PORTALED MODALS FOR PREMIUM NOTION/SAAS EXPERIENCE --- */}

      {/* Cover Gallery Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isCoverModalOpen && (
            <div className="fixed inset-0 z-[700] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-6 max-w-2xl w-full shadow-2xl flex flex-col gap-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <ImageIcon size={20} className="text-emerald-400" /> Cover Gallery
                  </h3>
                  <button onClick={() => setIsCoverModalOpen(false)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-80 overflow-y-auto scrollbar-hide pr-1">
                  {COVER_OPTIONS.map(c => (
                    <div 
                      key={c.id} 
                      onClick={() => { updatePage(activePage.id, { cover: c.url }); setIsCoverModalOpen(false); triggerToast("Cover image updated successfully!"); }}
                      className={`relative h-28 rounded-2xl overflow-hidden cursor-pointer group border-2 transition-all ${activePage?.cover === c.url ? 'border-emerald-500 ring-4 ring-emerald-500/20 shadow-lg shadow-emerald-500/20 scale-105' : 'border-white/10 hover:border-white/40'}`}
                    >
                      <img src={c.url} alt={c.label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                        <span className="text-[10px] font-bold text-white truncate">{c.label}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-4 pt-4 border-t border-white/10">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-300">Upload Cover Image File</label>
                    <label className="flex items-center justify-center w-full h-14 px-4 transition bg-black/40 border-2 border-white/10 border-dashed rounded-xl appearance-none cursor-pointer hover:border-emerald-500/50 focus:outline-none shadow-inner">
                      <span className="flex items-center space-x-2 text-xs font-bold text-slate-300">
                        <ImageIcon size={16} className="text-emerald-400" />
                        <span>Select image file from computer...</span>
                      </span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            updatePage(activePage.id, { cover: reader.result });
                            setIsCoverModalOpen(false);
                            triggerToast("Cover image uploaded successfully!");
                          };
                          reader.readAsDataURL(file);
                        }
                      }} />
                    </label>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-300">Custom Image URL</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={customCoverUrl}
                        onChange={(e) => setCustomCoverUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/..." 
                        className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500/50 transition-colors shadow-inner"
                      />
                      <button 
                        onClick={() => {
                          if (customCoverUrl.trim()) {
                            updatePage(activePage.id, { cover: customCoverUrl.trim() });
                            setCustomCoverUrl('');
                            setIsCoverModalOpen(false);
                            triggerToast("Custom cover applied successfully!");
                          }
                        }}
                        disabled={!customCoverUrl.trim()}
                        className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-xs"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* Icon Picker Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isIconModalOpen && (
            <div className="fixed inset-0 z-[700] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-6 max-w-sm w-full shadow-2xl flex flex-col gap-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <Smile size={20} className="text-yellow-400" /> Choose Document Icon
                  </h3>
                  <button onClick={() => setIsIconModalOpen(false)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-4 max-h-60 overflow-y-auto scrollbar-hide pr-1">
                  {ICON_OPTIONS.map((emoji, idx) => (
                    <button 
                      key={idx}
                      onClick={() => { updatePage(activePage.id, { icon: emoji }); setIsIconModalOpen(false); triggerToast("Document icon updated!"); }}
                      className={`h-16 text-3xl flex items-center justify-center rounded-2xl bg-white/[0.02] border transition-all hover:scale-110 ${activePage?.icon === emoji ? 'border-yellow-500 bg-yellow-500/10 ring-4 ring-yellow-500/20 shadow-lg shadow-yellow-500/20' : 'border-white/10 hover:border-white/30 hover:bg-white/[0.05]'}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-2 pt-4 border-t border-white/10">
                  <label className="text-xs font-bold text-slate-300">Upload Custom Icon Image</label>
                  <label className="flex items-center justify-center w-full h-12 px-4 transition bg-black/40 border-2 border-white/10 border-dashed rounded-xl appearance-none cursor-pointer hover:border-yellow-500/50 focus:outline-none shadow-inner">
                    <span className="flex items-center space-x-2 text-xs font-bold text-slate-300">
                      <ImageIcon size={16} className="text-yellow-400" />
                      <span>Select image file (PNG/JPG)...</span>
                    </span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          updatePage(activePage.id, { icon: reader.result });
                          setIsIconModalOpen(false);
                          triggerToast("Custom icon uploaded successfully!");
                        };
                        reader.readAsDataURL(file);
                      }
                    }} />
                  </label>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* Share / Privacy Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isShareModalOpen && (
            <div className="fixed inset-0 z-[700] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <Share2 size={20} className="text-emerald-400" /> Share Document
                  </h3>
                  <button onClick={() => setIsShareModalOpen(false)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>

                {/* Public Access Toggle */}
                <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${activePage?.isPublic ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                      {activePage?.isPublic ? <Globe size={20} /> : <Lock size={20} />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{activePage?.isPublic ? 'Public Access' : 'Private Document'}</h4>
                      <p className="text-xs text-slate-400">{activePage?.isPublic ? 'Anyone with the link can view' : 'Only collaborators can access'}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      updatePage(activePage.id, { isPublic: !activePage?.isPublic });
                      triggerToast(activePage?.isPublic ? "Document is now private" : "Document is now public");
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activePage?.isPublic ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30' : 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20'}`}
                  >
                    {activePage?.isPublic ? 'Make Private' : 'Publish'}
                  </button>
                </div>

                {/* Public Link Copy */}
                {activePage?.isPublic && (
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-300">Public Share Link</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        readOnly
                        value={`https://growgress.app/shared/${activePage?.id}`}
                        className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-300 select-all outline-none"
                      />
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(`https://growgress.app/shared/${activePage?.id}`);
                          triggerToast("Public link copied to clipboard!");
                        }}
                        className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all text-xs flex items-center gap-1.5"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                )}

                {/* Invite Collaborators */}
                <div className="flex flex-col gap-3 pt-2 border-t border-white/10">
                  <label className="text-xs font-bold text-slate-300">Invite Collaborators</label>
                  <div className="flex gap-2">
                    <input 
                      type="email" 
                      value={collaboratorEmail}
                      onChange={(e) => setCollaboratorEmail(e.target.value)}
                      placeholder="colleague@growgress.edu" 
                      className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500/50 transition-colors shadow-inner"
                    />
                    <button 
                      onClick={() => {
                        if (collaboratorEmail.trim()) {
                          setCollaboratorsList(prev => [...prev, { email: collaboratorEmail.trim(), role: 'Editor' }]);
                          setCollaboratorEmail('');
                          triggerToast("Invitation sent successfully!");
                        }
                      }}
                      disabled={!collaboratorEmail.trim()}
                      className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-xs flex items-center gap-1.5"
                    >
                      <UserPlus size={14} /> Invite
                    </button>
                  </div>

                  {/* Collaborators List */}
                  <div className="flex flex-col gap-2 mt-2 max-h-36 overflow-y-auto scrollbar-hide pr-1">
                    {collaboratorsList.map((collab, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-xs">
                        <span className="text-slate-300 font-medium truncate">{collab.email}</span>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold text-[10px] border border-emerald-500/20">{collab.role}</span>
                          <button onClick={() => setCollaboratorsList(prev => prev.filter(item => item.email !== collab.email))} className="text-slate-500 hover:text-red-400 transition-colors p-1">
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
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
              className="fixed bottom-8 right-8 z-[800] bg-slate-900/95 backdrop-blur-xl border border-emerald-500/30 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 ring-1 ring-white/10"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
                <Sparkles size={16} />
              </div>
              <span className="text-xs font-bold text-white">{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

    </div>
  );
}

