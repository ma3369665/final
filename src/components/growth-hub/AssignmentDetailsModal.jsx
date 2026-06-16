import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, CalendarDays, Clock, Sparkles, FileText, 
  Paperclip, Link as LinkIcon, Send, AlertCircle, CheckCircle2, MessageSquare, ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';

export default function AssignmentDetailsModal({ assignment, onClose }) {
  const { environment } = useStudyStore();
  const { submitAssignment, currentUser } = useGrowthHubStore();
  const isDark = environment.isDarkMode;
  const navigate = useNavigate();

  const [submissionType, setSubmissionType] = useState('file'); // 'file', 'link', 'text'
  const [submissionContent, setSubmissionContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSubmissionContent(`File: ${e.target.files[0].name}`);
    }
  };

  if (!assignment) return null;

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      submitAssignment(assignment.id, currentUser.id, submissionContent);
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
        
        {/* Left Side: Assignment Details */}
        <div className={`flex-1 flex flex-col overflow-y-auto ${isDark ? 'bg-slate-900/50' : 'bg-slate-50/50'}`}>
          <div className={`p-6 border-b flex items-start justify-between ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                  isDark ? 'bg-white/10' : 'bg-slate-200 text-slate-600'
                }`}>
                  {assignment.type}
                </span>
                {assignment.priority === 'Urgent' && (
                  <span className="flex items-center gap-1 text-xs font-bold text-red-500 bg-red-500/10 px-2 py-0.5 rounded">
                    <AlertCircle size={12} /> Urgent
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-black">{assignment.title}</h2>
              <p className={`text-sm mt-1 flex items-center gap-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                <span className="flex items-center gap-1.5"><CalendarDays size={14} /> Due: {new Date(assignment.deadline).toLocaleString()}</span>
                <span className="flex items-center gap-1.5 text-emerald-500"><Sparkles size={14} /> +{assignment.xp} XP</span>
              </p>
            </div>
            {/* Close button for mobile, visible mostly on small screens */}
            <button onClick={onClose} className="md:hidden p-2 rounded-lg bg-black/10 hover:bg-black/20 transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="p-6 flex-1 space-y-6">
            <section>
              <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Instructions</h3>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                Please review the attached material and complete the requirements before the deadline. Make sure to cite your sources if you are attaching external links.
                {/* Mock description */}
              </p>
            </section>

            <section>
              <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Attachments</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                  isDark ? 'border-white/10 hover:bg-white/5' : 'border-slate-200 hover:bg-slate-50'
                }`}>
                  <div className="p-2 bg-blue-500/20 text-blue-500 rounded-lg"><FileText size={16} /></div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-bold truncate">Study_Guide_Ch4.pdf</p>
                    <p className="text-xs opacity-50">1.2 MB</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Right Side: Submission Area */}
        <div className={`w-full md:w-96 flex flex-col border-l ${isDark ? 'border-white/10 bg-slate-950' : 'border-slate-200 bg-white'}`}>
          <div className="p-4 flex items-center justify-between border-b border-inherit">
            <h3 className="font-bold">Your Work</h3>
            <button onClick={onClose} className="hidden md:flex p-1.5 rounded-lg hover:bg-black/10 transition-colors opacity-50 hover:opacity-100">
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 p-6 flex flex-col">
            
            {assignment.status === 'submitted' || assignment.status === 'completed' ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                  assignment.status === 'completed' 
                    ? 'bg-emerald-500/20 text-emerald-500' 
                    : 'bg-blue-500/20 text-blue-500'
                }`}>
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-lg font-bold mb-2">
                  {assignment.status === 'completed' ? 'Work Approved!' : 'Work Submitted!'}
                </h3>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {assignment.status === 'completed' ? 'You have received your XP.' : 'Waiting for advisor review.'}
                </p>
              </div>
            ) : (
              <>
                {/* Submission Type Tabs */}
                <div className={`flex p-1 rounded-lg mb-6 ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
                  {['file', 'link', 'text'].map(type => (
                    <button
                      key={type}
                      onClick={() => setSubmissionType(type)}
                      className={`flex-1 flex justify-center items-center gap-2 py-1.5 text-xs font-bold rounded-md capitalize transition-all ${
                        submissionType === type 
                          ? (isDark ? 'bg-slate-800 text-white shadow' : 'bg-white text-slate-900 shadow-sm')
                          : 'opacity-50 hover:opacity-100'
                      }`}
                    >
                      {type === 'file' && <Paperclip size={14} />}
                      {type === 'link' && <LinkIcon size={14} />}
                      {type === 'text' && <FileText size={14} />}
                      {type}
                    </button>
                  ))}
                </div>

                {/* Submission Input Area */}
                <div className="flex-1 flex flex-col">
                  {submissionType === 'file' && (
                    <label className={`flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                      isDark ? 'border-white/10 hover:border-emerald-500/50 hover:bg-white/5' : 'border-slate-200 hover:border-emerald-400 hover:bg-slate-50'
                    }`}>
                      {submissionContent.startsWith('File: ') ? (
                        <>
                          <FileText size={24} className="mb-2 text-blue-500" />
                          <span className="text-sm font-bold truncate max-w-[80%] px-2">{submissionContent.replace('File: ', '')}</span>
                          <span className="text-xs opacity-50 mt-1">Ready to submit</span>
                        </>
                      ) : (
                        <>
                          <Paperclip size={24} className="mb-2 opacity-50" />
                          <span className="text-sm font-medium">Click to upload file</span>
                          <span className="text-xs opacity-50 mt-1">PDF, DOCX, ZIP up to 50MB</span>
                        </>
                      )}
                      <input type="file" className="hidden" onChange={handleFileUpload} />
                    </label>
                  )}
                  {submissionType === 'link' && (
                    <input 
                      type="url" 
                      placeholder="Paste your URL here..."
                      value={submissionContent}
                      onChange={e => setSubmissionContent(e.target.value)}
                      className={`w-full p-3 rounded-xl border text-sm outline-none transition-colors ${
                        isDark ? 'bg-black/50 border-white/10 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 focus:border-emerald-500'
                      }`}
                    />
                  )}
                  {submissionType === 'text' && (
                    <textarea 
                      placeholder="Type your notes or response here..."
                      value={submissionContent}
                      onChange={e => setSubmissionContent(e.target.value)}
                      className={`w-full h-full p-3 rounded-xl border text-sm outline-none resize-none transition-colors ${
                        isDark ? 'bg-black/50 border-white/10 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 focus:border-emerald-500'
                      }`}
                    />
                  )}
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-col gap-3">
                  <button 
                    onClick={() => {
                      onClose();
                      navigate('/study');
                    }}
                    className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-emerald-500/50 text-emerald-500 font-bold hover:bg-emerald-500/10 transition-colors`}
                  >
                    <ExternalLink size={18} />
                    Open in Study Area
                  </button>
                  <button 
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                        <Clock size={18} />
                      </motion.div>
                    ) : (
                      <>
                        <Send size={18} />
                        Submit Assignment
                      </>
                    )}
                  </button>
                  <button 
                    onClick={() => {
                      onClose();
                      useStudyStore.getState().setGlobalAIOpen(true);
                    }}
                    className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border font-bold transition-all ${
                      isDark ? 'border-white/10 hover:bg-white/5 text-white' : 'border-slate-200 hover:bg-slate-50 text-slate-900'
                    }`}
                  >
                    <MessageSquare size={18} />
                    Ask AI Assistant
                  </button>
                </div>
              </>
            )}

          </div>
        </div>

      </motion.div>
    </div>
  );
}
