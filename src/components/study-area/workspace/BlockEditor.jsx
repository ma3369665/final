import React, { useEffect, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import { StarterKit } from '@tiptap/starter-kit';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';
import { Placeholder } from '@tiptap/extension-placeholder';
import { Image } from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { Highlight } from '@tiptap/extension-highlight';
import { Underline } from '@tiptap/extension-underline';
import { Link } from '@tiptap/extension-link';
import CharacterCount from '@tiptap/extension-character-count';
import TextAlign from '@tiptap/extension-text-align';
import { Bold, Italic, Strikethrough, Code, Heading1, Heading2, Heading3, List, ListOrdered, ListTodo, Quote, Image as ImageIcon, Table as TableIcon, AlignLeft, AlignCenter, AlignRight, Highlighter, Underline as UnderlineIcon, Sparkles, Loader2, Send, Minus, Undo2, Redo2, Link as LinkIcon, Unlink, FileText, Clock, Hash } from 'lucide-react';
import { useStudyStore } from '../../../store/useStudyStore';
import { SlashCommands } from './slash-commands/slashExtension';

export default function BlockEditor({ pageId, initialContent }) {
  const { updatePage, grantEditorXp } = useStudyStore();
  const typingCountRef = useRef(0);
  const [showAIPrompt, setShowAIPrompt] = useState(false);
  const [aiPrompt, setAIPrompt] = useState('');
  const [isAIGenerating, setIsAIGenerating] = useState(false);
  const aiInputRef = useRef(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        bulletList: { keepMarks: true, keepAttributes: false },
        orderedList: { keepMarks: true, keepAttributes: false },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Image,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Highlight.configure({ multicolor: true }),
      Underline,
      Link.configure({ openOnClick: false, HTMLAttributes: { class: 'text-emerald-400 underline underline-offset-2 hover:text-emerald-300 cursor-pointer transition-colors' } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      CharacterCount,
      SlashCommands,
      Placeholder.configure({
        placeholder: "Type '/' for commands or start writing...",
      }),
    ],
    content: initialContent || '',
    editorProps: {
      attributes: {
        class: 'prose prose-invert prose-emerald max-w-none focus:outline-none min-h-[400px]',
      },
    },
    onUpdate: ({ editor }) => {
      // Save content
      const html = editor.getHTML();
      updatePage(pageId, { content: html });

      // XP Granting Logic
      typingCountRef.current += 1;
      if (typingCountRef.current > 50) { // arbitrary threshold for a typing session
        grantEditorXp();
        typingCountRef.current = 0;
      }
    },
  });

  // Keep editor content synced if pageId changes
  useEffect(() => {
    if (editor && editor.getHTML() !== initialContent) {
      editor.commands.setContent(initialContent || '');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId]); 

  if (!editor) return null;

  const fileInputRef = useRef(null);

  const toggleImage = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  useEffect(() => {
    const handleImageUploadTrigger = () => toggleImage();
    const handleAIPromptTrigger = () => {
      setShowAIPrompt(true);
      setTimeout(() => aiInputRef.current?.focus(), 100);
    };
    
    window.addEventListener('trigger-image-upload', handleImageUploadTrigger);
    window.addEventListener('trigger-ai-prompt', handleAIPromptTrigger);
    return () => {
      window.removeEventListener('trigger-image-upload', handleImageUploadTrigger);
      window.removeEventListener('trigger-ai-prompt', handleAIPromptTrigger);
    };
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        editor.chain().focus().setImage({ src: reader.result }).run();
      };
      reader.readAsDataURL(file);
      e.target.value = null;
    }
  };

  const handleAIGenerate = () => {
    if (!aiPrompt.trim()) return;
    setIsAIGenerating(true);
    
    // Simulate AI Generation
    setTimeout(() => {
      setIsAIGenerating(false);
      setShowAIPrompt(false);
      
      const generatedContent = `
        <p>Here is a summary based on your prompt: <strong>"${aiPrompt}"</strong></p>
        <ul>
          <li><strong>Key Point 1:</strong> Productivity increases with focused, uninterrupted work sessions.</li>
          <li><strong>Key Point 2:</strong> Breaking tasks into smaller, manageable chunks prevents burnout.</li>
          <li><strong>Key Point 3:</strong> Using active recall and spaced repetition improves long-term retention.</li>
        </ul>
        <p>Let me know if you want to dive deeper into any of these topics!</p>
      `;
      
      editor.chain().focus().insertContent(generatedContent).run();
      setAIPrompt('');
      grantEditorXp();
    }, 1500);
  };

  return (
    <div className="relative flex-1 group flex flex-col h-full">
      <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
      
      {/* Bubble Menu for Inline Formatting */}
      {editor && (
        <BubbleMenu editor={editor} tippyOptions={{ duration: 100 }} className="flex items-center p-1 bg-slate-900 border border-white/10 shadow-2xl rounded-xl overflow-hidden glass-effect z-50">
          <MenuButton onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive('bold')} icon={<Bold size={15} />} title="Bold" />
          <MenuButton onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')} icon={<Italic size={15} />} title="Italic" />
          <MenuButton onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive('underline')} icon={<UnderlineIcon size={15} />} title="Underline" />
          <MenuButton onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor.isActive('strike')} icon={<Strikethrough size={15} />} title="Strikethrough" />
          <MenuButton onClick={() => editor.chain().focus().toggleHighlight().run()} isActive={editor.isActive('highlight')} icon={<Highlighter size={15} />} title="Highlight" />
          <MenuButton onClick={() => editor.chain().focus().toggleCode().run()} isActive={editor.isActive('code')} icon={<Code size={15} />} title="Code" />
          
          <div className="w-px h-5 bg-white/10 mx-1"></div>

          {/* Link Action */}
          <MenuButton 
            onClick={() => {
              if (editor.isActive('link')) {
                editor.chain().focus().unsetLink().run();
              } else {
                const url = window.prompt('Enter URL:');
                if (url) editor.chain().focus().setLink({ href: url }).run();
              }
            }} 
            isActive={editor.isActive('link')} 
            icon={editor.isActive('link') ? <Unlink size={15} /> : <LinkIcon size={15} />} 
            title={editor.isActive('link') ? "Remove Link" : "Add Link"} 
          />
          
          <div className="w-px h-5 bg-white/10 mx-1"></div>
          
          <MenuButton onClick={() => editor.chain().focus().setTextAlign('left').run()} isActive={editor.isActive({ textAlign: 'left' })} icon={<AlignLeft size={15} />} title="Align Left" />
          <MenuButton onClick={() => editor.chain().focus().setTextAlign('center').run()} isActive={editor.isActive({ textAlign: 'center' })} icon={<AlignCenter size={15} />} title="Align Center" />
          <MenuButton onClick={() => editor.chain().focus().setTextAlign('right').run()} isActive={editor.isActive({ textAlign: 'right' })} icon={<AlignRight size={15} />} title="Align Right" />
        </BubbleMenu>
      )}

      {/* Static Top Toolbar for Block Insertion */}
      {editor && (
        <div className="flex flex-wrap items-center gap-0.5 p-1.5 bg-slate-900/50 border border-white/10 rounded-xl mb-4 sticky top-0 z-20 backdrop-blur-md">
          <MenuButton onClick={() => editor.chain().focus().undo().run()} isActive={false} icon={<Undo2 size={15} />} title="Undo" />
          <MenuButton onClick={() => editor.chain().focus().redo().run()} isActive={false} icon={<Redo2 size={15} />} title="Redo" />
          <div className="w-px h-4 bg-white/10 mx-1"></div>
          <MenuButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} isActive={editor.isActive('heading', { level: 1 })} icon={<Heading1 size={15} />} title="Heading 1" />
          <MenuButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor.isActive('heading', { level: 2 })} icon={<Heading2 size={15} />} title="Heading 2" />
          <MenuButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} isActive={editor.isActive('heading', { level: 3 })} icon={<Heading3 size={15} />} title="Heading 3" />
          <div className="w-px h-4 bg-white/10 mx-1"></div>
          <MenuButton onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive('bulletList')} icon={<List size={15} />} title="Bullet List" />
          <MenuButton onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive('orderedList')} icon={<ListOrdered size={15} />} title="Numbered List" />
          <MenuButton onClick={() => editor.chain().focus().toggleTaskList().run()} isActive={editor.isActive('taskList')} icon={<ListTodo size={15} />} title="Task List" />
          <MenuButton onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor.isActive('blockquote')} icon={<Quote size={15} />} title="Quote" />
          <MenuButton onClick={() => editor.chain().focus().setHorizontalRule().run()} isActive={false} icon={<Minus size={15} />} title="Divider" />
          <div className="w-px h-4 bg-white/10 mx-1"></div>
          <MenuButton onClick={toggleImage} isActive={false} icon={<ImageIcon size={15} />} title="Image" />
          <MenuButton onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} isActive={editor.isActive('table')} icon={<TableIcon size={15} />} title="Table" />
          <div className="w-px h-4 bg-white/10 mx-1"></div>
          <button
            onClick={() => { setShowAIPrompt(true); setTimeout(() => aiInputRef.current?.focus(), 100); }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 hover:from-cyan-500/30 hover:to-blue-500/30 transition-all border border-cyan-500/20"
            title="Ask AI"
          >
            <Sparkles size={13} />
            <span className="hidden sm:inline">AI</span>
          </button>
        </div>
      )}

      {/* Enhanced Tiptap Styles */}
      <style>{`
        mark {
          background-color: #fde047;
          border-radius: 3px;
          padding: 1px 3px;
          color: black;
        }
        /* Headings */
        .tiptap h1 { font-size: 2rem; font-weight: 800; margin-top: 2rem; margin-bottom: 0.75rem; color: #f1f5f9; letter-spacing: -0.02em; }
        .tiptap h2 { font-size: 1.5rem; font-weight: 700; margin-top: 1.5rem; margin-bottom: 0.5rem; color: #e2e8f0; }
        .tiptap h3 { font-size: 1.2rem; font-weight: 600; margin-top: 1.25rem; margin-bottom: 0.4rem; color: #cbd5e1; }
        
        /* Blockquote */
        .tiptap blockquote {
          border-left: 3px solid #10b981;
          padding: 0.75rem 1rem;
          margin: 1rem 0;
          background: rgba(16, 185, 129, 0.05);
          border-radius: 0 0.75rem 0.75rem 0;
          color: #94a3b8;
          font-style: italic;
        }
        
        /* Inline Code */
        .tiptap code:not(pre code) {
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 5px;
          padding: 2px 6px;
          font-size: 0.85em;
          color: #f472b6;
          font-family: 'JetBrains Mono', monospace;
        }
        
        /* Ordered List */
        .tiptap ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
        }
        .tiptap ol li {
          padding-left: 0.25rem;
          margin-bottom: 0.25rem;
        }
        .tiptap ol li::marker {
          color: #10b981;
          font-weight: 700;
        }
        
        /* Horizontal Rule */
        .tiptap hr {
          border: none;
          height: 1px;
          background: linear-gradient(to right, transparent, rgba(255,255,255,0.15), transparent);
          margin: 2rem 0;
        }

        /* Task List Styles */
        ul[data-type="taskList"] {
          list-style: none;
          padding: 0;
        }
        ul[data-type="taskList"] p {
          margin: 0;
        }
        ul[data-type="taskList"] li {
          display: flex;
          align-items: flex-start;
          margin-bottom: 0.5rem;
        }
        ul[data-type="taskList"] li > label {
          flex: 0 0 auto;
          margin-right: 0.5rem;
          user-select: none;
        }
        ul[data-type="taskList"] li > div {
          flex: 1 1 auto;
        }
        ul[data-type="taskList"] input[type="checkbox"] {
          accent-color: #10b981;
          width: 1.1rem;
          height: 1.1rem;
          cursor: pointer;
        }
        
        /* Placeholder Styles */
        .tiptap p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #4b5563;
          pointer-events: none;
          height: 0;
        }

        /* Table Styles */
        .tiptap table {
          border-collapse: collapse;
          table-layout: fixed;
          width: 100%;
          margin: 1rem 0;
          overflow: hidden;
          border-radius: 8px;
        }
        .tiptap table td,
        .tiptap table th {
          min-width: 1em;
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 10px 12px;
          vertical-align: top;
          box-sizing: border-box;
          position: relative;
        }
        .tiptap table th {
          font-weight: 600;
          text-align: left;
          background-color: rgba(255, 255, 255, 0.04);
          font-size: 0.85em;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .tiptap table .selectedCell:after {
          z-index: 2;
          position: absolute;
          content: "";
          left: 0; right: 0; top: 0; bottom: 0;
          background: rgba(16, 185, 129, 0.15);
          pointer-events: none;
        }
        .tiptap table .column-resize-handle {
          position: absolute;
          right: -2px;
          top: 0;
          bottom: -2px;
          width: 4px;
          background-color: #10b981;
          pointer-events: none;
        }
        
        /* Focus line glow */
        .tiptap .is-editor-empty,
        .tiptap > *:focus-within {
          position: relative;
        }
      `}</style>

      {/* Actual Editor Component */}
      <div className="flex-1 mb-8 relative">
        <EditorContent editor={editor} className="w-full h-full pb-10" />
      </div>

      {/* AI Prompt Overlay */}
      {showAIPrompt && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 w-[90%] max-w-lg z-50 bg-slate-900 border border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.15)] rounded-2xl p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center gap-3 border-b border-white/10 pb-3 mb-3">
            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
              <Sparkles size={20} />
            </div>
            <h3 className="font-bold text-white">Ask Universal AI</h3>
          </div>
          
          <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl px-3 py-2 focus-within:border-cyan-500/50 transition-colors">
            <input 
              ref={aiInputRef}
              type="text"
              value={aiPrompt}
              onChange={(e) => setAIPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isAIGenerating) handleAIGenerate();
                if (e.key === 'Escape') setShowAIPrompt(false);
              }}
              placeholder="e.g., Summarize the theory of relativity..."
              className="flex-1 bg-transparent text-sm text-white placeholder-white/40 focus:outline-none"
              disabled={isAIGenerating}
            />
            <button 
              onClick={handleAIGenerate}
              disabled={isAIGenerating || !aiPrompt.trim()}
              className="p-1.5 rounded-lg bg-cyan-500 text-slate-900 font-bold disabled:opacity-50 hover:bg-cyan-400 transition-colors"
            >
              {isAIGenerating ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>
          
          {isAIGenerating && (
            <div className="mt-3 text-xs text-cyan-400/70 font-medium flex items-center gap-2 animate-pulse">
              <Sparkles size={12} /> Generating content...
            </div>
          )}
        </div>
      )}

      {/* Editor Footer Stats */}
      {editor && (
        <div className="absolute bottom-0 right-0 left-0 pt-6 pb-2 flex items-center justify-end gap-3 px-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent pointer-events-none z-10">
          <span className="flex items-center gap-1 text-[10px] text-slate-500 font-medium"><FileText size={10} />{editor.storage.characterCount.words()}</span>
          <span className="flex items-center gap-1 text-[10px] text-slate-500 font-medium"><Hash size={10} />{editor.storage.characterCount.characters()}</span>
          <span className="flex items-center gap-1 text-[10px] text-slate-500 font-medium"><Clock size={10} />{Math.max(1, Math.ceil(editor.storage.characterCount.words() / 200))}m</span>
        </div>
      )}
    </div>
  );
}


function MenuButton({ onClick, isActive, icon, title }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded transition-colors ${isActive ? 'bg-[var(--color-brand-primary)] text-black' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}
    >
      {icon}
    </button>
  );
}
