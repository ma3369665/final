import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GripVertical, Plus, Type, Heading1, Heading2, Heading3, List, ListOrdered, CheckSquare, Info, Code2, Sparkles, Copy, Image as ImageIcon, Video, Bookmark, Check, ExternalLink, Play, Search } from 'lucide-react';

export default function StudyOSBlockEditor({ blocks, setBlocks }) {

  const [focusedIndex, setFocusedIndex] = useState(null);
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [slashMenuPosition, setSlashMenuPosition] = useState({ top: 0, left: 0 });
  const blockRefs = useRef({});

  // Modern Toast State
  const [toastMessage, setToastMessage] = useState(null);
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleKeyDown = (e, index) => {
    // Basic Block Editor Mechanics
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      
      const currentDOM = blockRefs.current[blocks[index].id];
      if (!currentDOM) return;

      const selection = window.getSelection();
      let leftContent = currentDOM.innerText;
      let rightContent = '';

      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const preCaretRange = range.cloneRange();
        preCaretRange.selectNodeContents(currentDOM);
        preCaretRange.setEnd(range.endContainer, range.endOffset);
        
        const caretOffset = preCaretRange.toString().length;
        const text = currentDOM.innerText;
        
        leftContent = text.slice(0, caretOffset);
        rightContent = text.slice(caretOffset);
      }

      // Remove trailing newline if present (contentEditable artifact)
      if (leftContent.endsWith('\n')) {
        leftContent = leftContent.slice(0, -1);
      }

      const newBlock = { id: Date.now().toString(), type: 'text', content: rightContent };
      const newBlocks = [...blocks];
      newBlocks[index] = { ...newBlocks[index], content: leftContent };
      newBlocks.splice(index + 1, 0, newBlock);
      
      setBlocks(newBlocks);
      setSlashMenuOpen(false);
      
      setTimeout(() => {
        setFocusedIndex(index + 1);
        const nextDOM = blockRefs.current[newBlock.id];
        if (nextDOM) {
          nextDOM.focus();
          
          // Place cursor at the start of the new block
          try {
            const newRange = document.createRange();
            const newSel = window.getSelection();
            newRange.selectNodeContents(nextDOM);
            newRange.collapse(true);
            newSel.removeAllRanges();
            newSel.addRange(newRange);
          } catch (err) {
            console.error('Error placing cursor:', err);
          }
        }
      }, 0);
    } else if (e.key === 'Backspace' && blocks[index].content === '' && index > 0) {
      e.preventDefault();
      const newBlocks = [...blocks];
      newBlocks.splice(index, 1);
      setBlocks(newBlocks);
      setSlashMenuOpen(false);
      setTimeout(() => {
        setFocusedIndex(index - 1);
        blockRefs.current[newBlocks[index - 1].id]?.focus();
      }, 0);
    } else if (e.key === '/') {
      const rect = blockRefs.current[blocks[index].id]?.getBoundingClientRect() || { bottom: 0, left: 0 };
      setSlashMenuPosition({ top: rect.bottom + window.scrollY, left: rect.left });
      setSlashMenuOpen(true);
    } else if (e.key === 'Escape') {
      setSlashMenuOpen(false);
    } else if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== '/') {
        setSlashMenuOpen(false);
    }
  };

  const updateBlockContent = (index, content) => {
    const newBlocks = [...blocks];
    newBlocks[index].content = content;
    setBlocks(newBlocks);
  };

  const updateBlockType = (index, type, extraProps = {}) => {
    const newBlocks = [...blocks];
    newBlocks[index].type = type;
    newBlocks[index].content = newBlocks[index].content.replace('/', ''); // remove the slash
    Object.assign(newBlocks[index], extraProps);
    setBlocks(newBlocks);
    setSlashMenuOpen(false);
    setTimeout(() => {
      blockRefs.current[newBlocks[index].id]?.focus();
    }, 0);
  };

  const toggleTodo = (index) => {
    const newBlocks = [...blocks];
    newBlocks[index].checked = !newBlocks[index].checked;
    setBlocks(newBlocks);
  };

  const renderBlockContent = (block, index) => {
    const commonProps = {
      ref: el => blockRefs.current[block.id] = el,
      contentEditable: block.type !== 'image' && block.type !== 'video' && block.type !== 'bookmark',
      suppressContentEditableWarning: true,
      onKeyDown: (e) => handleKeyDown(e, index),
      onFocus: () => setFocusedIndex(index),
      onBlur: (e) => updateBlockContent(index, e.target.innerText),
      className: "w-full outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-slate-600 focus:empty:before:text-slate-500 cursor-text min-h-[1.5em]",
      'data-placeholder': block.type === 'text' ? 'Type / for commands, or space for AI...' : `Heading ${block.type.replace('h', '')}`
    };

    switch (block.type) {
      case 'h1':
        return <h1 {...commonProps} className={`${commonProps.className} text-4xl font-bold mt-6 mb-2 text-white`} dangerouslySetInnerHTML={{ __html: block.content }} />;
      case 'h2':
        return <h2 {...commonProps} className={`${commonProps.className} text-2xl font-bold mt-5 mb-2 text-slate-100`} dangerouslySetInnerHTML={{ __html: block.content }} />;
      case 'h3':
        return <h3 {...commonProps} className={`${commonProps.className} text-xl font-bold mt-4 mb-1 text-slate-200`} dangerouslySetInnerHTML={{ __html: block.content }} />;
      case 'list':
        return (
          <div className="flex items-start gap-3 my-1">
            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
            <div {...commonProps} className={`${commonProps.className} leading-relaxed text-slate-300`} dangerouslySetInnerHTML={{ __html: block.content }} />
          </div>
        );
      case 'todo':
        return (
          <div className="flex items-start gap-3 my-1">
            <div 
              onClick={() => toggleTodo(index)}
              className={`mt-1 w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                block.checked ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-500 hover:border-slate-400'
              }`}
            >
              {block.checked && <CheckSquare size={12} className="fill-current" />}
            </div>
            <div {...commonProps} className={`${commonProps.className} leading-relaxed ${block.checked ? 'line-through text-slate-500' : 'text-slate-300'}`} dangerouslySetInnerHTML={{ __html: block.content }} />
          </div>
        );
      case 'callout':
        return (
          <div className="flex gap-4 p-4 my-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 shadow-lg backdrop-blur-sm">
            <Info size={20} className="text-indigo-400 shrink-0 mt-0.5" />
            <div {...commonProps} className={`${commonProps.className} text-indigo-200 leading-relaxed`} dangerouslySetInnerHTML={{ __html: block.content }} />
          </div>
        );
      case 'code':
        return (
          <div className="my-3 rounded-2xl bg-[#0a0c10] border border-white/10 overflow-hidden shadow-xl group/code">
            <div className="flex items-center justify-between px-4 py-2 bg-white/[0.02] border-b border-white/10 text-xs font-bold text-slate-400">
              <span className="flex items-center gap-1.5"><Code2 size={14} className="text-blue-400" /> Code Snippet</span>
              <button 
                onClick={() => { navigator.clipboard.writeText(block.content); triggerToast("Code copied to clipboard successfully!"); }}
                className="opacity-0 group-hover/code:opacity-100 transition-opacity flex items-center gap-1 px-2 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-white"
              >
                <Copy size={12} /> Copy
              </button>
            </div>
            <div {...commonProps} className={`${commonProps.className} font-mono text-xs text-blue-300 p-4 leading-relaxed whitespace-pre-wrap`} data-placeholder="Paste or type code here..." dangerouslySetInnerHTML={{ __html: block.content }} />
          </div>
        );
      case 'image':
        return (
          <div className="my-4 rounded-3xl overflow-hidden border border-white/10 bg-[#0a0c10] shadow-2xl relative group/img">
            {block.url ? (
              <div className="relative max-h-[450px] w-full flex items-center justify-center bg-black/40 overflow-hidden">
                <img src={block.url} alt="Embed" className="w-full h-full object-cover max-h-[450px]" />
                <div className="absolute top-4 right-4 opacity-0 group-hover/img:opacity-100 transition-opacity flex gap-2 backdrop-blur-md bg-black/60 p-1.5 rounded-xl border border-white/10">
                  <button onClick={() => { const nb = [...blocks]; nb[index].url = ''; setBlocks(nb); }} className="px-3 py-1 text-xs font-bold text-white hover:text-red-400 transition-colors">Replace</button>
                </div>
              </div>
            ) : (
              <div className="p-8 flex flex-col items-center justify-center text-center gap-4 bg-gradient-to-b from-white/[0.02] to-transparent">
                <div className="w-16 h-16 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center text-fuchsia-400 shadow-inner">
                  <ImageIcon size={28} />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm mb-1">Embed Image</h4>
                  <p className="text-xs text-slate-400 max-w-sm">Paste any image URL or choose a beautiful Unsplash study placeholder.</p>
                </div>
                <div className="flex gap-2 w-full max-w-md mt-2">
                  <input 
                    type="text" 
                    placeholder="https://images.unsplash.com/..." 
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = e.target.value.trim();
                        if (val) { const nb = [...blocks]; nb[index].url = val; setBlocks(nb); triggerToast("Image embedded successfully!"); }
                      }
                    }}
                    className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-fuchsia-500/50 shadow-inner"
                  />
                  <button 
                    onClick={() => { const nb = [...blocks]; nb[index].url = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1000'; setBlocks(nb); triggerToast("Placeholder image inserted!"); }}
                    className="px-4 py-2.5 bg-fuchsia-500 hover:bg-fuchsia-400 text-white font-bold rounded-xl shadow-lg shadow-fuchsia-500/20 transition-all text-xs shrink-0"
                  >
                    Unsplash Sample
                  </button>
                </div>
              </div>
            )}
            {block.caption !== false && (
              <div className="p-3 bg-white/[0.02] border-t border-white/5 text-xs text-slate-400 text-center italic" contentEditable suppressContentEditableWarning onBlur={(e) => { const nb = [...blocks]; nb[index].captionText = e.target.innerText; setBlocks(nb); }}>
                {block.captionText || "Add a caption..."}
              </div>
            )}
          </div>
        );
      case 'video':
        return (
          <div className="my-4 rounded-3xl overflow-hidden border border-white/10 bg-[#0a0c10] shadow-2xl relative group/vid">
            {block.url ? (
              <div className="relative aspect-video w-full bg-black/60 flex items-center justify-center overflow-hidden">
                <iframe src={block.url.includes('watch?v=') ? block.url.replace('watch?v=', 'embed/') : block.url} title="Video Embed" className="w-full h-full border-none absolute inset-0" allowFullScreen />
                <div className="absolute top-4 right-4 opacity-0 group-hover/vid:opacity-100 transition-opacity flex gap-2 backdrop-blur-md bg-black/60 p-1.5 rounded-xl border border-white/10 z-20">
                  <button onClick={() => { const nb = [...blocks]; nb[index].url = ''; setBlocks(nb); }} className="px-3 py-1 text-xs font-bold text-white hover:text-red-400 transition-colors">Replace</button>
                </div>
              </div>
            ) : (
              <div className="p-8 flex flex-col items-center justify-center text-center gap-4 bg-gradient-to-b from-white/[0.02] to-transparent">
                <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shadow-inner">
                  <Video size={28} />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm mb-1">Embed Video Player</h4>
                  <p className="text-xs text-slate-400 max-w-sm">Paste a YouTube, Loom, or MP4 video URL to watch directly inside your notes.</p>
                </div>
                <div className="flex gap-2 w-full max-w-md mt-2">
                  <input 
                    type="text" 
                    placeholder="https://www.youtube.com/watch?v=..." 
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = e.target.value.trim();
                        if (val) { const nb = [...blocks]; nb[index].url = val; setBlocks(nb); triggerToast("Video embedded successfully!"); }
                      }
                    }}
                    className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500/50 shadow-inner"
                  />
                  <button 
                    onClick={() => { const nb = [...blocks]; nb[index].url = 'https://www.youtube.com/embed/dQw4w9WgXcQ'; setBlocks(nb); triggerToast("Sample video inserted!"); }}
                    className="px-4 py-2.5 bg-blue-500 hover:bg-blue-400 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all text-xs shrink-0"
                  >
                    Sample Video
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      case 'bookmark':
        return (
          <div className="my-4 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all p-5 shadow-xl flex items-center justify-between gap-6 group/bm">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                <Bookmark size={14} />
                <span>Web Bookmark</span>
              </div>
              <h4 className="font-bold text-white text-sm mb-1 truncate group-hover/bm:text-indigo-300 transition-colors">{block.title || "Study Reference & Documentation"}</h4>
              <p className="text-xs text-slate-400 line-clamp-2 mb-3 leading-relaxed">{block.description || "Essential academic reading and reference guides for mastering the core principles of this topic."}</p>
              <a href={block.url || "https://scholar.google.com"} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 transition-colors">
                <span>{block.url || "https://scholar.google.com"}</span>
                <ExternalLink size={12} className="text-slate-500" />
              </a>
            </div>
            <div className="w-28 h-28 rounded-xl bg-black/40 border border-white/10 overflow-hidden shrink-0 hidden sm:block relative group-hover/bm:scale-105 transition-transform">
              <img src={block.thumb || "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=500"} alt="Thumbnail" className="w-full h-full object-cover opacity-80 group-hover/bm:opacity-100 transition-opacity" />
            </div>
          </div>
        );
      default: // text
        return <p {...commonProps} className={`${commonProps.className} text-slate-300 leading-relaxed my-1`} dangerouslySetInnerHTML={{ __html: block.content }} />;
    }
  };

  return (
    <div className="w-full pb-32 relative font-sans text-slate-200">
      {blocks.map((block, index) => (
        <motion.div 
          key={block.id} 
          layout
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="group relative flex items-start -ml-12 pl-12 pr-4 hover:bg-white/[0.02] rounded-xl transition-colors py-1 my-0.5"
        >
          
          {/* Grip & Add Buttons (Visible on hover) */}
          <div className="absolute left-2 top-2.5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-slate-500 z-20">
            <button className="p-1 hover:bg-white/10 hover:text-white rounded-lg transition-colors shadow-sm" onClick={() => {
              const newBlocks = [...blocks];
              newBlocks.splice(index + 1, 0, { id: Date.now().toString(), type: 'text', content: '' });
              setBlocks(newBlocks);
            }} title="Add Block Below">
              <Plus size={14} />
            </button>
            <button className="p-1 hover:bg-white/10 hover:text-white rounded-lg transition-colors cursor-grab active:cursor-grabbing shadow-sm" title="Drag & Drop">
              <GripVertical size={14} />
            </button>
          </div>

          {/* Block Content */}
          <div className="flex-1 min-w-0">
            {renderBlockContent(block, index)}
          </div>
        </motion.div>
      ))}

      {/* Slash Command Menu */}
      <AnimatePresence>
        {slashMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="fixed z-50 w-72 bg-[#1e1f22] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col py-2 backdrop-blur-xl"
            style={{ top: slashMenuPosition.top + 10, left: slashMenuPosition.left }}
          >
            <div className="px-4 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-white/5 mb-2">
              <Sparkles size={12} className="text-fuchsia-400" />
              <span>AI Co-Writer Hub</span>
            </div>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => {
              setSlashMenuOpen(false);
              const prevText = blocks[focusedIndex]?.content || "Study topic";
              const newBlocks = [...blocks];
              newBlocks[focusedIndex].content = prevText.replace('/ai summarize', '').replace('/ai', '');
              newBlocks.splice(focusedIndex + 1, 0, { 
                id: Date.now().toString(), 
                type: 'callout', 
                content: `**AI Summary:** Key takeaways include fundamental definitions, core structures, and practical study applications. Review these foundational principles before advancing.` 
              });
              setBlocks(newBlocks);
              triggerToast("AI Summary inserted successfully!");
            }}>
              <div className="p-2 bg-gradient-to-br from-fuchsia-500/20 to-purple-500/20 rounded-xl text-fuchsia-400 group-hover:scale-110 transition-transform shadow-inner"><Sparkles size={16} /></div>
              <div>
                <div className="text-xs font-bold text-fuchsia-300">/ai summarize</div>
                <div className="text-[11px] text-slate-400">Instantly append a concise summary.</div>
              </div>
            </button>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => {
              setSlashMenuOpen(false);
              const prevText = blocks[focusedIndex]?.content || "Study topic";
              const newBlocks = [...blocks];
              newBlocks[focusedIndex].content = prevText.replace('/ai explain', '').replace('/ai', '');
              newBlocks.splice(focusedIndex + 1, 0, { 
                id: Date.now().toString(), 
                type: 'callout', 
                content: `**AI Concept Expansion:** This principle operates by connecting underlying theoretical mechanics with observable phenomena. Essential for midterm mastery.` 
              });
              setBlocks(newBlocks);
              triggerToast("AI Concept Expansion inserted!");
            }}>
              <div className="p-2 bg-gradient-to-br from-indigo-500/20 to-blue-500/20 rounded-xl text-indigo-400 group-hover:scale-110 transition-transform shadow-inner"><Info size={16} /></div>
              <div>
                <div className="text-xs font-bold text-indigo-300">/ai explain</div>
                <div className="text-[11px] text-slate-400">Elaborate on the background context.</div>
              </div>
            </button>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => {
              setSlashMenuOpen(false);
              const prevText = blocks[focusedIndex]?.content || "Study topic";
              const newBlocks = [...blocks];
              newBlocks[focusedIndex].content = prevText.replace('/ai quiz', '').replace('/ai', '');
              newBlocks.splice(focusedIndex + 1, 0, { 
                id: Date.now().toString(), 
                type: 'callout', 
                content: `**AI Quick Quiz:**\n1. What is the primary definition of this concept?\n2. How does it apply to real-world scenarios?\n3. What are the common misconceptions?` 
              });
              setBlocks(newBlocks);
              triggerToast("AI Quick Quiz generated!");
            }}>
              <div className="p-2 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-xl text-emerald-400 group-hover:scale-110 transition-transform shadow-inner"><Search size={16} /></div>
              <div>
                <div className="text-xs font-bold text-emerald-300">/ai quiz</div>
                <div className="text-[11px] text-slate-400">Generate 3 self-check questions.</div>
              </div>
            </button>

            <div className="h-px bg-white/10 my-2" />
            <div className="px-4 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-white/5 mb-2">Rich Media & Embeds</div>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => updateBlockType(focusedIndex, 'image')}>
              <div className="p-2 bg-fuchsia-500/10 rounded-xl text-fuchsia-400 group-hover:scale-110 transition-transform"><ImageIcon size={16} /></div>
              <div>
                <div className="text-xs font-bold text-slate-200">/image</div>
                <div className="text-[11px] text-slate-400">Embed image or Unsplash placeholder.</div>
              </div>
            </button>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => updateBlockType(focusedIndex, 'video')}>
              <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400 group-hover:scale-110 transition-transform"><Video size={16} /></div>
              <div>
                <div className="text-xs font-bold text-slate-200">/video</div>
                <div className="text-[11px] text-slate-400">Embed YouTube, Loom, or MP4 player.</div>
              </div>
            </button>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => updateBlockType(focusedIndex, 'bookmark', { title: 'Advanced Study Guide', description: 'Complete reference documentation for mastering this topic.', url: 'https://scholar.google.com', thumb: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=500' })}>
              <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400 group-hover:scale-110 transition-transform"><Bookmark size={16} /></div>
              <div>
                <div className="text-xs font-bold text-slate-200">/bookmark</div>
                <div className="text-[11px] text-slate-400">Visual web bookmark card.</div>
              </div>
            </button>

            <div className="h-px bg-white/10 my-2" />
            <div className="px-4 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-white/5 mb-2">Basic Blocks</div>
            
            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => updateBlockType(focusedIndex, 'text')}>
              <div className="p-2 bg-white/5 rounded-xl text-slate-300 group-hover:scale-110 transition-transform"><Type size={16} /></div>
              <div>
                <div className="text-xs font-bold text-slate-200">/text</div>
                <div className="text-[11px] text-slate-400">Just start writing.</div>
              </div>
            </button>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => updateBlockType(focusedIndex, 'h1')}>
              <div className="p-2 bg-white/5 rounded-xl text-slate-300 group-hover:scale-110 transition-transform"><Heading1 size={16} /></div>
              <div>
                <div className="text-xs font-bold text-slate-200">/h1</div>
                <div className="text-[11px] text-slate-400">Big section heading.</div>
              </div>
            </button>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => updateBlockType(focusedIndex, 'h2')}>
              <div className="p-2 bg-white/5 rounded-xl text-slate-300 group-hover:scale-110 transition-transform"><Heading2 size={16} /></div>
              <div>
                <div className="text-xs font-bold text-slate-200">/h2</div>
                <div className="text-[11px] text-slate-400">Medium section heading.</div>
              </div>
            </button>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => updateBlockType(focusedIndex, 'h3')}>
              <div className="p-2 bg-white/5 rounded-xl text-slate-300 group-hover:scale-110 transition-transform"><Heading3 size={16} /></div>
              <div>
                <div className="text-xs font-bold text-slate-200">/h3</div>
                <div className="text-[11px] text-slate-400">Small section heading.</div>
              </div>
            </button>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => updateBlockType(focusedIndex, 'todo')}>
              <div className="p-2 bg-white/5 rounded-xl text-slate-300 group-hover:scale-110 transition-transform"><CheckSquare size={16} /></div>
              <div>
                <div className="text-xs font-bold text-slate-200">/todo</div>
                <div className="text-[11px] text-slate-400">Track tasks.</div>
              </div>
            </button>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => updateBlockType(focusedIndex, 'list')}>
              <div className="p-2 bg-white/5 rounded-xl text-slate-300 group-hover:scale-110 transition-transform"><List size={16} /></div>
              <div>
                <div className="text-xs font-bold text-slate-200">/list</div>
                <div className="text-[11px] text-slate-400">Create a bulleted list.</div>
              </div>
            </button>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => updateBlockType(focusedIndex, 'callout')}>
              <div className="p-2 bg-white/5 rounded-xl text-slate-300 group-hover:scale-110 transition-transform"><Info size={16} /></div>
              <div>
                <div className="text-xs font-bold text-slate-200">/callout</div>
                <div className="text-[11px] text-slate-400">Make writing stand out.</div>
              </div>
            </button>

            <button className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left group" onClick={() => updateBlockType(focusedIndex, 'code')}>
              <div className="p-2 bg-white/5 rounded-xl text-slate-300 group-hover:scale-110 transition-transform"><Code2 size={16} /></div>
              <div>
                <div className="text-xs font-bold text-slate-200">/code</div>
                <div className="text-[11px] text-slate-400">Capture code with formatting.</div>
              </div>
            </button>
            
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modern Toast Notification */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="fixed bottom-8 right-8 z-[800] bg-slate-900/95 backdrop-blur-xl border border-blue-500/30 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 ring-1 ring-white/10"
            >
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 shadow-inner">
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
