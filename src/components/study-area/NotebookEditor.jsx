import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef, useCallback } from 'react';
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
import { Bold, Italic, Strikethrough, Code, Heading1, Heading2, Heading3, List, ListOrdered, ListTodo, Quote, Image as ImageIcon, Table as TableIcon, AlignLeft, AlignCenter, AlignRight, Highlighter, Underline as UnderlineIcon, Sparkles, Loader2, Send, Minus, Undo2, Redo2, Link as LinkIcon, Unlink } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { SlashCommands } from './workspace/slash-commands/slashExtension';

const NotebookEditor = forwardRef(({ notebookId, initialContent, onUpdate }, ref) => {
  const { grantEditorXp } = useStudyStore();
  const typingCountRef = useRef(0);
  const [showAIPrompt, setShowAIPrompt] = useState(false);
  const [aiPrompt, setAIPrompt] = useState('');
  const [isAIGenerating, setIsAIGenerating] = useState(false);
  const aiInputRef = useRef(null);
  const fileInputRef = useRef(null);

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
      TableRow, TableHeader, TableCell,
      Highlight.configure({ multicolor: true }),
      Underline,
      Link.configure({ openOnClick: false, HTMLAttributes: { class: 'text-emerald-400 underline underline-offset-2 hover:text-emerald-300 cursor-pointer transition-colors' } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      CharacterCount,
      SlashCommands,
      Placeholder.configure({ placeholder: "Type '/' for commands or start writing..." }),
    ],
    content: initialContent || '',
    editorProps: {
      attributes: { class: 'prose prose-invert prose-emerald max-w-none focus:outline-none min-h-[400px]' },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const words = editor.storage.characterCount.words();
      // Extract headings
      const headings = [];
      editor.state.doc.descendants((node) => {
        if (node.type.name === 'heading') {
          headings.push({ level: node.attrs.level, text: node.textContent });
        }
      });
      const isUserTriggered = editor.isFocused;
      onUpdate(html, { words, headings }, !isUserTriggered);
      if (isUserTriggered) {
        typingCountRef.current += 1;
        if (typingCountRef.current > 50) { grantEditorXp(); typingCountRef.current = 0; }
      }
    },
  });

  useEffect(() => {
    if (editor) {
      if (editor.getHTML() !== initialContent) {
        editor.commands.setContent(initialContent || '');
      } else {
        // Content is already same (e.g. on mount), calculate stats and send to parent
        const words = editor.storage.characterCount.words();
        const headings = [];
        editor.state.doc.descendants((node) => {
          if (node.type.name === 'heading') {
            headings.push({ level: node.attrs.level, text: node.textContent });
          }
        });
        onUpdate(editor.getHTML(), { words, headings }, true);
      }
    }
  }, [notebookId, editor]);

  useImperativeHandle(ref, () => ({
    insertContent: (html) => { if (editor) editor.chain().focus().insertContent(html).run(); },
    getEditor: () => editor,
  }));

  useEffect(() => {
    const handleImageUpload = () => fileInputRef.current?.click();
    const handleAIPrompt = () => { setShowAIPrompt(true); setTimeout(() => aiInputRef.current?.focus(), 100); };
    window.addEventListener('trigger-image-upload', handleImageUpload);
    window.addEventListener('trigger-ai-prompt', handleAIPrompt);
    return () => { window.removeEventListener('trigger-image-upload', handleImageUpload); window.removeEventListener('trigger-ai-prompt', handleAIPrompt); };
  }, []);

  const handleImageFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { editor.chain().focus().setImage({ src: reader.result }).run(); };
      reader.readAsDataURL(file);
      e.target.value = null;
    }
  };

  const handleAIGenerate = () => {
    if (!aiPrompt.trim()) return;
    setIsAIGenerating(true);
    setTimeout(() => {
      setIsAIGenerating(false); setShowAIPrompt(false);
      editor.chain().focus().insertContent(`<p>Here is a summary based on: <strong>"${aiPrompt}"</strong></p><ul><li><p><strong>Key Point 1:</strong> Productivity increases with focused sessions.</p></li><li><p><strong>Key Point 2:</strong> Breaking tasks into chunks prevents burnout.</p></li><li><p><strong>Key Point 3:</strong> Active recall improves retention.</p></li></ul>`).run();
      setAIPrompt(''); grantEditorXp();
    }, 1500);
  };

  if (!editor) return null;

  return (
    <div className="relative flex-1 flex flex-col">
      <input type="file" ref={fileInputRef} onChange={handleImageFile} accept="image/*" className="hidden" />

      {/* Bubble Menu */}
      <BubbleMenu editor={editor} tippyOptions={{ duration: 100 }} className="flex items-center p-1 bg-slate-900 border border-white/10 shadow-2xl rounded-xl overflow-hidden z-50">
        <Btn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} icon={<Bold size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} icon={<Italic size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} icon={<UnderlineIcon size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} icon={<Strikethrough size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().toggleHighlight().run()} active={editor.isActive('highlight')} icon={<Highlighter size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} icon={<Code size={14}/>}/>
        <div className="w-px h-4 bg-white/10 mx-0.5"/>
        <Btn onClick={() => { if(editor.isActive('link')){editor.chain().focus().unsetLink().run();}else{const u=window.prompt('URL:');if(u)editor.chain().focus().setLink({href:u}).run();}}} active={editor.isActive('link')} icon={editor.isActive('link')?<Unlink size={14}/>:<LinkIcon size={14}/>}/>
      </BubbleMenu>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 p-1 bg-white/[0.02] border border-white/8 rounded-xl mb-3 sticky top-0 z-20 backdrop-blur-md">
        <Btn onClick={() => editor.chain().focus().undo().run()} icon={<Undo2 size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().redo().run()} icon={<Redo2 size={14}/>}/>
        <div className="w-px h-4 bg-white/10 mx-0.5"/>
        <Btn onClick={() => editor.chain().focus().toggleHeading({level:1}).run()} active={editor.isActive('heading',{level:1})} icon={<Heading1 size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().toggleHeading({level:2}).run()} active={editor.isActive('heading',{level:2})} icon={<Heading2 size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().toggleHeading({level:3}).run()} active={editor.isActive('heading',{level:3})} icon={<Heading3 size={14}/>}/>
        <div className="w-px h-4 bg-white/10 mx-0.5"/>
        <Btn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} icon={<List size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} icon={<ListOrdered size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().toggleTaskList().run()} active={editor.isActive('taskList')} icon={<ListTodo size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} icon={<Quote size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().setHorizontalRule().run()} icon={<Minus size={14}/>}/>
        <div className="w-px h-4 bg-white/10 mx-0.5"/>
        <Btn onClick={() => fileInputRef.current?.click()} icon={<ImageIcon size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().insertTable({rows:3,cols:3,withHeaderRow:true}).run()} active={editor.isActive('table')} icon={<TableIcon size={14}/>}/>
        <div className="w-px h-4 bg-white/10 mx-0.5"/>
        <Btn onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({textAlign:'left'})} icon={<AlignLeft size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({textAlign:'center'})} icon={<AlignCenter size={14}/>}/>
        <Btn onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({textAlign:'right'})} icon={<AlignRight size={14}/>}/>
        <div className="w-px h-4 bg-white/10 mx-0.5"/>
        <button onClick={() => {setShowAIPrompt(true);setTimeout(() => aiInputRef.current?.focus(),100);}}
          className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-bold bg-gradient-to-r from-cyan-500/15 to-blue-500/15 text-cyan-400 hover:from-cyan-500/25 hover:to-blue-500/25 transition-all border border-cyan-500/20">
          <Sparkles size={12}/> AI
        </button>
      </div>

      {/* Editor Styles */}
      <style>{`
        .tiptap h1 { font-size: 2rem; font-weight: 800; margin-top: 2rem; margin-bottom: 0.75rem; color: #f1f5f9; letter-spacing: -0.02em; }
        .tiptap h2 { font-size: 1.5rem; font-weight: 700; margin-top: 1.5rem; margin-bottom: 0.5rem; color: #e2e8f0; }
        .tiptap h3 { font-size: 1.2rem; font-weight: 600; margin-top: 1.25rem; margin-bottom: 0.4rem; color: #cbd5e1; }
        .tiptap blockquote { border-left: 3px solid #10b981; padding: 0.75rem 1rem; margin: 1rem 0; background: rgba(16,185,129,0.05); border-radius: 0 0.75rem 0.75rem 0; color: #94a3b8; font-style: italic; }
        .tiptap code:not(pre code) { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.1); border-radius: 5px; padding: 2px 6px; font-size: 0.85em; color: #f472b6; }
        .tiptap ol { list-style-type: decimal; padding-left: 1.5rem; }
        .tiptap ol li { padding-left: 0.25rem; margin-bottom: 0.25rem; }
        .tiptap ol li::marker { color: #10b981; font-weight: 700; }
        .tiptap hr { border: none; height: 1px; background: linear-gradient(to right, transparent, rgba(255,255,255,0.15), transparent); margin: 2rem 0; }
        ul[data-type="taskList"] { list-style: none; padding: 0; }
        ul[data-type="taskList"] p { margin: 0; }
        ul[data-type="taskList"] li { display: flex; align-items: flex-start; margin-bottom: 0.5rem; }
        ul[data-type="taskList"] li > label { flex: 0 0 auto; margin-right: 0.5rem; user-select: none; }
        ul[data-type="taskList"] li > div { flex: 1 1 auto; }
        ul[data-type="taskList"] input[type="checkbox"] { accent-color: #10b981; width: 1.1rem; height: 1.1rem; cursor: pointer; }
        .tiptap p.is-editor-empty:first-child::before { content: attr(data-placeholder); float: left; color: #4b5563; pointer-events: none; height: 0; }
        .tiptap table { border-collapse: collapse; table-layout: fixed; width: 100%; margin: 1rem 0; overflow: hidden; border-radius: 8px; }
        .tiptap table td, .tiptap table th { min-width: 1em; border: 1px solid rgba(255,255,255,0.08); padding: 10px 12px; vertical-align: top; box-sizing: border-box; position: relative; }
        .tiptap table th { font-weight: 600; text-align: left; background-color: rgba(255,255,255,0.04); font-size: 0.85em; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
        .tiptap table .selectedCell:after { z-index: 2; position: absolute; content: ""; left: 0; right: 0; top: 0; bottom: 0; background: rgba(16,185,129,0.15); pointer-events: none; }
        mark { background-color: #fde047; border-radius: 3px; padding: 1px 3px; color: black; }
      `}</style>

      {/* Editor Content */}
      <div className="flex-1 mb-8">
        <EditorContent editor={editor} className="w-full h-full pb-10" />
      </div>

      {/* AI Prompt Overlay */}
      {showAIPrompt && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 w-[90%] max-w-lg z-50 bg-slate-900 border border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.15)] rounded-2xl p-4">
          <div className="flex items-center gap-3 border-b border-white/10 pb-3 mb-3">
            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400"><Sparkles size={18}/></div>
            <h3 className="font-bold text-white text-sm">Ask AI</h3>
            <button onClick={() => setShowAIPrompt(false)} className="ml-auto text-slate-400 hover:text-white text-xs">ESC</button>
          </div>
          <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl px-3 py-2 focus-within:border-cyan-500/50">
            <input ref={aiInputRef} type="text" value={aiPrompt} onChange={e => setAIPrompt(e.target.value)}
              onKeyDown={e => { if(e.key==='Enter'&&!isAIGenerating) handleAIGenerate(); if(e.key==='Escape') setShowAIPrompt(false); }}
              placeholder="e.g., Summarize the theory of relativity..." className="flex-1 bg-transparent text-sm text-white placeholder-white/40 outline-none" disabled={isAIGenerating}/>
            <button onClick={handleAIGenerate} disabled={isAIGenerating||!aiPrompt.trim()} className="p-1.5 rounded-lg bg-cyan-500 text-slate-900 font-bold disabled:opacity-50 hover:bg-cyan-400">
              {isAIGenerating ? <Loader2 size={14} className="animate-spin"/> : <Send size={14}/>}
            </button>
          </div>
          {isAIGenerating && <div className="mt-2 text-[10px] text-cyan-400/70 font-medium flex items-center gap-1 animate-pulse"><Sparkles size={10}/> Generating...</div>}
        </div>
      )}
    </div>
  );
});

function Btn({ onClick, active, icon }) {
  return (
    <button onClick={onClick} className={`p-1.5 rounded-lg transition-colors ${active ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:bg-white/10 hover:text-white'}`}>
      {icon}
    </button>
  );
}

NotebookEditor.displayName = 'NotebookEditor';
export default NotebookEditor;
