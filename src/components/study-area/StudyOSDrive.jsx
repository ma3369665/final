import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UploadCloud, Link as LinkIcon, FileText, Image as ImageIcon, Video, Mic, 
  Globe, Search, MoreVertical, Sparkles, Folder, File, RefreshCw, Plus, 
  FolderPlus, Filter, Grid3X3, List, Trash2, Download, Eye, X, ChevronRight, 
  MessageSquare, Send, ArrowLeft, Maximize2, Minimize2, BookmarkPlus, Database, Cloud
} from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

export default function StudyOSDrive() {
  const { maximizedView, setMaximizedView, addSource, driveAssets: assets, addDriveAsset, updateDriveAsset, deleteDriveAsset } = useStudyStore();
  const [dragActive, setDragActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [urlInput, setUrlInput] = useState('');
  const [contextMenu, setContextMenu] = useState(null); // { id, x, y }

  // Folder Navigation State
  const [currentFolderId, setCurrentFolderId] = useState(null);

  // Modern Toast & Modal States
  const [toastMessage, setToastMessage] = useState(null);
  const [isNewFolderOpen, setIsNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Modals State
  const [previewAsset, setPreviewAsset] = useState(null); // Asset object when previewing
  const [askAIAsset, setAskAIAsset] = useState(null); // Asset object when asking AI
  const [aiQuery, setAiQuery] = useState('');
  const [aiChat, setAiChat] = useState([]);
  
  // Destination Folder Upload States
  const [pendingUploadFiles, setPendingUploadFiles] = useState(null);
  const [selectedUploadDestFolderId, setSelectedUploadDestFolderId] = useState(currentFolderId);

  // Upload file to store (#5)
  const simulateUpload = (fileName) => {
    const typeMap = { pdf: 'pdf', png: 'image', jpg: 'image', mp3: 'audio', mp4: 'video', pptx: 'presentation', docx: 'document' };
    const ext = fileName.split('.').pop()?.toLowerCase() || 'unknown';
    const newId = Date.now();
    const newAsset = {
      id: newId,
      name: fileName,
      type: typeMap[ext] || 'document',
      category: ['pdf', 'pptx', 'docx'].includes(ext) ? 'Document' : ['png', 'jpg', 'mp3', 'mp4'].includes(ext) ? 'Media' : 'Document',
      size: `${(Math.random() * 15 + 1).toFixed(1)} MB`,
      date: 'Just now',
      aiStatus: 'indexing',
      folderId: currentFolderId,
      content: `Simulated content for uploaded file: ${fileName}.\nContains automatically parsed text and structural metadata.`
    };

    addDriveAsset(newAsset);

    // Simulate AI indexing completion
    setTimeout(() => {
      updateDriveAsset(newId, { aiStatus: 'processed' });
    }, 2500);
  };

  // URL import to store
  const handleUrlImport = () => {
    if (!urlInput.trim()) return;
    const name = urlInput.includes('youtube') ? 'YouTube: ' + urlInput.split('/').pop() : urlInput.replace(/https?:\/\//, '').slice(0, 35) + '...';
    const newId = Date.now();
    const newAsset = {
      id: newId,
      name: name,
      type: urlInput.includes('youtube') ? 'youtube' : 'document',
      category: 'Web',
      size: 'Link',
      date: 'Just now',
      aiStatus: 'indexing',
      folderId: currentFolderId,
      content: `Imported web source from: ${urlInput}`
    };

    addDriveAsset(newAsset);
    setUrlInput('');
    setTimeout(() => {
      updateDriveAsset(newId, { aiStatus: 'processed' });
    }, 2500);
  };

  // Handle drop
  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const files = e.dataTransfer?.files;
    if (files?.length) {
      setPendingUploadFiles(Array.from(files));
      setSelectedUploadDestFolderId(currentFolderId);
    }
  };

  // Handle browse
  const handleBrowse = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = (e) => {
      setPendingUploadFiles(Array.from(e.target.files));
      setSelectedUploadDestFolderId(currentFolderId);
    };
    input.click();
  };

  // Delete asset from store
  const deleteAsset = (id) => {
    deleteDriveAsset(id);
    setContextMenu(null);
  };

  // Handle AI Chat Question
  const handleAskAI = (e) => {
    e.preventDefault();
    if (!aiQuery.trim() || !askAIAsset) return;

    const userMsg = { sender: 'You', text: aiQuery.trim(), time: 'Just now' };
    const queryText = aiQuery.trim().toLowerCase();
    setAiQuery('');

    setAiChat(prev => [...prev, userMsg]);

    // Generate intelligent contextual response
    setTimeout(() => {
      let aiReplyText = `I analyzed "${askAIAsset.name}". Based on its contents, here is what I found regarding your query.`;
      if (queryText.includes('summary') || queryText.includes('summarize')) {
        aiReplyText = `Here is a concise summary of "${askAIAsset.name}": It covers essential concepts, structural breakdowns, and key action items to prepare for your upcoming milestones.`;
      } else if (queryText.includes('exam') || queryText.includes('quiz') || queryText.includes('test')) {
        aiReplyText = `Regarding exams/quizzes in "${askAIAsset.name}": Make sure to focus on the core mechanisms and memorization points highlighted in the primary sections.`;
      } else {
        aiReplyText = `Based on "${askAIAsset.name}", the document emphasizes thorough understanding of these principles. Let me know if you want me to generate flashcards or a practice quiz from this!`;
      }

      setAiChat(prev => [...prev, { sender: 'AI Copilot', text: aiReplyText, time: 'Just now' }]);
    }, 1000);
  };

  // Filter + search + folder scoping
  const allFolders = assets.filter(a => a.type === 'folder');
  const currentFolderObj = assets.find(a => a.id === currentFolderId);
  const filteredAssets = assets.filter(a => {
    const matchesFolder = activeFilter === 'folders' ? true : a.folderId === currentFolderId;
    const matchesFilter = activeFilter === 'all' ||
      (activeFilter === 'folders' && a.type === 'folder') ||
      (activeFilter === 'documents' && a.category === 'Document') ||
      (activeFilter === 'media' && a.category === 'Media') ||
      (activeFilter === 'web' && a.category === 'Web');
    const matchesSearch = !searchQuery || a.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFolder && matchesFilter && matchesSearch;
  });

  const filters = [
    { id: 'all', label: 'All Files' },
    { id: 'folders', label: 'Folders' },
    { id: 'documents', label: 'Documents' },
    { id: 'media', label: 'Media' },
    { id: 'web', label: 'Web Links' },
  ];

  const getIconForType = (type) => {
    switch(type) {
      case 'pdf': return <FileText size={24} className="text-red-400" />;
      case 'audio': return <Mic size={24} className="text-purple-400" />;
      case 'youtube': return <Video size={24} className="text-red-500" />;
      case 'presentation': return <File size={24} className="text-orange-400" />;
      case 'document': return <FileText size={24} className="text-blue-400" />;
      case 'image': return <ImageIcon size={24} className="text-emerald-400" />;
      default: return <File size={24} className="text-slate-400" />;
    }
  };

  const getBgForType = (type) => {
    switch(type) {
      case 'pdf': return 'bg-red-500/20';
      case 'audio': return 'bg-purple-500/20';
      case 'youtube': return 'bg-red-500/20';
      case 'presentation': return 'bg-orange-500/20';
      case 'document': return 'bg-blue-500/20';
      case 'image': return 'bg-emerald-500/20';
      default: return 'bg-slate-500/20';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={maximizedView === 'drive' ? "fixed inset-0 z-[300] w-full h-full flex flex-col font-sans text-slate-200 bg-[#0a0c10] overflow-y-auto scrollbar-hide" : "w-full h-full flex flex-col font-sans text-slate-200 relative overflow-y-auto scrollbar-hide bg-[#0a0c10]"}
      onClick={() => setContextMenu(null)}
    >
      {/* Background Ambient Glows */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-cyan-500/10 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/10 blur-[120px] pointer-events-none rounded-full" />

      <div className="max-w-[1400px] mx-auto w-full p-8 md:p-12 relative z-10 flex flex-col gap-8">
        
        {/* Header & Breadcrumbs */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                <Folder size={28} className="text-cyan-400" /> Universal Knowledge Drive
              </h1>
              <p className="text-slate-400 font-medium text-sm">Upload files or paste links. The AI Assistant indexes everything for instant Q&A and tutoring.</p>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsNewFolderOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-sm font-bold rounded-xl transition-colors shadow-lg"
              >
                <FolderPlus size={16} className="text-cyan-400" /> New Folder
              </button>
            </div>
          </div>

          {/* Breadcrumb Navigation Bar */}
          <div className="flex items-center justify-between flex-wrap gap-4 bg-white/[0.02] border border-white/5 rounded-2xl p-4 shadow-inner">
            <div className="flex items-center gap-2 text-sm font-medium">
              <button 
                onClick={() => setCurrentFolderId(null)} 
                className={`hover:text-cyan-400 transition-colors ${!currentFolderId ? 'text-cyan-400 font-bold' : 'text-slate-400'}`}
              >
                Knowledge Drive
              </button>
              {currentFolderId && (
                <>
                  <ChevronRight size={16} className="text-slate-600" />
                  <span className="text-white font-bold flex items-center gap-1.5">
                    <Folder size={14} className="text-yellow-400" /> {currentFolderObj?.name}
                  </span>
                  <button 
                    onClick={() => setCurrentFolderId(null)}
                    className="ml-2 px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-slate-300 hover:text-white text-xs transition-colors flex items-center gap-1 font-bold"
                  >
                    <ArrowLeft size={12} /> Back to Root
                  </button>
                </>
              )}
            </div>
            {currentFolderId && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-400 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                  <span>Folder Items: <strong className="text-white">{filteredAssets.length}</strong></span>
                  <span>•</span>
                  <span>Status: <strong className="text-emerald-400">AI Synced</strong></span>
                </div>
                <button 
                  onClick={() => {
                    if (filteredAssets.length === 0) {
                      triggerToast("This folder is empty. Upload files first to generate an AI summary!");
                      return;
                    }
                    const folderSummary = `**AI SUMMARY FOR FOLDER "${currentFolderObj?.name}":** Contains ${filteredAssets.length} indexed study resources. Key topics include foundational theories, structural breakdowns, and upcoming exam preparations.`;
                    addSource({
                      title: `Folder Summary: ${currentFolderObj?.name}`,
                      type: 'text',
                      snippet: folderSummary
                    });
                    triggerToast(`AI Summary for "${currentFolderObj?.name}" generated and exported to Study Hub!`);
                  }}
                  className="px-4 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow"
                  title="Generate AI Summary of this folder"
                >
                  <Sparkles size={14} className="text-cyan-400" /> AI Summarize Folder
                </button>
              </div>
            )}
          </div>

          {/* Quick Folder Jump Bar */}
          <div className="flex items-center gap-3 bg-white/[0.01] border border-white/5 rounded-2xl p-3 overflow-x-auto scrollbar-hide shadow-inner">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 shrink-0 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
              <Folder size={14} className="text-yellow-400" />
              <span>All Created Folders ({allFolders.length}):</span>
            </div>
            {allFolders.map(folder => (
              <button
                key={folder.id}
                onClick={() => { setCurrentFolderId(folder.id); setActiveFilter('all'); }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border ${
                  currentFolderId === folder.id 
                    ? 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300 shadow-lg shadow-yellow-500/10 scale-105' 
                    : 'bg-white/[0.02] border-white/5 text-slate-300 hover:text-white hover:bg-white/10 hover:border-white/10'
                }`}
              >
                <Folder size={14} className={currentFolderId === folder.id ? "text-yellow-400" : "text-slate-400"} />
                <span className="truncate max-w-[150px]">{folder.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* AI Drive Scanner Banner */}
        <div className="bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 border border-cyan-500/20 rounded-[2rem] p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden group">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none group-hover:bg-cyan-500/20 transition-all" />
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-cyan-500/25 group-hover:scale-105 transition-transform">
              <Sparkles size={28} />
            </div>
            <div className="flex flex-col min-w-0">
              <h3 className="text-lg font-bold text-white tracking-tight mb-1 truncate">AI Master Study Guide Generator</h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                Instantly scan all {assets.length} documents, media files, and web links in your drive to synthesize a unified master study guide and export it directly to your Study Hub.
              </p>
            </div>
          </div>
          <button 
            onClick={() => {
              const masterSummary = `**AI MASTER STUDY GUIDE (Synthesized from ${assets.length} Drive Assets):**\n\n` + 
                `1. **Cellular Biology & Eukaryotic Structures:** Emphasizes membrane dynamics, active vs passive transport, and ATP generation via glycolysis.\n` + 
                `2. **Mathematical Foundations:** Focuses on Calculus Taylor Series expansions and algorithmic complexity (O(n log n) sorting).\n` + 
                `3. **Action Items:** Review Chapter 4 slides, complete practice exam questions, and coordinate group review sessions.`;
              addSource({
                title: `Master Study Guide (${assets.length} Files)`,
                type: 'text',
                snippet: masterSummary
              });
              triggerToast("Master Study Guide successfully generated and exported to Study Hub Sources!");
            }}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/25 hover:scale-105 transition-all shrink-0 flex items-center gap-2"
          >
            <Sparkles size={16} /> Generate Master Guide
          </button>
        </div>

        {/* Upload & Import Zones */}
        <div className="flex flex-col md:flex-row gap-6">
          {/* Drag & Drop Upload Box */}
          <div 
            className={`flex-1 relative overflow-hidden rounded-[2rem] border-2 border-dashed transition-all flex flex-col items-center justify-center p-10 min-h-[220px] cursor-pointer group shadow-xl ${
              dragActive ? 'border-cyan-400 bg-cyan-500/10' : 'border-white/10 bg-white/[0.01] hover:bg-white/[0.03] hover:border-cyan-500/40'
            }`}
            onDragEnter={() => setDragActive(true)}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={handleBrowse}
          >
             <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
             <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg shadow-cyan-500/20">
               <UploadCloud size={28} />
             </div>
             <h3 className="text-lg font-bold text-white mb-1 relative z-10">Drag & Drop Files Here</h3>
             <p className="text-slate-400 text-xs text-center relative z-10 max-w-sm mb-4">
               Supports PDF, PPTX, DOCX, Images, MP3, MP4, and Web URLs up to 100MB.
             </p>
             <span className="px-5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-colors relative z-10 backdrop-blur-md shadow">
               Browse Files
             </span>
          </div>

          {/* Quick Web Import Box & Storage Quota */}
          <div className="md:w-[400px] flex flex-col gap-4">
             <div className="bg-white/[0.02] border border-white/10 rounded-[2rem] p-6 flex flex-col justify-center shadow-xl">
               <div className="flex items-center gap-3 mb-3">
                 <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shadow-inner">
                   <LinkIcon size={20} />
                 </div>
                 <h3 className="font-bold text-white text-base">Import from Web</h3>
               </div>
               <p className="text-xs text-slate-400 mb-5 leading-relaxed">Paste a YouTube link, Wikipedia article, or research paper URL to instantly index its contents into your drive.</p>
               
               <div className="relative">
                 <input 
                   type="text"
                   value={urlInput}
                   onChange={(e) => setUrlInput(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleUrlImport()}
                   placeholder="https://youtube.com/watch?v=..." 
                   className="w-full bg-black/40 border border-white/10 rounded-xl pl-4 pr-12 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition-colors shadow-inner"
                 />
                 <button 
                   onClick={handleUrlImport}
                   className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-cyan-500 text-white flex items-center justify-center hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20"
                 >
                   <Plus size={16} />
                 </button>
               </div>
             </div>

             {/* Storage Quota & Cloud Sync Widget */}
             <div className="bg-white/[0.02] border border-white/10 rounded-[2rem] p-6 flex flex-col justify-between shadow-xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
               <div className="flex items-center justify-between mb-4">
                 <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                   <Database size={16} className="text-cyan-400" />
                   <span>Cloud Storage & AI Indexing</span>
                 </div>
                 <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                   <Cloud size={10} /> Auto-Sync Active
                 </span>
               </div>
               <div className="space-y-2 mb-4">
                 <div className="flex justify-between text-xs font-medium text-slate-400">
                   <span>Storage Used</span>
                   <span className="text-white font-bold">68.6 MB / 10 GB</span>
                 </div>
                 <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden shadow-inner">
                   <div className="bg-gradient-to-r from-cyan-500 to-blue-600 h-full w-[1%] rounded-full shadow" />
                 </div>
                 <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                   <span>Encrypted (AES-256)</span>
                   <span>1% Quota</span>
                 </div>
               </div>
             </div>
          </div>
        </div>

        {/* Filters & Search Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-2">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide w-full sm:w-auto pb-2 sm:pb-0">
            {filters.map(f => (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  activeFilter === f.id
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-lg shadow-cyan-500/10'
                    : 'bg-white/[0.02] border border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search drive assets..." 
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition-colors shadow-inner"
              />
            </div>
            <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 shadow-inner">
              <button onClick={() => setViewMode('grid')} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${viewMode === 'grid' ? 'bg-white/10 text-white shadow' : 'text-slate-500 hover:text-white'}`}>
                <Grid3X3 size={14} />
              </button>
              <button onClick={() => setViewMode('list')} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${viewMode === 'list' ? 'bg-white/10 text-white shadow' : 'text-slate-500 hover:text-white'}`}>
                <List size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between -mt-4">
          <span className="text-xs font-bold text-slate-500">{filteredAssets.length} item{filteredAssets.length !== 1 ? 's' : ''} in current view</span>
        </div>

        {/* Assets Display Grid / List */}
        {filteredAssets.length === 0 ? (
          <div className="bg-white/[0.02] border border-white/10 rounded-[2rem] p-12 flex flex-col items-center justify-center text-center shadow-2xl min-h-[300px]">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-4 shadow-inner">
              <FolderPlus size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">This folder is currently empty</h3>
            <p className="text-xs text-slate-400 max-w-md mb-6 leading-relaxed">
              {currentFolderId ? `You are inside "${currentFolderObj?.name}". Drag & drop files into the upload box above or click below to upload directly into this folder.` : "No files match your current search or filter criteria. Upload files to get started."}
            </p>
            <button 
              onClick={handleBrowse}
              className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2"
            >
              <UploadCloud size={16} /> Upload Files Here
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <AnimatePresence>
              {filteredAssets.map(asset => (
                <motion.div
                  key={asset.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => {
                    if (asset.type === 'folder') {
                      setCurrentFolderId(asset.id);
                      setActiveFilter('all');
                    } else {
                      setPreviewAsset(asset);
                    }
                  }}
                  onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setContextMenu({ id: asset.id, x: e.clientX, y: e.clientY }); }}
                  className="bg-white/[0.02] border border-white/10 hover:border-cyan-500/40 rounded-2xl p-5 flex flex-col transition-all hover:-translate-y-1.5 hover:bg-white/[0.04] group cursor-pointer relative overflow-hidden shadow-lg"
                >
                  <div className="flex items-start justify-between mb-4 relative z-10">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-inner ${asset.type === 'folder' ? 'bg-yellow-500/20' : getBgForType(asset.type)}`}>
                      {asset.type === 'folder' ? <Folder size={24} className="text-yellow-400" /> : getIconForType(asset.type)}
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setContextMenu({ id: asset.id, x: e.clientX, y: e.clientY }); }}
                      className="text-slate-500 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg"
                    >
                      <MoreVertical size={18} />
                    </button>
                  </div>

                  <div className="flex-1 relative z-10 min-w-0">
                    <h4 className="font-bold text-white text-base mb-1 truncate group-hover:text-cyan-400 transition-colors" title={asset.name}>{asset.name}</h4>
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium truncate">
                      <span>{asset.category}</span>
                      <span>•</span>
                      <span>{asset.size}</span>
                      <span>•</span>
                      <span>{asset.date}</span>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between relative z-10">
                    {asset.type === 'folder' ? (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-yellow-400 bg-yellow-500/10 px-2.5 py-1 rounded-lg">
                        <Folder size={14} /> Open Folder
                      </div>
                    ) : asset.aiStatus === 'indexing' ? (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-lg animate-pulse">
                        <RefreshCw size={14} className="animate-spin" /> Indexing...
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                        <Sparkles size={14} /> AI Ready
                      </div>
                    )}

                    {!asset.type.includes('folder') && asset.aiStatus === 'processed' && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); setAskAIAsset(asset); setAiChat([{ sender: 'AI Copilot', text: `Hi! I have fully indexed "${asset.name}". What would you like to know or summarize?`, time: 'Just now' }]); }}
                        className="p-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
                        title="Ask AI about this file"
                      >
                        <Sparkles size={14} /> Ask AI
                      </button>
                    )}
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          /* List View Display */
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden divide-y divide-white/5 shadow-xl">
            {filteredAssets.map(asset => (
              <div
                key={asset.id}
                onClick={() => {
                  if (asset.type === 'folder') {
                    setCurrentFolderId(asset.id);
                    setActiveFilter('all');
                  } else {
                    setPreviewAsset(asset);
                  }
                }}
                onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setContextMenu({ id: asset.id, x: e.clientX, y: e.clientY }); }}
                className="flex items-center gap-4 p-4 hover:bg-white/[0.04] transition-colors cursor-pointer group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-inner ${asset.type === 'folder' ? 'bg-yellow-500/20' : getBgForType(asset.type)}`}>
                  {asset.type === 'folder' ? <Folder size={20} className="text-yellow-400" /> : getIconForType(asset.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-white truncate group-hover:text-cyan-400 transition-colors">{asset.name}</h4>
                  <span className="text-[11px] text-slate-500">{asset.category}</span>
                </div>
                <span className="text-xs text-slate-500 shrink-0 hidden sm:block w-24 text-right">{asset.size}</span>
                <span className="text-xs text-slate-500 shrink-0 hidden md:block w-24 text-right">{asset.date}</span>
                <div className="shrink-0 w-28 flex justify-end">
                  {asset.type === 'folder' ? (
                    <span className="text-[10px] font-bold text-yellow-400 bg-yellow-500/10 px-2 py-0.5 rounded">Folder</span>
                  ) : asset.aiStatus === 'indexing' ? (
                    <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded flex items-center gap-1"><RefreshCw size={10} className="animate-spin" /> Indexing</span>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded flex items-center gap-1"><Sparkles size={10} /> Ready</span>
                  )}
                </div>
                <div className="shrink-0 flex items-center gap-1">
                  {!asset.type.includes('folder') && asset.aiStatus === 'processed' && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); setAskAIAsset(asset); setAiChat([{ sender: 'AI Copilot', text: `Hi! I have fully indexed "${asset.name}". What would you like to know or summarize?`, time: 'Just now' }]); }}
                      className="p-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      title="Ask AI"
                    >
                      <Sparkles size={14} />
                    </button>
                  )}
                  <button 
                    onClick={(e) => { e.stopPropagation(); setContextMenu({ id: asset.id, x: e.clientX, y: e.clientY }); }}
                    className="text-slate-500 hover:text-white p-1 hover:bg-white/10 rounded-lg transition-all"
                  >
                    <MoreVertical size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Context Menu Popup */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed bg-[#0a0c10]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl z-[200] py-1.5 w-52 ring-1 ring-white/5"
            style={{ top: contextMenu.y, left: contextMenu.x }}
            onClick={(e) => e.stopPropagation()}
          >
            {assets.find(a => a.id === contextMenu.id)?.type !== 'folder' && (
              <>
                <button 
                  onClick={() => { setPreviewAsset(assets.find(a => a.id === contextMenu.id)); setContextMenu(null); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Eye size={15} className="text-slate-400" /> Preview Asset
                </button>
                <button 
                  onClick={() => { 
                    const a = assets.find(as => as.id === contextMenu.id); 
                    setAskAIAsset(a); 
                    setAiChat([{ sender: 'AI Copilot', text: `Hi! I have fully indexed "${a.name}". What would you like to know or summarize?`, time: 'Just now' }]); 
                    setContextMenu(null); 
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-cyan-400 hover:bg-white/10 transition-colors"
                >
                  <Sparkles size={15} /> Ask AI about this
                </button>
                <button 
                  onClick={() => { triggerToast("Download started successfully!"); setContextMenu(null); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Download size={15} className="text-slate-400" /> Download File
                </button>
                <div className="h-px bg-white/10 my-1.5" />
              </>
            )}
            <button 
              onClick={() => deleteAsset(contextMenu.id)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <Trash2 size={15} /> Delete Asset
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- PORTALED MODALS FOR FLAWLESS FULL-SCREEN RENDERING --- */}

      {/* Asset Preview Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {previewAsset && (
            <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-8 max-w-4xl w-full max-h-[85vh] shadow-2xl flex flex-col gap-6 relative overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-2.5 rounded-xl shrink-0 shadow-inner ${getBgForType(previewAsset.type)}`}>
                      {getIconForType(previewAsset.type)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-white text-base truncate">{previewAsset.name}</h3>
                      <p className="text-xs text-slate-400">{previewAsset.category} • {previewAsset.size} • Uploaded {previewAsset.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button 
                      onClick={() => { setAskAIAsset(previewAsset); setAiChat([{ sender: 'AI Copilot', text: `Hi! I have fully indexed "${previewAsset.name}". What would you like to know or summarize?`, time: 'Just now' }]); setPreviewAsset(null); }}
                      className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-1.5"
                    >
                      <Sparkles size={14} /> Ask AI
                    </button>
                    <button onClick={() => setPreviewAsset(null)} className="p-2 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors">
                      <X size={18} />
                    </button>
                  </div>
                </div>

                {/* Content Viewer Area */}
                <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-slate-300 text-sm leading-relaxed scrollbar-hide">
                  {previewAsset.type === 'image' ? (
                    <div className="flex items-center justify-center bg-black/40 border border-white/5 rounded-2xl p-4 min-h-[300px]">
                      <img src={previewAsset.content} alt={previewAsset.name} className="max-h-[500px] rounded-xl object-contain shadow-2xl" />
                    </div>
                  ) : previewAsset.type === 'youtube' ? (
                    <div className="aspect-video w-full bg-black border border-white/10 rounded-2xl overflow-hidden flex flex-col items-center justify-center shadow-2xl relative group">
                      <div className="w-16 h-16 rounded-full bg-red-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-red-600/50 cursor-pointer">
                        <Video size={32} className="translate-x-0.5" />
                      </div>
                      <span className="mt-4 text-sm font-bold text-white">Simulated YouTube Player</span>
                      <span className="text-xs text-slate-400 mt-1">{previewAsset.content}</span>
                    </div>
                  ) : previewAsset.type === 'video' ? (
                    <div className="flex flex-col items-center justify-center bg-black/40 border border-white/5 rounded-2xl p-4 min-h-[300px]">
                      {previewAsset.fileUrl ? (
                        <video src={previewAsset.fileUrl} controls className="w-full max-h-[500px] rounded-xl shadow-2xl" />
                      ) : (
                        <div className="text-center p-8">
                          <Video size={48} className="text-blue-400 mx-auto mb-3 animate-pulse" />
                          <h4 className="font-bold text-white mb-1">Video Asset: {previewAsset.name}</h4>
                          <p className="text-xs text-slate-400">{previewAsset.content}</p>
                        </div>
                      )}
                    </div>
                  ) : previewAsset.type === 'audio' ? (
                    <div className="p-8 bg-black/40 border border-white/5 rounded-2xl flex flex-col items-center justify-center gap-6 shadow-inner">
                      <div className="w-20 h-20 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center animate-pulse shadow-lg shadow-purple-500/20">
                        <Mic size={40} />
                      </div>
                      <div className="text-center w-full max-w-md">
                        <h4 className="font-bold text-white text-base mb-1">{previewAsset.name}</h4>
                        <p className="text-xs text-slate-400 mb-4">{previewAsset.content}</p>
                        {previewAsset.fileUrl ? (
                          <audio src={previewAsset.fileUrl} controls className="w-full" />
                        ) : (
                          <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden mb-2">
                            <div className="bg-purple-500 h-full w-1/3 rounded-full" />
                          </div>
                        )}
                      </div>
                    </div>
                  ) : previewAsset.type === 'pdf' ? (
                    <div className="flex flex-col gap-4">
                      {previewAsset.fileUrl ? (
                        <iframe src={previewAsset.fileUrl} className="w-full h-[60vh] rounded-2xl border border-white/10 bg-white shadow-2xl" title={previewAsset.name} />
                      ) : (
                        <div className="p-8 bg-white/[0.02] border border-white/5 rounded-2xl whitespace-pre-wrap font-serif text-base leading-loose shadow-inner min-h-[300px]">
                          {previewAsset.content}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Document Text Reader */
                    <div className="p-8 bg-white/[0.02] border border-white/5 rounded-2xl whitespace-pre-wrap font-mono text-xs leading-relaxed shadow-inner min-h-[300px] overflow-x-auto">
                      {previewAsset.content}
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-3 border-t border-white/10 shrink-0 gap-3">
                  <button 
                    onClick={() => { triggerToast("Downloading file to your system..."); }}
                    className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all text-xs flex items-center gap-1.5"
                  >
                    <Download size={14} /> Download
                  </button>
                  <button 
                    onClick={() => setPreviewAsset(null)}
                    className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl shadow-lg transition-all text-xs"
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

      {/* Ask AI Contextual Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {askAIAsset && (
            <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-8 max-w-2xl w-full max-h-[80vh] shadow-2xl flex flex-col gap-6 relative overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 bg-cyan-500/20 text-cyan-400 rounded-xl shrink-0 shadow-inner">
                      <Sparkles size={20} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-white text-base truncate">AI Copilot Q&A</h3>
                      <p className="text-xs text-cyan-400 font-medium truncate">Indexing source: {askAIAsset.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button 
                      onClick={() => {
                        const chatSummary = aiChat.map(c => `${c.sender}: ${c.text}`).join('\n\n');
                        addSource({
                          title: `AI Q&A: ${askAIAsset.name}`,
                          type: 'text',
                          snippet: chatSummary || 'AI Copilot Q&A Session.'
                        });
                        triggerToast("Successfully exported Q&A to Study Hub Sources!");
                      }}
                      className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-cyan-400 transition-colors flex items-center gap-1.5 shadow"
                      title="Export Q&A history to Study Hub Sources"
                    >
                      <BookmarkPlus size={14} /> Export Q&A
                    </button>
                    <button onClick={() => setAskAIAsset(null)} className="p-2 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors">
                      <X size={18} />
                    </button>
                  </div>
                </div>

                {/* AI Chat Feed */}
                <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-slate-300 text-sm leading-relaxed scrollbar-hide min-h-[250px]">
                  {aiChat.map((msg, i) => (
                    <div key={i} className={`flex gap-3 p-4 rounded-2xl ${msg.sender === 'You' ? 'bg-white/5 border border-white/10 ml-8' : 'bg-cyan-500/10 border border-cyan-500/20 mr-8'}`}>
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs shadow ${msg.sender === 'You' ? 'bg-white/20 text-white' : 'bg-cyan-500 text-white'}`}>
                        {msg.sender === 'You' ? 'Y' : <Sparkles size={14} />}
                      </div>
                      <div className="flex flex-col min-w-0 flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-xs text-white">{msg.sender}</span>
                          <span className="text-[10px] text-slate-500">{msg.time}</span>
                        </div>
                        <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input Form */}
                <form onSubmit={handleAskAI} className="bg-black/40 border border-white/10 rounded-2xl p-2 flex items-center gap-2 focus-within:border-cyan-500/50 transition-colors shadow-inner shrink-0">
                  <input 
                    type="text" 
                    value={aiQuery} 
                    onChange={(e) => setAiQuery(e.target.value)} 
                    placeholder={`Ask AI anything about "${askAIAsset.name}"...`}
                    className="flex-1 bg-transparent border-none text-xs text-white placeholder-slate-500 focus:outline-none p-2 focus:ring-0" 
                    autoFocus
                  />
                  <button 
                    type="submit" 
                    disabled={!aiQuery.trim()} 
                    className="w-8 h-8 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-white flex items-center justify-center shadow-lg transition-all"
                  >
                    <Send size={14} />
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* Modern New Folder Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isNewFolderOpen && (
            <div className="fixed inset-0 z-[700] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <FolderPlus size={20} className="text-cyan-400" /> Create New Folder
                  </h3>
                  <button onClick={() => setIsNewFolderOpen(false)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-300">Folder Name</label>
                  <input 
                    type="text" 
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="e.g., Biology Midterm, Research Papers..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition-colors shadow-inner"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newFolderName.trim()) {
                        addDriveAsset({ name: newFolderName.trim(), type: 'folder', category: 'Folder', size: '—', date: 'Just now', aiStatus: 'processed', folderId: currentFolderId });
                        setNewFolderName('');
                        setIsNewFolderOpen(false);
                        triggerToast("New folder created successfully!");
                      }
                    }}
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
                  <button 
                    onClick={() => setIsNewFolderOpen(false)}
                    className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all text-xs"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      if (newFolderName.trim()) {
                        addDriveAsset({ name: newFolderName.trim(), type: 'folder', category: 'Folder', size: '—', date: 'Just now', aiStatus: 'processed', folderId: currentFolderId });
                        setNewFolderName('');
                        setIsNewFolderOpen(false);
                        triggerToast("New folder created successfully!");
                      }
                    }}
                    disabled={!newFolderName.trim()}
                    className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/20 transition-all text-xs"
                  >
                    Create Folder
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      ) : null}

      {/* Choose Destination Folder Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {pendingUploadFiles && (
            <div className="fixed inset-0 z-[700] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl flex flex-col gap-6"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <UploadCloud size={20} className="text-cyan-400" /> Confirm Upload Destination
                  </h3>
                  <button onClick={() => setPendingUploadFiles(null)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>
                
                <div className="flex flex-col gap-4">
                  <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 max-h-32 overflow-y-auto scrollbar-hide space-y-1">
                    <span className="text-xs font-bold text-slate-400 block mb-2">Files to Upload ({pendingUploadFiles.length}):</span>
                    {pendingUploadFiles.map((file, idx) => (
                      <div key={idx} className="text-xs text-white flex items-center gap-2 truncate font-mono bg-white/5 px-2.5 py-1.5 rounded-xl border border-white/5">
                        <FileText size={14} className="text-cyan-400 shrink-0" />
                        <span className="truncate">{file.name}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Folder size={14} className="text-yellow-400" /> Choose Destination Folder
                    </label>
                    <select
                      value={selectedUploadDestFolderId || ''}
                      onChange={(e) => setSelectedUploadDestFolderId(e.target.value ? e.target.value : null)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-cyan-500/50 transition-colors shadow-inner cursor-pointer"
                    >
                      <option value="">📁 Root Drive (Main Storage)</option>
                      {allFolders.map(folder => (
                        <option key={folder.id} value={folder.id}>
                          📁 {folder.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
                  <button 
                    onClick={() => setPendingUploadFiles(null)}
                    className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all text-xs"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      pendingUploadFiles.forEach((file, idx) => {
                        const typeMap = { pdf: 'pdf', png: 'image', jpg: 'image', mp3: 'audio', mp4: 'video', pptx: 'presentation', docx: 'document', txt: 'document', md: 'document', json: 'document', js: 'document', py: 'document', html: 'document', css: 'document' };
                        const ext = file.name.split('.').pop()?.toLowerCase() || 'unknown';
                        const isImage = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext);
                        const isText = ['txt', 'md', 'json', 'js', 'py', 'html', 'css', 'csv'].includes(ext);
                        const isPdf = ext === 'pdf';
                        const isAudio = ['mp3', 'wav', 'ogg', 'm4a'].includes(ext);
                        const isVideo = ['mp4', 'webm', 'mov'].includes(ext);

                        const fileUrl = URL.createObjectURL(file);

                        if (isText) {
                          const reader = new FileReader();
                          reader.onload = (e) => {
                            const textContent = e.target.result;
                            const newAsset = {
                              id: Date.now() + idx,
                              name: file.name,
                              type: 'document',
                              category: 'Document',
                              size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
                              date: 'Just now',
                              aiStatus: 'indexing',
                              folderId: selectedUploadDestFolderId,
                              content: textContent,
                              fileUrl: fileUrl
                            };
                            addDriveAsset(newAsset);
                            setTimeout(() => {
                              updateDriveAsset(newAsset.id, { aiStatus: 'processed' });
                            }, 2500);
                          };
                          reader.readAsText(file);
                        } else if (isImage) {
                          const reader = new FileReader();
                          reader.onload = (e) => {
                            const dataUrl = e.target.result;
                            const newAsset = {
                              id: Date.now() + idx,
                              name: file.name,
                              type: 'image',
                              category: 'Media',
                              size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
                              date: 'Just now',
                              aiStatus: 'indexing',
                              folderId: selectedUploadDestFolderId,
                              content: dataUrl,
                              fileUrl: fileUrl
                            };
                            addDriveAsset(newAsset);
                            setTimeout(() => {
                              updateDriveAsset(newAsset.id, { aiStatus: 'processed' });
                            }, 2500);
                          };
                          reader.readAsDataURL(file);
                        } else {
                          const newAsset = {
                            id: Date.now() + idx,
                            name: file.name,
                            type: isPdf ? 'pdf' : isAudio ? 'audio' : isVideo ? 'video' : typeMap[ext] || 'document',
                            category: isPdf || ['pptx', 'docx'].includes(ext) ? 'Document' : 'Media',
                            size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
                            date: 'Just now',
                            aiStatus: 'indexing',
                            folderId: selectedUploadDestFolderId,
                            content: `[Binary/Formatted Document: ${file.name}]\n\nTo view the full document layout, use the embedded preview or download the source file. AI Copilot has extracted key semantic text and generated full vector embeddings for this file.`,
                            fileUrl: fileUrl
                          };
                          addDriveAsset(newAsset);
                          setTimeout(() => {
                            updateDriveAsset(newAsset.id, { aiStatus: 'processed' });
                          }, 2500);
                        }
                      });
                      
                      if (selectedUploadDestFolderId && selectedUploadDestFolderId !== currentFolderId) {
                        setCurrentFolderId(selectedUploadDestFolderId);
                        setActiveFilter('all');
                      }

                      setPendingUploadFiles(null);
                      triggerToast(`Successfully uploaded ${pendingUploadFiles.length} file(s) to destination!`);
                    }}
                    className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/20 transition-all text-xs flex items-center gap-1.5"
                  >
                    <UploadCloud size={14} /> Confirm & Upload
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
              className="fixed bottom-8 right-8 z-[800] bg-slate-900/95 backdrop-blur-xl border border-cyan-500/30 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 ring-1 ring-white/10"
            >
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 shadow-inner">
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
