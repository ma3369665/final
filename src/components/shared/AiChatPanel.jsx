import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot, User, Sparkles, Loader2, RotateCcw, Maximize2, Minimize2 } from 'lucide-react';
import { useAiChat } from '../../hooks/useAiChat';
import ReactMarkdown from 'react-markdown';

export default function AiChatPanel({ 
  isOpen, 
  onClose, 
  agentId = 'assistant',
  agentName = 'Growgress AI',
  endpoint = '/ai/chat',
  contextData = {},
  placeholder = "Ask me anything..."
}) {
  const { messages, sendMessage, isStreaming, error } = useAiChat(endpoint);
  const [input, setInput] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isStreaming]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    sendMessage(input, contextData);
    setInput('');
  };

  const expandedClasses = "fixed inset-0 w-full h-[100dvh] z-[100] flex flex-col rounded-none bg-slate-900/95 backdrop-blur-xl border-none";
  const defaultClasses = "fixed bottom-0 left-0 right-0 w-full h-[65dvh] sm:bottom-24 sm:left-6 sm:w-[320px] sm:h-[480px] sm:max-h-[70vh] sm:max-w-[calc(100vw-3rem)] z-50 flex flex-col rounded-t-[2rem] sm:rounded-[2rem] bg-slate-900/95 sm:bg-slate-900/90 backdrop-blur-xl border-t sm:border border-white/10 shadow-[0_-10px_60px_-15px_rgba(0,0,0,0.5)] sm:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] overflow-hidden";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={isExpanded ? expandedClasses : defaultClasses}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500/20 to-cyan-500/20 border border-white/10 flex items-center justify-center">
                <Bot size={20} className="text-violet-400" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">{agentName}</h3>
                <p className="text-[10px] text-white/50 uppercase tracking-wider font-bold">Online</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors border border-transparent hover:border-white/10"
              >
                {isExpanded ? <Minimize2 size={16} className="text-white/70" /> : <Maximize2 size={16} className="text-white/70" />}
              </button>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors border border-transparent hover:border-white/10"
              >
                <X size={16} className="text-white/70" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6">
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-violet-500/10 to-cyan-500/10 border border-white/5 flex items-center justify-center mb-4">
                  <Sparkles size={28} className="text-violet-400 opacity-80" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2">How can I help you?</h4>
                <p className="text-xs text-white/50 leading-relaxed">
                  I'm your personal AI assistant. Ask me questions, request study help, or just say hi!
                </p>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div key={msg.id || i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === 'user' 
                      ? 'bg-blue-500/20 border border-blue-500/30' 
                      : 'bg-violet-500/20 border border-violet-500/30'
                  }`}>
                    {msg.role === 'user' ? <User size={14} className="text-blue-400" /> : <Bot size={14} className="text-violet-400" />}
                  </div>
                  <div className={`px-4 py-3 rounded-2xl max-w-[80%] ${
                    msg.role === 'user'
                      ? 'bg-blue-500/10 border border-blue-500/20 text-white rounded-tr-sm'
                      : 'bg-white/[0.04] border border-white/10 text-white/90 rounded-tl-sm'
                  }`}>
                    <div className="prose prose-invert prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10 text-sm">
                      <ReactMarkdown>{msg.content || (isStreaming && i === messages.length - 1 ? '...' : '')}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))
            )}
            {error && (
              <div className="flex items-center gap-2 text-rose-400 text-xs bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl">
                <RotateCcw size={14} /> {error}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-white/[0.02] border-t border-white/10">
            <form onSubmit={handleSubmit} className="flex items-center gap-2 relative">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={placeholder}
                disabled={isStreaming}
                className="flex-1 bg-black/40 border border-white/10 rounded-full pl-5 pr-12 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500/50 focus:bg-black/60 transition-all disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isStreaming}
                className="absolute right-2 w-8 h-8 rounded-full bg-violet-500 hover:bg-violet-600 disabled:bg-violet-500/30 disabled:text-white/30 flex items-center justify-center transition-colors text-white"
              >
                {isStreaming ? <Loader2 size={16} className="animate-spin" /> : <Send size={14} className="ml-0.5" />}
              </button>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
