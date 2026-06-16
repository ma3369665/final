import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, Smile, Clock, Tag, Folder, Sparkles, BookOpen, Maximize2, Minimize2, Plus, X, Check, Download, FileText, LayoutList, ChevronDown, ChevronRight, Save, Loader2, Hash, Calendar, Eye, EyeOff, Upload, Trash2, Link2, Globe, FileUp, Search, PlusCircle } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { blocksToHtml } from '../../utils/blocksToHtml';
import NotebookEditor from './NotebookEditor';

const COVER_OPTIONS = [
  { id: 'c1', url: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&q=80&w=2000', label: 'Renaissance Architecture' },
  { id: 'c2', url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=2000', label: 'Microscopic Biology' },
  { id: 'c3', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=2000', label: 'Serene Beach Sunset' },
  { id: 'c4', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=2000', label: 'Cyberpunk Circuit Board' },
  { id: 'c5', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=2000', label: 'Deep Space Nebula' },
  { id: 'c6', url: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&q=80&w=2000', label: 'Minimalist Study Desk' }
];
const ICON_OPTIONS = ['🔬','🏛️','🚀','💡','🧠','🧬','📚','🎯','⚡','💻','🪐','🎨','🔥','⭐','🏆','💎','📝','✏️','🎓','📖'];
const FOLDER_OPTIONS = ['University / Semester 1','Research & Thesis','Personal Development','Archives','Biology Department','History Faculty'];

export default function StudyOSNotebook({ activeView }) {
  const { sources, addSource, removeSource, maximizedView, setMaximizedView, customNotebooks, updateCustomNotebook } = useStudyStore();
  const nb = customNotebooks.find(n => n.id === activeView) || customNotebooks[0];
  if (!nb) return null;

  const [title, setTitle] = useState(nb.label);
  const [icon, setIcon] = useState(nb.icon);
  const [coverImage, setCoverImage] = useState(nb.coverImage);
  const [tags, setTags] = useState(nb.tags || []);
  const [folderName, setFolderName] = useState(nb.folderName || 'Workspace');
  const [saveStatus, setSaveStatus] = useState('saved');
  const [showMeta, setShowMeta] = useState(false);
  const [showSources, setShowSources] = useState(true);
  const formatSnippetToHtml = (text) => {
    if (!text) return '';
    return text
      .split('\n')
      .map(line => {
        const clean = line.trim();
        return clean ? `<p>${clean}</p>` : '<p></p>';
      })
      .join('');
  };
  const [focusMode, setFocusMode] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [customCoverUrl, setCustomCoverUrl] = useState('');
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('fuchsia');
  const [toastMessage, setToastMessage] = useState(null);
  const [headings, setHeadings] = useState([]);
  const [wordCount, setWordCount] = useState(0);
  const editorRef = useRef(null);
  const saveTimerRef = useRef(null);


  // Sources management states
  const [sourceSearch, setSourceSearch] = useState('');
  const [sourceTypeFilter, setSourceTypeFilter] = useState('all');
  const [previewingSource, setPreviewingSource] = useState(null);
  const [splitSource, setSplitSource] = useState(null);
  const [showAddSourceForm, setShowAddSourceForm] = useState(false);
  const [newSourceTitle, setNewSourceTitle] = useState('');
  const [newSourceType, setNewSourceType] = useState('text');
  const [newSourceSnippet, setNewSourceSnippet] = useState('');

  const triggerToast = (msg) => { setToastMessage(msg); setTimeout(() => setToastMessage(null), 3000); };

  const initialContent = nb.htmlContent || blocksToHtml(nb.blocks) || '';

  useEffect(() => {
    setTitle(nb.label);
    setIcon(nb.icon);
    setCoverImage(nb.coverImage);
    setTags(nb.tags || []);
    setFolderName(nb.folderName || 'Workspace');
  }, [activeView, nb.id]);

  const handleContentUpdate = useCallback((html, stats, isInitial = false) => {
    if (stats) {
      setWordCount(stats.words || 0);
      setHeadings(stats.headings || []);
    }
    if (isInitial) {
      return;
    }
    setSaveStatus('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      updateCustomNotebook(activeView, { htmlContent: html });
      setSaveStatus('saved');
    }, 800);
  }, [activeView, updateCustomNotebook]);

  const handleTitleChange = (val) => { setTitle(val); updateCustomNotebook(activeView, { label: val }); };
  const handleCover = (url) => { setCoverImage(url); updateCustomNotebook(activeView, { coverImage: url }); setActiveModal(null); triggerToast('Cover updated!'); };
  const handleCoverUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleCover(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  const handleIcon = (ic) => { setIcon(ic); updateCustomNotebook(activeView, { icon: ic }); setActiveModal(null); triggerToast('Icon updated!'); };
  const handleIconUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleIcon(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  const handleFolder = (f) => { setFolderName(f); updateCustomNotebook(activeView, { folderName: f }); setActiveModal(null); triggerToast(`Moved to "${f}"`); };
  
  // Custom source handlers
  const handleCreateSource = () => {
    if (!newSourceTitle.trim() || !newSourceSnippet.trim()) {
      triggerToast('Please fill out all source fields');
      return;
    }
    addSource({
      title: newSourceTitle.trim(),
      type: newSourceType,
      snippet: newSourceSnippet.trim()
    });
    setNewSourceTitle('');
    setNewSourceSnippet('');
    setNewSourceType('text');
    setShowAddSourceForm(false);
    triggerToast('Source added!');
  };

  const handleSourceFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf');

    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target.result;
      let fileType = 'text';
      let snippet = '';

      if (isImage) {
        fileType = 'image';
        snippet = data;
      } else if (isPdf) {
        fileType = 'pdf';
        snippet = data;
      } else {
        fileType = file.name.endsWith('.html') || file.name.endsWith('.htm') ? 'link' : 'text';
        snippet = data.slice(0, 5000);
      }

      addSource({
        title: file.name,
        type: fileType,
        snippet: snippet || 'Empty file content'
      });
      triggerToast(`Imported source: ${file.name}`);
    };

    if (isImage || isPdf) {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
    e.target.value = '';
  };

  const addTag = () => {
    if (!newTagName.trim()) return;
    const updated = [...tags, { id: Date.now().toString(), label: newTagName.trim(), color: newTagColor }];
    setTags(updated); updateCustomNotebook(activeView, { tags: updated }); setNewTagName(''); setActiveModal(null); triggerToast('Tag added!');
  };
  const removeTag = (id) => { const updated = tags.filter(t => t.id !== id); setTags(updated); updateCustomNotebook(activeView, { tags: updated }); };

  const readingTime = Math.max(1, Math.ceil(wordCount / 200));
  const timeAgo = (d) => { if (!d) return 'Unknown'; const diff = Date.now() - new Date(d).getTime(); const m = Math.floor(diff/60000); if (m<60) return `${m}m ago`; const h = Math.floor(m/60); if (h<24) return `${h}h ago`; return new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}); };

  const handleExport = () => {
    const el = document.querySelector('.tiptap');
    const text = el ? el.innerText : '';
    const md = `# ${title}\n\n${text}`;
    const blob = new Blob([md], { type: 'text/markdown' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${title.toLowerCase().replace(/\s+/g,'_')}.md`; a.click();
    triggerToast('Exported as Markdown!');
  };

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className={maximizedView === 'notebook' ? 'fixed inset-0 z-[300] flex flex-col bg-[#0a0c10] font-sans text-slate-200' : 'w-full h-full flex flex-col relative font-sans text-slate-200'}>

      {/* Compact Cover Banner */}
      {!focusMode && (
        <div className="w-full h-20 md:h-24 shrink-0 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/80 via-purple-900/60 to-blue-900/80" />
          <img src={coverImage} alt="" className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c10] via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 px-6 md:px-10 pb-3 flex items-end justify-between z-10">
            <div className="flex items-center gap-3">
              <div onClick={() => setActiveModal('icon')} className="w-10 h-10 text-xl flex items-center justify-center bg-[#131314] rounded-xl border-2 border-[#131314] shadow-lg cursor-pointer hover:bg-[#1e1f22] transition-colors shrink-0 overflow-hidden">
                {typeof icon === 'string' && (icon.startsWith('data:image') || icon.startsWith('http')) ? (
                  <img src={icon} alt="" className="w-full h-full object-cover rounded-lg" />
                ) : (
                  icon
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                  <span>📁 {folderName}</span>
                  <ChevronRight size={10} className="opacity-40" />
                  <span className="text-slate-300 truncate max-w-[200px]">{title || 'Untitled'}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-black/50 backdrop-blur-md border border-white/10 rounded-lg text-[10px] font-bold text-slate-300">
                <span className="flex items-center gap-1"><Hash size={10} className="text-emerald-400"/>{wordCount}</span>
                <span className="text-white/10">|</span>
                <span className="flex items-center gap-1"><Clock size={10} className="text-blue-400"/>{readingTime}m</span>
                <span className="text-white/10">|</span>
                <span className={`flex items-center gap-1 ${saveStatus==='saving'?'text-yellow-400':'text-emerald-400'}`}>
                  {saveStatus==='saving' ? <Loader2 size={10} className="animate-spin"/> : <Check size={10}/>}
                  {saveStatus==='saving'?'Saving...':'Saved'}
                </span>
              </div>
              <button onClick={() => setActiveModal('cover')} className="opacity-0 group-hover:opacity-100 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[10px] font-bold text-white border border-white/10 hover:bg-black/80 transition-all flex items-center gap-1">
                <Image size={10}/> Cover
              </button>
              <button onClick={handleExport} className="p-1.5 bg-black/50 backdrop-blur-md border border-white/10 rounded-lg text-slate-300 hover:text-white hover:bg-black/70 transition-all" title="Export">
                <Download size={13}/>
              </button>
              <button onClick={() => setFocusMode(!focusMode)} className={`p-1.5 rounded-lg transition-all ${focusMode?'bg-emerald-500/20 text-emerald-400':'bg-black/50 backdrop-blur-md border border-white/10 text-slate-300 hover:text-white'}`} title="Focus Mode">
                {focusMode ? <EyeOff size={13}/> : <Eye size={13}/>}
              </button>

            </div>
          </div>
        </div>
      )}



      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <div className={`${splitSource ? 'max-w-7xl' : 'max-w-5xl'} w-full mx-auto px-6 md:px-12 pb-32 flex flex-col lg:flex-row gap-8 items-start relative z-10 ${focusMode ? 'pt-8 max-w-3xl' : 'pt-6'} transition-all duration-300`}>

          {/* Main Column */}
          <div className={`${splitSource ? 'lg:max-w-[55%]' : ''} flex-1 w-full min-w-0 flex flex-col transition-all duration-300`}>

            {/* Metadata & title header */}
            {(
              <>
                {/* Title */}
            {!focusMode && (
              <input type="text" value={title} onChange={e => handleTitleChange(e.target.value)} placeholder="Untitled"
                className="w-full text-3xl md:text-4xl font-black bg-transparent border-none outline-none text-white placeholder-slate-600 p-0 mb-2"/>
            )}

            {/* Collapsible Metadata */}
            {!focusMode && (
              <div className="mb-4">
                <button onClick={() => setShowMeta(!showMeta)} className="flex items-center gap-2 text-[11px] font-bold text-slate-500 hover:text-slate-300 transition-colors mb-2">
                  <ChevronDown size={12} className={`transition-transform ${showMeta?'':'rotate-[-90deg]'}`}/>
                  Properties
                </button>
                <AnimatePresence>
                  {showMeta && (
                    <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden">
                      <div className="flex flex-col gap-2.5 pb-4 border-b border-white/5">
                        <div className="flex items-center gap-3 text-xs">
                          <span className="w-24 text-slate-500 font-medium flex items-center gap-1.5 shrink-0"><Tag size={12}/> Tags</span>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {tags.map(t => (
                              <span key={t.id} className={`px-2 py-0.5 rounded-md bg-${t.color}-500/15 text-${t.color}-400 font-bold text-[10px] flex items-center gap-1 border border-${t.color}-500/20`}>
                                {t.label}
                                <button onClick={() => removeTag(t.id)} className="hover:text-white"><X size={10}/></button>
                              </span>
                            ))}
                            <button onClick={() => setActiveModal('tag')} className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 text-slate-400 text-[10px] font-bold flex items-center gap-0.5 border border-white/10">
                              <Plus size={10}/> Add
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="w-24 text-slate-500 font-medium flex items-center gap-1.5 shrink-0"><Folder size={12}/> Folder</span>
                          <button onClick={() => setActiveModal('folder')} className="text-slate-300 hover:text-white text-[11px] font-medium underline underline-offset-2 decoration-white/20">
                            📁 {folderName}
                          </button>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="w-24 text-slate-500 font-medium flex items-center gap-1.5 shrink-0"><Calendar size={12}/> Created</span>
                          <span className="text-slate-400 text-[11px]">{nb.createdAt ? new Date(nb.createdAt).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}) : 'Unknown'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="w-24 text-slate-500 font-medium flex items-center gap-1.5 shrink-0"><Clock size={12}/> Modified</span>
                          <span className="text-slate-400 text-[11px]">{timeAgo(nb.updatedAt)}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Collapsible Sources */}
            {!focusMode && (
              <div className="mb-4 bg-white/[0.01] border border-white/5 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <button onClick={() => setShowSources(!showSources)} className="flex items-center gap-2 text-[11px] font-bold text-slate-400 hover:text-slate-200 transition-colors">
                    <ChevronDown size={12} className={`transition-transform ${showSources?'':'rotate-[-90deg]'}`}/>
                    <BookOpen size={12} className="text-blue-400"/>
                    Sources Hub ({sources.length})
                  </button>
                  {showSources && (
                    <div className="flex gap-2">
                      <input type="file" id="source-file-input" accept=".txt,.md,.html,.json,.pdf,image/*" className="hidden" onChange={handleSourceFileUpload} />
                      <button onClick={() => document.getElementById('source-file-input')?.click()} className="px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] font-bold text-white transition-all flex items-center gap-1.5 hover:border-white/20">
                        <FileUp size={11} className="text-blue-400"/> Upload Source
                      </button>
                      <button onClick={() => setShowAddSourceForm(!showAddSourceForm)} className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 ${showAddSourceForm ? 'bg-blue-500/20 border border-blue-500/30 text-blue-400' : 'bg-blue-500 hover:bg-blue-400 border border-transparent text-slate-950'}`}>
                        <PlusCircle size={11}/> Add Custom
                      </button>
                    </div>
                  )}
                </div>
                
                <AnimatePresence>
                  {showSources && (
                    <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden">
                      
                      {/* Search & Filter Bar */}
                      <div className="flex flex-col sm:flex-row gap-2 mb-3">
                        <div className="relative flex-1">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" size={12} />
                          <input 
                            type="text" 
                            placeholder="Search sources..." 
                            value={sourceSearch}
                            onChange={e => setSourceSearch(e.target.value)}
                            className="w-full bg-black/40 border border-white/5 text-white rounded-lg pl-8 pr-3 py-1.5 text-[10.5px] outline-none focus:border-blue-500/30 transition-all placeholder-slate-500"
                          />
                        </div>
                        <select 
                          value={sourceTypeFilter}
                          onChange={e => setSourceTypeFilter(e.target.value)}
                          className="bg-black/40 border border-white/5 text-slate-400 rounded-lg px-2.5 py-1.5 text-[10.5px] outline-none focus:border-blue-500/30 cursor-pointer"
                        >
                          <option value="all">All Types</option>
                          <option value="pdf">PDFs</option>
                          <option value="link">Web Links</option>
                          <option value="text">Text Notes</option>
                        </select>
                      </div>

                      {/* Add Custom Source Form */}
                      <AnimatePresence>
                        {showAddSourceForm && (
                          <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden mb-3 bg-black/40 border border-white/5 rounded-xl p-3">
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Create Custom Source</div>
                            <div className="flex gap-2 mb-2">
                              <input 
                                type="text" 
                                placeholder="Source Title (e.g. Chapter 1 Summary)..." 
                                value={newSourceTitle}
                                onChange={e => setNewSourceTitle(e.target.value)}
                                className="flex-1 bg-slate-900/60 border border-white/5 rounded-lg px-2.5 py-1.5 text-[10.5px] text-white outline-none focus:border-blue-500/30"
                              />
                              <select 
                                value={newSourceType}
                                onChange={e => setNewSourceType(e.target.value)}
                                className="bg-slate-900/60 border border-white/5 text-slate-400 rounded-lg px-2.5 py-1.5 text-[10.5px] outline-none focus:border-blue-500/30 cursor-pointer"
                              >
                                <option value="text">Text</option>
                                <option value="pdf">PDF</option>
                                <option value="link">Web Link</option>
                              </select>
                            </div>
                            <textarea 
                              placeholder="Paste text snippet or reference content here..." 
                              value={newSourceSnippet}
                              onChange={e => setNewSourceSnippet(e.target.value)}
                              rows={3}
                              className="w-full bg-slate-900/60 border border-white/5 rounded-lg px-2.5 py-1.5 text-[10.5px] text-white outline-none focus:border-blue-500/30 resize-none mb-2"
                            />
                            <div className="flex justify-end gap-2">
                              <button onClick={() => setShowAddSourceForm(false)} className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-bold text-slate-400 transition-colors">
                                Cancel
                              </button>
                              <button onClick={handleCreateSource} className="px-3 py-1 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-lg text-[10px] transition-colors">
                                Create Source
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Sources Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-2">
                        {sources.filter(src => {
                          const matchesSearch = src.title.toLowerCase().includes(sourceSearch.toLowerCase()) || src.snippet.toLowerCase().includes(sourceSearch.toLowerCase());
                          const matchesFilter = sourceTypeFilter === 'all' || src.type === sourceTypeFilter;
                          return matchesSearch && matchesFilter;
                        }).map(src => {
                          // Icon and color depending on type
                          let TypeIcon = FileText;
                          let typeColor = 'text-amber-400';
                          if (src.type === 'pdf') {
                            TypeIcon = FileText;
                            typeColor = 'text-rose-400';
                          } else if (src.type === 'link') {
                            TypeIcon = Globe;
                            typeColor = 'text-cyan-400';
                          } else if (src.type === 'image') {
                            TypeIcon = Image;
                            typeColor = 'text-fuchsia-400';
                          }

                          return (
                            <div key={src.id} className="group relative p-2.5 bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 hover:border-blue-500/20 rounded-xl transition-all flex flex-col justify-between min-h-[64px]">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <TypeIcon size={12} className={`${typeColor} shrink-0`} />
                                  <h4 className="font-bold text-white text-[11px] truncate pr-16 group-hover:text-blue-400 transition-colors" title={src.title}>{src.title}</h4>
                                </div>
                                <p className="text-[10px] text-slate-400 line-clamp-1 mt-1 pr-6" title={src.type === 'image' || src.type === 'pdf' ? '[Uploaded File]' : src.snippet}>
                                  {src.type === 'image' ? '🖼️ Image File' : src.type === 'pdf' ? '📄 PDF Document' : src.snippet}
                                </p>
                              </div>
                              
                              {/* Source Action Buttons */}
                              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-[#0d0f13]/80 backdrop-blur px-1.5 py-1 rounded-lg border border-white/5 shadow-lg">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSplitSource(src);
                                  }}
                                  className="p-1 text-slate-400 hover:text-white transition-colors hover:bg-white/5 rounded"
                                  title="View full source"
                                >
                                  <Eye size={11} />
                                </button>
                                {src.type === 'image' ? (
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const html = `<img src="${src.snippet}" alt="${src.title}" class="max-w-full rounded-xl my-4 border border-white/10" />`;
                                      if (editorRef.current) editorRef.current.insertContent(html);
                                      triggerToast(`Inserted image "${src.title}"`);
                                    }}
                                    className="p-1 text-slate-400 hover:text-emerald-400 transition-colors hover:bg-emerald-500/10 rounded"
                                    title="Insert Image"
                                  >
                                    <Plus size={11} />
                                  </button>
                                ) : src.type === 'pdf' ? (
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const html = `<p><embed src="${src.snippet}" type="application/pdf" class="w-full h-[400px] rounded-xl border border-white/10 my-4" /></p>`;
                                      if (editorRef.current) editorRef.current.insertContent(html);
                                      triggerToast(`Embedded PDF "${src.title}"`);
                                    }}
                                    className="p-1 text-slate-400 hover:text-emerald-400 transition-colors hover:bg-emerald-500/10 rounded"
                                    title="Embed PDF"
                                  >
                                    <Plus size={11} />
                                  </button>
                                ) : (
                                  <>
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const html = ` <a href="#" onclick="return false;" class="text-blue-400 underline" title="${src.snippet.slice(0, 100).replace(/"/g, '&quot;')}">[Source: ${src.title}]</a> `;
                                        if (editorRef.current) editorRef.current.insertContent(html);
                                        triggerToast(`Inserted citation link for "${src.title}"`);
                                      }}
                                      className="p-1 text-slate-400 hover:text-emerald-400 transition-colors hover:bg-emerald-500/10 rounded"
                                      title="Insert citation link"
                                    >
                                      <Link2 size={11} />
                                    </button>
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const html = `<h3>Source: ${src.title}</h3><blockquote>${formatSnippetToHtml(src.snippet)}</blockquote><p></p>`;
                                        if (editorRef.current) editorRef.current.insertContent(html);
                                        triggerToast(`Imported blockquote for "${src.title}"`);
                                      }}
                                      className="p-1 text-slate-400 hover:text-blue-400 transition-colors hover:bg-blue-500/10 rounded"
                                      title="Insert blockquote"
                                    >
                                      <Plus size={11} />
                                    </button>
                                  </>
                                )}
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeSource(src.id);
                                    triggerToast('Source removed');
                                  }}
                                  className="p-1 text-slate-400 hover:text-rose-400 transition-colors hover:bg-rose-500/10 rounded"
                                  title="Delete source"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                        {sources.filter(src => {
                          const matchesSearch = src.title.toLowerCase().includes(sourceSearch.toLowerCase()) || src.snippet.toLowerCase().includes(sourceSearch.toLowerCase());
                          const matchesFilter = sourceTypeFilter === 'all' || src.type === sourceTypeFilter;
                          return matchesSearch && matchesFilter;
                        }).length === 0 && (
                          <div className="col-span-full py-8 text-center text-slate-500 text-[10.5px]">
                            No matching sources found. Add a custom source or upload a file.
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </>
        )}

            {/* Editor */}
            <div className="flex-1 min-h-[500px]">
              <NotebookEditor
                ref={editorRef}
                notebookId={activeView}
                initialContent={initialContent}
                onUpdate={handleContentUpdate}
              />
            </div>
          </div>

          {/* TOC Sidebar */}
          {!focusMode && !splitSource && (
            <div className="w-56 hidden lg:flex flex-col sticky top-6 shrink-0">
              <div className="bg-white/[0.02] border border-white/8 rounded-2xl shadow-xl backdrop-blur-xl overflow-hidden">
                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider p-3 border-b border-white/5">
                  <LayoutList size={12} className="text-indigo-400"/>
                  <span>Contents</span>
                  <span className="text-slate-600 normal-case font-medium">({headings.length})</span>
                </div>
                <div className="p-3 max-h-[50vh] overflow-y-auto scrollbar-hide">
                  {headings.length === 0 ? (
                    <span className="text-[10px] text-slate-600 italic">Add headings to build your outline.</span>
                  ) : headings.map((h, i) => {
                    const indent = h.level === 1 ? '' : h.level === 2 ? 'pl-3' : 'pl-5';
                    const weight = h.level === 1 ? 'font-bold text-slate-200' : h.level === 2 ? 'font-medium text-slate-300' : 'text-slate-400';
                    return (
                      <div key={i} onClick={() => {
                        const els = document.querySelectorAll('.tiptap h1, .tiptap h2, .tiptap h3');
                        if (els[i]) els[i].scrollIntoView({behavior:'smooth',block:'center'});
                      }}
                        className={`text-[11px] truncate cursor-pointer hover:text-indigo-400 transition-colors py-1 px-2 rounded-lg hover:bg-white/[0.03] ${indent} ${weight}`}
                        title={h.text}>
                        {h.text}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Split Source Right Panel (#17) */}
          {splitSource && !focusMode && (
            <div className="hidden lg:flex flex-col flex-1 sticky top-6 h-[calc(100vh-120px)] border-l border-white/10 pl-8 overflow-y-auto scrollbar-hide">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <BookOpen size={18} className="text-blue-400" />
                  Source Reference
                </h3>
                <button 
                  onClick={() => setSplitSource(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 bg-white/[0.02] border border-white/5 rounded-2xl p-6 overflow-y-auto prose prose-invert prose-sm max-w-none">
                {sources.length > 0 ? (
                  <>
                    <h2 className="text-xl font-bold mt-0">{sources[0].title}</h2>
                    <div className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {sources[0].snippet || 'No content preview available for this source. It might be a large file or an external link.'}
                    </div>
                  </>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                    <BookOpen size={48} className="mb-4" />
                    <p className="text-sm">No sources added yet.</p>
                    <p className="text-xs">Add a source from the left panel to view it here side-by-side with your notes.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {typeof document !== 'undefined' && activeModal && createPortal(
        <div className="fixed inset-0 z-[700] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" onClick={() => setActiveModal(null)}>
          <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} className="bg-slate-900 border border-white/10 rounded-2xl p-5 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>

            {activeModal === 'cover' && (<>
              <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-white text-sm flex items-center gap-2"><Image size={16} className="text-fuchsia-400"/> Cover Gallery</h3><button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X size={16}/></button></div>
              <div className="grid grid-cols-3 gap-2 mb-4 max-h-48 overflow-y-auto scrollbar-hide">
                {COVER_OPTIONS.map(c => (
                  <div key={c.id} onClick={() => handleCover(c.url)} className={`h-20 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${coverImage===c.url?'border-fuchsia-500 ring-2 ring-fuchsia-500/20':'border-white/10 hover:border-white/30'}`}>
                    <img src={c.url} alt={c.label} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"/>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" value={customCoverUrl} onChange={e => setCustomCoverUrl(e.target.value)} placeholder="Custom URL..." className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-fuchsia-500/50"/>
                <button onClick={() => {if(customCoverUrl.trim()){handleCover(customCoverUrl.trim());setCustomCoverUrl('');}}} disabled={!customCoverUrl.trim()} className="px-4 py-2 bg-fuchsia-500 hover:bg-fuchsia-400 disabled:opacity-40 text-white font-bold rounded-lg text-xs">Apply</button>
              </div>
              <div className="flex flex-col gap-2 mt-4 pt-3 border-t border-white/5">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Or Upload from Device</div>
                <div className="flex gap-2">
                  <input type="file" accept="image/*" id="cover-upload-input" className="hidden" onChange={handleCoverUpload} />
                  <button onClick={() => document.getElementById('cover-upload-input')?.click()} className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-2 hover:border-white/30">
                    <Upload size={12}/> Select Image File
                  </button>
                </div>
              </div>
            </>)}

            {activeModal === 'icon' && (<>
              <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-white text-sm flex items-center gap-2"><Smile size={16} className="text-yellow-400"/> Choose Icon</h3><button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X size={16}/></button></div>
              <div className="grid grid-cols-5 gap-2 mb-4">
                {ICON_OPTIONS.map((e,i) => (
                  <button key={i} onClick={() => handleIcon(e)} className={`h-12 text-2xl flex items-center justify-center rounded-xl border transition-all hover:scale-110 ${icon===e?'border-yellow-500 bg-yellow-500/10':'border-white/10 hover:border-white/30 bg-white/[0.02]'}`}>{e}</button>
                ))}
              </div>
              <div className="flex flex-col gap-2 mt-4 pt-3 border-t border-white/5">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Or Upload Custom Icon</div>
                <div className="flex gap-2">
                  <input type="file" accept="image/*" id="icon-upload-input" className="hidden" onChange={handleIconUpload} />
                  <button onClick={() => document.getElementById('icon-upload-input')?.click()} className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-2 hover:border-white/30">
                    <Upload size={12}/> Select Icon Image
                  </button>
                </div>
              </div>
            </>)}

            {activeModal === 'tag' && (<>
              <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-white text-sm flex items-center gap-2"><Tag size={16} className="text-indigo-400"/> Add Tag</h3><button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X size={16}/></button></div>
              <input type="text" value={newTagName} onChange={e => setNewTagName(e.target.value)} placeholder="Tag name..." className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2.5 text-xs text-white outline-none focus:border-indigo-500/50 mb-3" autoFocus/>
              <div className="flex gap-2 mb-4">
                {['fuchsia','blue','emerald','orange','purple','rose'].map(c => (
                  <button key={c} onClick={() => setNewTagColor(c)} className={`w-7 h-7 rounded-lg bg-${c}-500 flex items-center justify-center text-white transition-all ${newTagColor===c?'ring-2 ring-offset-2 ring-offset-slate-900 ring-'+c+'-500 scale-110':'opacity-60 hover:opacity-100'}`}>
                    {newTagColor===c && <Check size={12}/>}
                  </button>
                ))}
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setActiveModal(null)} className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-bold rounded-lg text-xs">Cancel</button>
                <button onClick={addTag} disabled={!newTagName.trim()} className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 text-white font-bold rounded-lg text-xs">Add</button>
              </div>
            </>)}

            {activeModal === 'folder' && (<>
              <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-white text-sm flex items-center gap-2"><Folder size={16} className="text-yellow-400"/> Move to Folder</h3><button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X size={16}/></button></div>
              <div className="flex flex-col gap-1.5">
                {FOLDER_OPTIONS.map((f,i) => (
                  <button key={i} onClick={() => handleFolder(f)} className={`flex items-center justify-between p-3 rounded-xl border transition-all text-left text-sm ${folderName===f?'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 font-bold':'bg-white/[0.02] border-white/10 hover:border-white/20 text-slate-300'}`}>
                    <span>📁 {f}</span>
                    {folderName===f && <Check size={14}/>}
                  </button>
                ))}
              </div>
            </>)}
          </motion.div>
        </div>,
        document.body
      )}

      {/* Source Preview Modal */}
      {typeof document !== 'undefined' && previewingSource && createPortal(
        <div className="fixed inset-0 z-[700] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md" onClick={() => setPreviewingSource(null)}>
          <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} className="bg-slate-900 border border-white/10 rounded-2xl p-5 max-w-lg w-full shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <BookOpen size={16} className="text-blue-400"/> {previewingSource.title}
              </h3>
              <button onClick={() => setPreviewingSource(null)} className="text-slate-400 hover:text-white">
                <X size={16}/>
              </button>
            </div>
            <div className="bg-black/30 border border-white/5 rounded-xl p-4 max-h-80 overflow-y-auto mb-4 text-xs text-slate-300 leading-relaxed select-text flex items-center justify-center">
              {previewingSource.type === 'image' ? (
                <img src={previewingSource.snippet} alt={previewingSource.title} className="max-h-72 object-contain rounded-lg border border-white/10" />
              ) : previewingSource.type === 'pdf' ? (
                <embed src={previewingSource.snippet} type="application/pdf" className="w-full h-72 rounded-lg border border-white/10" />
              ) : (
                <div className="whitespace-pre-wrap w-full text-left leading-relaxed">{previewingSource.snippet}</div>
              )}
            </div>
            <div className="flex justify-between items-center text-xs">
              {previewingSource.type !== 'image' && previewingSource.type !== 'pdf' ? (
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(previewingSource.snippet);
                    triggerToast('Copied source snippet to clipboard!');
                  }}
                  className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-white font-bold rounded-lg border border-white/5 hover:border-white/10 transition-colors"
                >
                  Copy Snippet
                </button>
              ) : previewingSource.type === 'pdf' ? (
                <a 
                  href={previewingSource.snippet}
                  download={previewingSource.title}
                  className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-white font-bold rounded-lg border border-white/5 hover:border-white/10 transition-colors flex items-center gap-1.5"
                >
                  <Download size={12}/> Download PDF
                </a>
              ) : (
                <div />
              )}
              <div className="flex gap-2">
                {previewingSource.type === 'image' ? (
                  <button 
                    onClick={() => {
                      const html = `<img src="${previewingSource.snippet}" alt="${previewingSource.title}" class="max-w-full rounded-xl my-4 border border-white/10" />`;
                      if (editorRef.current) editorRef.current.insertContent(html);
                      setPreviewingSource(null);
                      triggerToast('Inserted image into document');
                    }}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Plus size={12}/> Insert Image
                  </button>
                ) : previewingSource.type === 'pdf' ? (
                  <button 
                    onClick={() => {
                      const html = `<p><embed src="${previewingSource.snippet}" type="application/pdf" class="w-full h-[400px] rounded-xl border border-white/10 my-4" /></p>`;
                      if (editorRef.current) editorRef.current.insertContent(html);
                      setPreviewingSource(null);
                      triggerToast('Embedded PDF into document');
                    }}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Plus size={12}/> Embed PDF
                  </button>
                ) : (
                  <>
                    <button 
                      onClick={() => {
                        const html = ` <a href="#" onclick="return false;" class="text-blue-400 underline" title="${previewingSource.snippet.slice(0, 100).replace(/"/g, '&quot;')}">[Source: ${previewingSource.title}]</a> `;
                        if (editorRef.current) editorRef.current.insertContent(html);
                        setPreviewingSource(null);
                        triggerToast('Inserted citation link');
                      }}
                      className="px-3 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/20 text-emerald-400 font-bold rounded-lg transition-colors font-sans"
                    >
                      Insert Citation Link
                    </button>
                    <button 
                      onClick={() => {
                        const html = `<h3>Source: ${previewingSource.title}</h3><blockquote>${formatSnippetToHtml(previewingSource.snippet)}</blockquote><p></p>`;
                        if (editorRef.current) editorRef.current.insertContent(html);
                        setPreviewingSource(null);
                        triggerToast('Imported blockquote');
                      }}
                      className="px-3 py-2 bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold rounded-lg transition-colors"
                    >
                      Insert Blockquote
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </div>,
        document.body
      )}

      {/* Toast */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {toastMessage && (
            <motion.div initial={{opacity:0,y:50,scale:0.9}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:20,scale:0.9}}
              className="fixed bottom-8 right-8 z-[800] bg-slate-900/95 backdrop-blur-xl border border-emerald-500/30 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center"><Sparkles size={12}/></div>
              <span className="text-xs font-bold text-white">{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </motion.div>
  );
}
