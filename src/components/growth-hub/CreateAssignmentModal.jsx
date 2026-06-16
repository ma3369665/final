import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, CalendarDays, Sparkles, Building2, Send, Paperclip, FileText } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';

export default function CreateAssignmentModal({ onClose }) {
  const { environment } = useStudyStore();
  const { spaces, addAssignment } = useGrowthHubStore();
  const isDark = environment.isDarkMode;

  const managedSpaces = spaces.filter(s => s.role === 'advisor');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [xp, setXp] = useState(100);
  const [priority, setPriority] = useState('Normal');
  const [targetSpaceId, setTargetSpaceId] = useState(managedSpaces[0]?.id || '');
  
  // Format current date + 1 day as default deadline
  const tmr = new Date();
  tmr.setDate(tmr.getDate() + 1);
  const [deadline, setDeadline] = useState(tmr.toISOString().slice(0, 16));
  const [attachedFile, setAttachedFile] = useState(null);

  const handleFileUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFile(e.target.files[0]);
    }
  };

  const handleCreate = () => {
    if (!title.trim() || !targetSpaceId) return;
    addAssignment({
      title,
      description,
      xp: parseInt(xp, 10) || 0,
      priority,
      spaceId: targetSpaceId,
      deadline: new Date(deadline).toISOString()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={`w-full max-w-2xl flex flex-col max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl border ${
          isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className={`p-6 border-b flex items-center justify-between ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
          <h2 className="text-xl font-bold">Create New Assignment</h2>
          <button onClick={onClose} className="p-2 rounded-lg bg-black/10 hover:bg-black/20 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Form Fields */}
          <div>
            <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              Assignment Title
            </label>
            <input 
              type="text"
              placeholder="e.g. Chapter 5 Physics Quiz"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className={`w-full p-3 rounded-xl border font-medium outline-none transition-colors ${
                isDark ? 'bg-black/50 border-white/10 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 focus:border-emerald-500'
              }`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                Target Space
              </label>
              <div className={`flex items-center gap-2 p-3 rounded-xl border ${isDark ? 'bg-black/50 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                <Building2 size={16} className="text-emerald-500 shrink-0" />
                <select
                  value={targetSpaceId}
                  onChange={e => setTargetSpaceId(e.target.value)}
                  className="w-full bg-transparent outline-none text-sm font-medium cursor-pointer"
                >
                  {managedSpaces.length === 0 && <option value="">No managed spaces</option>}
                  {managedSpaces.map(s => (
                    <option key={s.id} value={s.id} className={isDark ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                Deadline
              </label>
              <div className={`flex items-center gap-2 p-3 rounded-xl border ${isDark ? 'bg-black/50 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                <CalendarDays size={16} className="text-blue-500 shrink-0" />
                <input 
                  type="datetime-local"
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                  className="w-full bg-transparent outline-none text-sm font-medium"
                />
              </div>
            </div>
          </div>

          <div>
            <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              Instructions
            </label>
            <textarea 
              placeholder="Write detailed instructions here..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              className={`w-full p-3 rounded-xl border text-sm outline-none resize-none transition-colors ${
                isDark ? 'bg-black/50 border-white/10 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 focus:border-emerald-500'
              }`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                XP Reward
              </label>
              <div className={`flex items-center gap-2 p-3 rounded-xl border ${isDark ? 'bg-black/50 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                <Sparkles size={16} className="text-emerald-500" />
                <input 
                  type="number"
                  value={xp}
                  onChange={e => setXp(e.target.value)}
                  className="bg-transparent outline-none w-full font-bold text-emerald-500"
                />
              </div>
            </div>
            <div>
              <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                Priority
              </label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value)}
                className={`w-full p-3 rounded-xl border text-sm font-bold outline-none cursor-pointer ${
                  isDark ? 'bg-black/50 border-white/10' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <option value="Normal">Normal</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          {/* Attachments Dropzone */}
          <label className={`w-full flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
            isDark ? 'border-white/10 hover:border-emerald-500/50 hover:bg-white/5' : 'border-slate-200 hover:border-emerald-400 hover:bg-slate-50'
          }`}>
            {attachedFile ? (
              <>
                <FileText size={24} className="mb-2 text-blue-500" />
                <span className="text-sm font-bold truncate max-w-full px-4">{attachedFile.name}</span>
                <span className="text-xs opacity-50 mt-1">{(attachedFile.size / 1024 / 1024).toFixed(2)} MB</span>
              </>
            ) : (
              <>
                <Paperclip size={24} className="mb-2 opacity-50" />
                <span className="text-sm font-medium">Click to attach resources or worksheets</span>
                <span className="text-xs opacity-50 mt-1">PDF, DOCX, links supported</span>
              </>
            )}
            <input type="file" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>

        <div className={`p-6 border-t flex items-center justify-end gap-3 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
          <button onClick={onClose} className={`px-5 py-2.5 rounded-xl font-bold text-sm ${isDark ? 'bg-white/10 hover:bg-white/20' : 'bg-slate-100 hover:bg-slate-200'}`}>
            Cancel
          </button>
          <button onClick={handleCreate} disabled={!title.trim() || !targetSpaceId} className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm flex items-center gap-2 transition-all disabled:opacity-50">
            <Send size={16} />
            Assign Task
          </button>
        </div>
      </motion.div>
    </div>
  );
}
