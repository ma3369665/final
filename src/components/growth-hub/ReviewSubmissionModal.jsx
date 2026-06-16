import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Check, XCircle, FileText, Link as LinkIcon, AlertCircle, Sparkles, MessageSquare
} from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';
import { useGamificationStore } from '../../store/useGamificationStore';

export default function ReviewSubmissionModal({ assignment, onClose }) {
  const { environment } = useStudyStore();
  const { updateAssignmentStatus } = useGrowthHubStore();
  const { addXp } = useGamificationStore();
  const isDark = environment.isDarkMode;

  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!assignment) return null;

  const handleAction = (status) => {
    setIsSubmitting(true);
    setTimeout(() => {
      updateAssignmentStatus(assignment.id, status);
      if (status === 'completed') {
        addXp(assignment.xp || 0);
      }
      setIsSubmitting(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={`w-full max-w-4xl flex flex-col md:flex-row max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl border ${
          isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        
        {/* Left Side: Submission Content */}
        <div className={`flex-1 flex flex-col overflow-y-auto ${isDark ? 'bg-slate-900/50' : 'bg-slate-50/50'}`}>
          <div className={`p-6 border-b flex items-start justify-between ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                  isDark ? 'bg-white/10 text-white/70' : 'bg-slate-200 text-slate-600'
                }`}>
                  Submission Review
                </span>
                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                  assignment.status === 'completed' ? 'bg-emerald-500/20 text-emerald-500' : 
                  assignment.status === 'overdue' ? 'bg-red-500/20 text-red-500' : 'bg-amber-500/20 text-amber-500'
                }`}>
                  {assignment.status}
                </span>
              </div>
              <h2 className="text-2xl font-black">{assignment.title}</h2>
              <p className={`text-sm mt-1 flex items-center gap-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Submitted by: Student Name
              </p>
            </div>
            <button onClick={onClose} className="md:hidden p-2 rounded-lg bg-black/10 hover:bg-black/20 transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="p-6 flex-1 flex flex-col gap-6">
            <div className={`flex-1 rounded-xl border border-dashed flex flex-col items-center justify-center p-8 text-center ${
              isDark ? 'border-white/10 bg-white/5' : 'border-slate-300 bg-slate-50'
            }`}>
              {/* Mock submission view */}
              <LinkIcon size={48} className={`mb-4 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
              <h3 className="text-lg font-bold">Attached Link</h3>
              <a href="#" className="text-emerald-500 hover:underline mt-2">https://docs.google.com/document/d/mock-link-123</a>
            </div>
          </div>
        </div>

        {/* Right Side: Grading & Feedback */}
        <div className={`w-full md:w-96 flex flex-col border-l ${isDark ? 'border-white/10 bg-slate-950' : 'border-slate-200 bg-white'}`}>
          <div className="p-4 flex items-center justify-between border-b border-inherit">
            <h3 className="font-bold flex items-center gap-2"><Sparkles size={16} className="text-emerald-500"/> Grading</h3>
            <button onClick={onClose} className="hidden md:flex p-1.5 rounded-lg hover:bg-black/10 transition-colors opacity-50 hover:opacity-100">
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 p-6 flex flex-col">
            
            <div className="mb-6">
              <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                XP Reward
              </label>
              <div className={`flex items-center justify-between p-3 rounded-xl border ${isDark ? 'border-white/10 bg-black/50' : 'border-slate-200 bg-slate-50'}`}>
                <span className="font-bold text-emerald-500">+{assignment.xp} XP</span>
                <button className={`text-xs font-bold px-2 py-1 rounded ${isDark ? 'bg-white/10' : 'bg-slate-200'}`}>Edit</button>
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                Feedback Notes
              </label>
              <textarea 
                placeholder="Write your feedback for the student..."
                value={feedback}
                onChange={e => setFeedback(e.target.value)}
                className={`flex-1 w-full p-3 rounded-xl border text-sm outline-none resize-none transition-colors ${
                  isDark ? 'bg-black/50 border-white/10 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 focus:border-emerald-500'
                }`}
              />
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-col gap-3">
              <button 
                onClick={() => handleAction('completed')}
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all disabled:opacity-50"
              >
                <Check size={18} />
                Approve & Give XP
              </button>
              <button 
                onClick={() => handleAction('pending')}
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold transition-all disabled:opacity-50"
              >
                <XCircle size={18} />
                Reject & Request Edits
              </button>
            </div>

          </div>
        </div>

      </motion.div>
    </div>
  );
}
