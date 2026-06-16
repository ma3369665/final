import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Check, XCircle, FileText, Link as LinkIcon, Sparkles, MessageSquare, Clock, AlertCircle } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';
import { useGamificationStore } from '../../store/useGamificationStore';
import useCommunityStore from '../../store/useCommunityStore';

export default function AssignmentManagerModal({ assignment, onClose }) {
  const { environment } = useStudyStore();
  const { updateSubmissionStatus, members, giveMemberXp } = useGrowthHubStore();
  const { addXp } = useGamificationStore();
  const isDark = environment.isDarkMode;

  const [selectedSub, setSelectedSub] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!assignment) return null;

  // Enhance submissions with member details
  const roster = (assignment.submissions || []).map(sub => {
    const member = members.find(m => m.id === sub.memberId);
    return { ...sub, member };
  });

  const handleAction = (status) => {
    if (!selectedSub) return;
    setIsSubmitting(true);
    setTimeout(() => {
      updateSubmissionStatus(assignment.id, selectedSub.memberId, status, feedback);
      if (status === 'completed') {
        const xpToGive = assignment.xp || 0;
        giveMemberXp(selectedSub.memberId, xpToGive);
        
        // Gamification Demo Simulation: Only grant global XP/Notifications if the current user is the student
        const { currentUser } = useGrowthHubStore.getState();
        
        if (currentUser.id === selectedSub.memberId) {
          addXp(xpToGive);
          useCommunityStore.getState().addNotification(`Your assignment was accepted! +${xpToGive} XP 🌟`, 'reward');
        } else {
          useCommunityStore.getState().addNotification(`Granted ${xpToGive} XP to student!`, 'success');
        }
      }
      setIsSubmitting(false);
      
      // Update selected sub locally so UI updates instantly without closing modal
      setSelectedSub(prev => ({ ...prev, status, feedback }));
    }, 800);
  };

  const getStatusBadge = (status) => {
    if (status === 'completed') return <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-500">Completed</span>;
    if (status === 'submitted') return <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-500/20 text-blue-500">Needs Review</span>;
    if (status === 'overdue') return <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-500/20 text-red-500">Overdue</span>;
    return <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-500">Pending</span>;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={`w-full max-w-5xl h-[85vh] flex flex-col md:flex-row overflow-hidden rounded-2xl shadow-2xl border ${
          isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Left Sidebar: Roster */}
        <div className={`w-full md:w-80 flex flex-col border-r ${isDark ? 'border-white/10 bg-slate-900/50' : 'border-slate-200 bg-slate-50/50'}`}>
          <div className="p-5 border-b border-inherit">
            <h2 className="font-black text-lg truncate mb-1">{assignment.title}</h2>
            <p className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Deadline: {new Date(assignment.deadline).toLocaleDateString()}
            </p>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            <h3 className="text-[10px] font-bold uppercase tracking-wider opacity-50 px-2 py-1">Student Roster</h3>
            {roster.length === 0 ? (
               <div className="p-4 text-center text-sm opacity-50">No students assigned.</div>
            ) : roster.map(sub => (
              <div 
                key={sub.memberId}
                onClick={() => { setSelectedSub(sub); setFeedback(sub.feedback || ''); }}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedSub?.memberId === sub.memberId 
                    ? (isDark ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200')
                    : (isDark ? 'bg-black/20 border-white/5 hover:border-white/20' : 'bg-white border-slate-200 hover:border-slate-300')
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm truncate">{sub.member?.name || 'Unknown Student'}</span>
                  {getStatusBadge(sub.status)}
                </div>
                {sub.status === 'submitted' && <span className="text-[11px] font-medium text-emerald-500 flex items-center gap-1"><Check size={12}/> Ready for review</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel: Grading/View */}
        <div className="flex-1 flex flex-col bg-inherit relative">
           <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-lg bg-black/10 hover:bg-black/20 transition-colors z-10">
             <X size={20} />
           </button>

           {selectedSub ? (
             <div className="flex-1 flex flex-col h-full">
               <div className="p-8 border-b border-inherit pr-16">
                 <h2 className="text-2xl font-black mb-1">{selectedSub.member?.name}'s Submission</h2>
                 <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                   Status: <strong className="capitalize">{selectedSub.status}</strong>
                 </p>
               </div>

               <div className="flex-1 overflow-y-auto p-8 flex flex-col lg:flex-row gap-8">
                 {/* Student Answer */}
                 <div className="flex-1 flex flex-col">
                   <h3 className="font-bold mb-4 flex items-center gap-2"><FileText size={16}/> Student Answer</h3>
                   {selectedSub.status === 'pending' || selectedSub.status === 'overdue' ? (
                     <div className={`flex-1 rounded-xl border border-dashed flex flex-col items-center justify-center p-8 text-center opacity-50 ${isDark ? 'border-white/20' : 'border-slate-300'}`}>
                       <Clock size={40} className="mb-4" />
                       <p className="font-bold text-lg">Waiting for student...</p>
                       <p className="text-sm">They have not submitted anything yet.</p>
                     </div>
                   ) : (
                     <div className={`p-6 rounded-xl border flex flex-col gap-4 ${isDark ? 'bg-black/20 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                        {selectedSub.answer ? (
                          <a href={selectedSub.answer} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-4 rounded-lg bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition-colors font-bold border border-blue-500/20">
                            <LinkIcon size={20} />
                            <span className="truncate">{selectedSub.answer}</span>
                          </a>
                        ) : (
                          <p className="opacity-70 italic text-sm">No attached file or link.</p>
                        )}
                     </div>
                   )}
                 </div>

                 {/* Grading Column */}
                 <div className={`w-full lg:w-80 flex flex-col ${selectedSub.status === 'pending' || selectedSub.status === 'overdue' ? 'opacity-50 pointer-events-none' : ''}`}>
                   <div className="mb-6">
                     <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>XP Reward</label>
                     <div className={`flex items-center justify-between p-3 rounded-xl border ${isDark ? 'border-white/10 bg-black/50' : 'border-slate-200 bg-slate-50'}`}>
                       <span className="font-bold text-emerald-500">+{assignment.xp} XP</span>
                       <Sparkles size={16} className="text-emerald-500" />
                     </div>
                   </div>

                   <div className="flex-1 flex flex-col mb-6 min-h-[150px]">
                     <label className={`text-xs font-bold uppercase tracking-wider mb-2 block ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Feedback Notes</label>
                     <textarea 
                       placeholder="Leave feedback..."
                       value={feedback}
                       onChange={e => setFeedback(e.target.value)}
                       className={`flex-1 w-full p-4 rounded-xl border text-sm outline-none resize-none transition-colors ${
                         isDark ? 'bg-black/50 border-white/10 focus:border-emerald-500' : 'bg-slate-50 border-slate-200 focus:border-emerald-500'
                       }`}
                     />
                   </div>

                   <div className="flex flex-col gap-3">
                     <button 
                       onClick={() => handleAction('completed')}
                       disabled={isSubmitting || selectedSub.status === 'completed'}
                       className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all disabled:opacity-50"
                     >
                       <Check size={18} />
                       {selectedSub.status === 'completed' ? 'Already Approved' : 'Approve & Give XP'}
                     </button>
                     <button 
                       onClick={() => handleAction('pending')}
                       disabled={isSubmitting || selectedSub.status === 'completed'}
                       className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold transition-all disabled:opacity-50"
                     >
                       <XCircle size={18} />
                       Reject & Request Edits
                     </button>
                   </div>
                 </div>
               </div>
             </div>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center p-8 opacity-50 text-center">
                <AlertCircle size={48} className="mb-4" />
                <h3 className="text-xl font-bold">No Student Selected</h3>
                <p>Select a student from the roster to review their submission.</p>
             </div>
           )}
        </div>

      </motion.div>
    </div>
  );
}
