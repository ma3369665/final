import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, X, Send, Mic, FileText, Code, PenTool, Hash, Plus, Check, 
  MessageSquare, Bookmark, FileCode, CheckCircle2, RefreshCw, Volume2, 
  Radio, Play, AlertCircle, ArrowRight
} from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';

const ADVANCED_PROMPTS = [
  { id: 'critique', label: 'Critique Writing Style', icon: PenTool, prompt: 'Critique the writing style of my active document and suggest professional improvements.' },
  { id: 'schedule', label: '5-Day Study Schedule', icon: FileText, prompt: 'Generate a structured 5-day study schedule based on my active notes and milestones.' },
  { id: 'eli5', label: 'Explain Like I am 5 (ELI5)', icon: Sparkles, prompt: 'Explain the core concepts of my current study topic as if I am 5 years old.' },
  { id: 'debug', label: 'Optimize & Debug Code', icon: Code, prompt: 'Review my active code snippets for potential bottlenecks, edge cases, and time complexity.' }
];

export default function StudyOSAICopilot({ activeView, onClose }) {
  const { aiChat, addAiChatMessage, customNotebooks, updateCustomNotebook } = useStudyStore();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat', 'prompts', 'context'

  // Modern Toast State
  const [toastMessage, setToastMessage] = useState(null);
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Interactive Insertion State
  const [insertedMsgIds, setInsertedMsgIds] = useState({});

  // Voice Copilot Modal State
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('listening'); // 'listening', 'thinking', 'speaking'
  const [voiceTranscript, setVoiceTranscript] = useState('');

  const messagesEndRef = useRef(null);

  const activeNotebook = customNotebooks?.find(nb => `notebook_${nb.id}` === activeView || nb.id === activeView);
  const activePage = activeNotebook ? {
    title: activeNotebook.title || activeNotebook.label,
    type: 'Notebook',
    content: activeNotebook.htmlContent || activeNotebook.content || ''
  } : null;

  const formatContext = (view) => {
    if (!view) return 'Dashboard';
    if (view === 'mission') return 'Mission Control';
    if (view === 'community') return 'Community Hub';
    if (view === 'drive') return 'Knowledge Drive';
    if (activeNotebook) return `Notebook: ${activeNotebook.title || activeNotebook.label}`;
    if (view.startsWith('notes_')) return 'Block Editor';
    if (view.startsWith('tools_')) return 'AI Tools';
    return view.charAt(0).toUpperCase() + view.slice(1);
  };



  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (activeTab === 'chat') {
      scrollToBottom();
    }
  }, [aiChat.messages, isTyping, activeTab]);

  const submitMessage = (textToSend) => {
    if (!textToSend.trim()) return;

    addAiChatMessage({ sender: 'user', text: textToSend });
    setIsTyping(true);
    setActiveTab('chat');

    setTimeout(() => {
      let replyText = `I have analyzed your request within the context of ${formatContext(activeView)}. Here are my insights:`;
      
      const lower = textToSend.toLowerCase();
      if (lower.includes('essay') || lower.includes('cellular') || lower.includes('critique')) {
        replyText = `### Cellular Structure Essay Outline & Critique\n\nHere is a structured academic outline and stylistic review:\n\n1. **Introduction**\n   - Hook: The cell is the fundamental unit of all living organisms.\n   - Thesis: Understanding organelle specialization reveals the intricate coordination required for cellular life.\n2. **Body Paragraph 1: The Command Center (Nucleus & ER)**\n   - Role of DNA as blueprint, translation via rough endoplasmic reticulum.\n3. **Body Paragraph 2: Powerhouses & Transport (Mitochondria & Golgi)**\n   - Energy transduction via ATP creation; sorting/routing proteins.\n4. **Conclusion**\n   - Summary of organelle coordination and global homeostasis.\n\n*Stylistic Tip*: Consider using stronger transition verbs between paragraphs to improve analytical flow.`;
      } else if (lower.includes('python') || lower.includes('stack') || lower.includes('code') || lower.includes('debug')) {
        replyText = `### Python Stack Implementation & Optimization\n\nHere is a clean, modern, fully optimized implementation of a Stack data structure in Python:\n\n\`\`\`python\nclass Stack:\n    def __init__(self):\n        self.items = []\n\n    def is_empty(self):\n        return len(self.items) == 0\n\n    def push(self, item):\n        self.items.append(item)\n\n    def pop(self):\n        if not self.is_empty():\n            return self.items.pop()\n        raise IndexError("pop from empty stack")\n\n    def peek(self):\n        if not self.is_empty():\n            return self.items[-1]\n        return None\n\`\`\`\n\n*Complexity Analysis*: All push, pop, and peek operations execute in **O(1)** constant time.`;
      } else if (lower.includes('summarize') || lower.includes('biology') || lower.includes('schedule') || lower.includes('eli5')) {
        replyText = `### Study Summary & Master Schedule\n\nBased on your active workspace and saved sources, here are the key highlights:\n\n- **Eukaryotic Cells:** Possess membrane-bound organelles (e.g., mitochondria, nucleus, Golgi).\n- **ATP Synthesis:** Occurs across the folded inner mitochondrial membrane (cristae).\n- **Ribosomes:** Sites of translation where mRNA codons are transformed into polypeptide chains.\n\n### Recommended 3-Day Action Plan\n- **Day 1**: Review membrane dynamics and complete 2 practice quizzes.\n- **Day 2**: Draft the introduction and body paragraphs of your biology essay.\n- **Day 3**: Conduct peer review and execute code test cases.`;
      } else if (activeNotebook) {
        replyText = `I see you are working in the notebook **"${activeNotebook.title || activeNotebook.label}"**. Based on its contents, here are some thoughts on your query:\n\n${activeNotebook.content ? activeNotebook.content.slice(0, 150) + '...' : 'Your notebook currently has no content. Start writing to get more specific AI insights.'}`;
      }

      addAiChatMessage({ sender: 'ai', text: replyText });
      setIsTyping(false);
    }, 1500);
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!input.trim()) return;
    submitMessage(input);
    setInput('');
  };

  const handleInsertIntoEditor = (msgId, contentToInsert) => {
    if (!activeNotebook) {
      triggerToast("No active notebook selected to insert content into!");
      return;
    }

    const currentHtmlContent = activeNotebook.htmlContent || activeNotebook.content || '';
    // Generate styled block matching Growgress premium glassmorphic UI
    const formattedAppend = `<div class="ai-generated-block" style="border-left: 3px solid #d946ef; padding-left: 1rem; margin: 1.5rem 0; background: rgba(217, 70, 239, 0.05); padding-top: 0.5rem; padding-bottom: 0.5rem; border-radius: 0.25rem;">${contentToInsert.replace(/\n/g, '<br/>')}</div><p></p>`;
    
    updateCustomNotebook(activeNotebook.id, { 
      htmlContent: currentHtmlContent + formattedAppend,
      content: currentHtmlContent + formattedAppend
    });
    
    setInsertedMsgIds(prev => ({ ...prev, [msgId]: true }));
    setTimeout(() => {
      setInsertedMsgIds(prev => ({ ...prev, [msgId]: false }));
    }, 3000);
    triggerToast("Inserted AI Response into Editor!");
  };

  const handleStartVoiceSession = () => {
    setIsVoiceModalOpen(true);
    setVoiceStatus('listening');
    setVoiceTranscript('Listening to your voice prompt...');

    setTimeout(() => {
      setVoiceStatus('thinking');
      setVoiceTranscript('Analyzing speech input and synthesizing university-grade response...');

      setTimeout(() => {
        setVoiceStatus('speaking');
        setVoiceTranscript("I have reviewed your active document. I recommend structuring your primary arguments around cellular metabolic pathways before diving into genetic inheritance. Would you like me to insert this outline into your notes?");
      }, 2500);
    }, 3000);
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#0a0c10]/95 border border-white/10 rounded-[2rem] shadow-2xl backdrop-blur-3xl ring-1 ring-white/5 relative overflow-hidden">
      
      {/* Ambient Glow */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-fuchsia-500/15 blur-[100px] pointer-events-none rounded-full" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-purple-500/10 blur-[100px] pointer-events-none rounded-full" />

      {/* Header */}
      <div className="p-6 pb-4 flex items-center justify-between shrink-0 relative z-10 border-b border-white/5 bg-white/[0.01]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/25 shrink-0">
            <Sparkles size={20} className="text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-white leading-tight truncate">Universal Copilot</h2>
            <p className="text-xs text-fuchsia-400 font-medium truncate flex items-center gap-1">
              <span>Context:</span> <span className="bg-fuchsia-500/10 px-2 py-0.5 rounded border border-fuchsia-500/20 text-white font-bold">{formatContext(activeView)}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={handleStartVoiceSession}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-500/40 rounded-xl text-xs font-bold text-fuchsia-300 shadow-lg shadow-fuchsia-500/10 transition-all hover:scale-105"
            title="Start Interactive Voice Copilot Session"
          >
            <Radio size={14} className="animate-pulse text-fuchsia-400" /> Voice Mode
          </button>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="px-6 py-2 border-b border-white/5 bg-white/[0.01] flex gap-2 shrink-0 relative z-10">
        <button 
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'chat' ? 'bg-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/25' : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'}`}
        >
          <MessageSquare size={14} /> Copilot Chat
        </button>
        <button 
          onClick={() => setActiveTab('prompts')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'prompts' ? 'bg-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/25' : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'}`}
        >
          <Bookmark size={14} /> Prompt Library
        </button>
        <button 
          onClick={() => setActiveTab('context')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'context' ? 'bg-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/25' : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'}`}
        >
          <FileCode size={14} /> Page Analyzer
        </button>
      </div>

      {/* TAB 1: Copilot Chat Feed */}
      {activeTab === 'chat' && (
        <div className="flex-1 overflow-y-auto scroll-smooth p-6 space-y-6 relative z-10 scrollbar-hide min-h-0 flex flex-col">
          {aiChat.messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
              <div 
                className={`max-w-[92%] rounded-[1.5rem] p-5 text-sm leading-relaxed shadow-lg ${
                  msg.sender === 'user' 
                    ? 'bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white rounded-br-sm font-medium' 
                    : 'bg-white/[0.03] border border-white/10 text-slate-200 rounded-bl-sm backdrop-blur-md shadow-inner'
                }`}
              >
                <div className="whitespace-pre-wrap font-sans">{msg.text}</div>
                
                {/* Interactive Action: Insert into Active Page */}
                {msg.sender === 'ai' && (
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-4">
                    <span className="text-[11px] text-fuchsia-400 font-medium flex items-center gap-1">
                      <Sparkles size={12} /> AI Synthesized Output
                    </span>
                    <button 
                      onClick={() => handleInsertIntoEditor(msg.id, msg.text)}
                      disabled={insertedMsgIds[msg.id]}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow ${
                        insertedMsgIds[msg.id] 
                          ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300' 
                          : 'bg-white/10 hover:bg-white/20 text-white border border-white/10'
                      }`}
                    >
                      {insertedMsgIds[msg.id] ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Plus size={14} />}
                      {insertedMsgIds[msg.id] ? 'Inserted into Editor' : 'Insert into Active Page'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex items-start">
              <div className="bg-white/[0.03] border border-white/10 rounded-[1.5rem] rounded-bl-sm p-5 flex items-center gap-3 backdrop-blur-md shadow-lg">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-fuchsia-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-fuchsia-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-fuchsia-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* TAB 2: Prompt Library */}
      {activeTab === 'prompts' && (
        <div className="flex-1 overflow-y-auto p-6 space-y-4 relative z-10 scrollbar-hide min-h-0">
          <div className="border-b border-white/5 pb-3 mb-2">
            <h3 className="text-sm font-bold text-white mb-1">Advanced Prompt Library</h3>
            <p className="text-xs text-slate-400">Select an expert prompt template to instantly analyze or optimize your active workspace.</p>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {ADVANCED_PROMPTS.map(p => {
              const Icon = p.icon;
              return (
                <div 
                  key={p.id}
                  onClick={() => submitMessage(p.prompt)}
                  className="bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-fuchsia-500/30 rounded-2xl p-4 flex items-start gap-4 cursor-pointer transition-all group shadow-md"
                >
                  <div className="p-2.5 bg-fuchsia-500/10 text-fuchsia-400 rounded-xl shrink-0 group-hover:scale-110 transition-transform shadow-inner">
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-white text-sm mb-1 group-hover:text-fuchsia-300 transition-colors">{p.label}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-normal">{p.prompt}</p>
                  </div>
                  <ArrowRight size={16} className="text-slate-600 group-hover:text-fuchsia-400 group-hover:translate-x-1 transition-all self-center shrink-0" />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Page Analyzer Context */}
      {activeTab === 'context' && (
        <div className="flex-1 overflow-y-auto p-6 space-y-6 relative z-10 scrollbar-hide min-h-0">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold text-white mb-1">Active Page AI Analysis</h3>
            <p className="text-xs text-slate-400">Real-time contextual inspection of your current workspace document.</p>
          </div>

          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 space-y-4 shadow-inner">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 bg-blue-500/20 text-blue-400 rounded-xl shrink-0 shadow-inner">
                  <FileText size={20} />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-base truncate">{activePage?.title || 'Welcome to your Workspace'}</h4>
                  <p className="text-xs text-slate-400 truncate">Type: {activePage?.type || 'document'} • Status: Synced</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl shadow">
                AI Ready
              </span>
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Document Summary</span>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {activePage?.content 
                    ? activePage.content.replace(/<[^>]+>/g, '').slice(0, 180) + '...' 
                    : 'This document contains foundational notes, structured formatting, and task checklists.'}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Recommended Next Steps</span>
                <ul className="text-xs text-fuchsia-300 mt-1 space-y-1 list-disc list-inside font-medium">
                  <li>Expand the primary thesis statement in paragraph 2.</li>
                  <li>Incorporate a comparative table for key vocabulary terms.</li>
                  <li>Generate a practice quiz to verify core comprehension.</li>
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 flex justify-end">
              <button 
                onClick={() => submitMessage(`Analyze and critique the contents of my active page: ${activePage?.title}`)}
                className="px-5 py-2.5 bg-fuchsia-500 hover:bg-fuchsia-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-fuchsia-500/20 transition-all flex items-center gap-1.5"
              >
                <Sparkles size={14} /> Run Deep Analysis
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Input Box */}
      <div className="p-6 pt-0 relative z-10 shrink-0">
        <form onSubmit={handleSubmit} className="relative bg-white/5 border border-white/10 rounded-2xl shadow-2xl focus-within:border-white/30 transition-colors">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Copilot anything about your workspace..."
            className="w-full bg-transparent border-none pl-5 pr-24 py-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-0"
          />
          
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <button 
              type="button" 
              onClick={handleStartVoiceSession}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:bg-white/10 hover:text-fuchsia-400 transition-colors"
              title="Voice Mode"
            >
              <Mic size={16} />
            </button>
            <button 
              type="submit"
              disabled={!input.trim() || isTyping}
              className="w-10 h-10 rounded-xl bg-fuchsia-500 text-white flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 shadow-lg shadow-fuchsia-500/25"
            >
              <Send size={16} className={input.trim() ? 'translate-x-0.5 -translate-y-0.5' : ''} />
            </button>
          </div>
        </form>
      </div>

      {/* --- PORTALED AI VOICE COPILOT MODAL --- */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isVoiceModalOpen && (
            <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 border border-white/10 rounded-3xl p-10 max-w-lg w-full shadow-2xl flex flex-col items-center text-center gap-8 relative overflow-hidden"
              >
                {/* Ambient Glows */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-500/20 blur-[100px] pointer-events-none rounded-full" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 blur-[100px] pointer-events-none rounded-full" />

                <div className="flex items-center justify-between w-full border-b border-white/10 pb-4 relative z-10">
                  <div className="flex items-center gap-2 text-fuchsia-400 font-bold text-sm">
                    <Radio size={18} className="animate-pulse" /> AI Voice Copilot Mode
                  </div>
                  <button onClick={() => setIsVoiceModalOpen(false)} className="p-2 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-colors">
                    <X size={18} />
                  </button>
                </div>

                {/* Animated Voice Orb / Waveform */}
                <div className="relative flex items-center justify-center my-6 z-10">
                  <div className={`absolute w-36 h-36 rounded-full blur-2xl transition-all duration-500 ${
                    voiceStatus === 'listening' ? 'bg-fuchsia-500/40 animate-pulse' :
                    voiceStatus === 'thinking' ? 'bg-blue-500/40 animate-spin' :
                    'bg-emerald-500/40 animate-bounce'
                  }`} />
                  
                  <div className={`w-28 h-28 rounded-full flex items-center justify-center relative z-10 border-2 shadow-2xl transition-all duration-500 ${
                    voiceStatus === 'listening' ? 'bg-gradient-to-br from-fuchsia-500 to-purple-600 border-fuchsia-300 animate-pulse' :
                    voiceStatus === 'thinking' ? 'bg-gradient-to-br from-blue-500 to-cyan-600 border-blue-300' :
                    'bg-gradient-to-br from-emerald-500 to-teal-600 border-emerald-300'
                  }`}>
                    {voiceStatus === 'listening' && <Mic size={44} className="text-white animate-bounce" />}
                    {voiceStatus === 'thinking' && <RefreshCw size={44} className="text-white animate-spin" />}
                    {voiceStatus === 'speaking' && <Volume2 size={44} className="text-white animate-pulse" />}
                  </div>
                </div>

                {/* Status & Transcript */}
                <div className="space-y-3 relative z-10 w-full">
                  <span className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border shadow ${
                    voiceStatus === 'listening' ? 'bg-fuchsia-500/20 border-fuchsia-500/40 text-fuchsia-300' :
                    voiceStatus === 'thinking' ? 'bg-blue-500/20 border-blue-500/40 text-blue-300' :
                    'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  }`}>
                    {voiceStatus === 'listening' ? 'Listening...' : voiceStatus === 'thinking' ? 'Synthesizing...' : 'AI Speaking'}
                  </span>
                  <div className="p-6 bg-white/[0.03] border border-white/5 rounded-2xl min-h-[100px] flex items-center justify-center shadow-inner">
                    <p className="text-sm text-slate-200 leading-relaxed font-medium">{voiceTranscript}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4 w-full relative z-10 pt-4 border-t border-white/10 justify-center">
                  <button 
                    onClick={() => setIsVoiceModalOpen(false)}
                    className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all text-xs shadow"
                  >
                    End Session
                  </button>
                  {voiceStatus === 'speaking' && (
                    <button 
                      onClick={() => {
                        handleInsertIntoEditor('voice_1', "### AI Voice Copilot Recommendations\n\n- Structure primary arguments around cellular metabolic pathways.\n- Establish baseline homeostasis definitions before diving into genetic inheritance.");
                        setIsVoiceModalOpen(false);
                      }}
                      className="px-6 py-3 bg-gradient-to-r from-fuchsia-500 to-purple-600 hover:opacity-90 text-white font-bold rounded-xl shadow-lg shadow-fuchsia-500/25 transition-all text-xs flex items-center gap-1.5"
                    >
                      <Plus size={14} /> Insert Outline into Notes
                    </button>
                  )}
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
              className="fixed bottom-8 right-8 z-[800] bg-slate-900/95 backdrop-blur-xl border border-fuchsia-500/30 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 ring-1 ring-white/10"
            >
              <div className="w-8 h-8 rounded-xl bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center shrink-0 shadow-inner">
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
