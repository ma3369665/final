import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Image as ImageIcon, Link as LinkIcon, Check, Copy } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';

export default function CreateSpaceModal({ onClose }) {
  const { environment } = useStudyStore();
  const { addSpace } = useGrowthHubStore();
  const isDark = environment.isDarkMode;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isCreated, setIsCreated] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [coverImage, setCoverImage] = useState(null);

  const handleImageUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      setCoverImage(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleCreate = () => {
    addSpace({ name, description, coverImage });
    setInviteCode('GRW-' + Math.random().toString(36).substring(2, 8).toUpperCase());
    setIsCreated(true);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={`w-full max-w-xl flex flex-col overflow-hidden rounded-2xl shadow-2xl border ${
          isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className={`p-6 border-b flex items-center justify-between ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
          <h2 className="text-xl font-bold">Create New Space</h2>
          <button onClick={onClose} className="p-2 rounded-lg bg-black/10 hover:bg-black/20 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 p-6 space-y-6">
          {!isCreated ? (
            <>
              {/* Image Upload Placeholder */}
              <label className={`w-full h-32 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors relative overflow-hidden ${
                isDark ? 'border-white/10 bg-black/20 hover:border-emerald-500/50 hover:bg-white/5' : 'border-slate-200 bg-slate-50 hover:border-emerald-400 hover:bg-slate-100'
              }`}>
                {coverImage ? (
                  <img src={coverImage} alt="Cover Preview" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <>
                    <ImageIcon size={24} className="mb-2 opacity-50" />
                    <span className="text-sm font-bold">Upload Space Cover</span>
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>

              <div>
                <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Space Name
                </label>
                <input 
                  type="text"
                  placeholder="e.g. Advanced React Bootcamp"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className={`w-full p-3 rounded-xl border font-bold text-lg outline-none transition-colors ${
                    isDark ? 'bg-black/50 border-white/10 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 focus:border-emerald-500'
                  }`}
                />
              </div>

              <div>
                <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Description (Optional)
                </label>
                <textarea 
                  placeholder="What is this space for?"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  className={`w-full p-3 rounded-xl border text-sm outline-none resize-none transition-colors ${
                    isDark ? 'bg-black/50 border-white/10 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 focus:border-emerald-500'
                  }`}
                />
              </div>

              <button 
                onClick={handleCreate}
                disabled={!name.trim()}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all disabled:opacity-50"
              >
                Create Space
              </button>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center text-center py-6">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mb-4">
                <Check size={32} />
              </div>
              <h3 className="text-2xl font-black mb-2">Space Created!</h3>
              <p className={`text-sm mb-8 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Share this invite code with students or employees so they can join.
              </p>

              <div className={`w-full p-4 rounded-xl border flex items-center justify-between ${
                isDark ? 'bg-black/50 border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center gap-3">
                  <LinkIcon size={20} className="text-emerald-500" />
                  <span className="font-mono text-xl tracking-wider font-bold">{inviteCode}</span>
                </div>
                <button 
                  onClick={handleCopy}
                  className={`p-2 rounded-lg transition-colors ${
                    copied ? 'bg-emerald-500 text-white' : (isDark ? 'bg-white/10 hover:bg-white/20' : 'bg-slate-200 hover:bg-slate-300')
                  }`}
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                </button>
              </div>

              <button 
                onClick={onClose}
                className="w-full py-3 mt-8 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all"
              >
                Go to Dashboard
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
