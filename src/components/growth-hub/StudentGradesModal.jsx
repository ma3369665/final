import React from 'react';
import { motion } from 'framer-motion';
import { X, Award, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';
import { useStudyStore } from '../../store/useStudyStore';

export default function StudentGradesModal({ student, space, onClose }) {
  const { environment } = useStudyStore();
  const { assignments } = useGrowthHubStore();
  const isDark = environment.isDarkMode;

  const spaceAssignments = assignments.filter(a => a.spaceId === space.id);

  const studentPerformance = spaceAssignments.map(assignment => {
    const sub = assignment.submissions?.find(s => s.memberId === student.id);
    return {
      assignment,
      status: sub ? sub.status : 'pending',
      feedback: sub ? sub.feedback : '',
      answer: sub ? sub.answer : ''
    };
  });

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return <CheckCircle size={16} className="text-emerald-500" />;
      case 'submitted': return <Clock size={16} className="text-blue-500" />;
      case 'overdue': return <AlertCircle size={16} className="text-red-500" />;
      default: return <Clock size={16} className="text-slate-400" />;
    }
  };

  const completedCount = studentPerformance.filter(p => p.status === 'completed').length;
  const totalXP = studentPerformance
    .filter(p => p.status === 'completed')
    .reduce((acc, curr) => acc + curr.assignment.xp, 0);
  const completionRate = spaceAssignments.length > 0 
    ? Math.round((completedCount / spaceAssignments.length) * 100) 
    : 0;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={`w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden rounded-2xl shadow-2xl border ${
          isDark ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div className={`p-6 border-b flex flex-col gap-4 relative shrink-0 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center font-bold text-xl shrink-0">
                {student.name[0]}
              </div>
              <div>
                <h2 className="text-2xl font-black">{student.name}'s Gradebook</h2>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Space: {space.name}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-black/10 hover:bg-black/20 transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-2">
             <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
               <p className="text-xs uppercase tracking-wider font-bold opacity-50 mb-1">Total XP Earned</p>
               <p className="text-2xl font-black text-emerald-500 flex items-center gap-2">
                 <Award size={20} /> {totalXP}
               </p>
             </div>
             <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
               <p className="text-xs uppercase tracking-wider font-bold opacity-50 mb-1">Completion Rate</p>
               <div className="flex items-center gap-3">
                 <p className="text-2xl font-black">{completionRate}%</p>
                 <div className={`flex-1 h-2 rounded-full overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                   <div 
                     className={`h-full rounded-full ${completionRate > 80 ? 'bg-emerald-500' : completionRate > 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                     style={{ width: `${completionRate}%` }}
                   />
                 </div>
               </div>
             </div>
             <div className={`p-4 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
               <p className="text-xs uppercase tracking-wider font-bold opacity-50 mb-1">Assignments</p>
               <p className="text-2xl font-black">{completedCount} <span className="text-sm opacity-50 font-medium">/ {spaceAssignments.length} done</span></p>
             </div>
          </div>
        </div>

        {/* Grades Table Area */}
        <div className={`flex-1 overflow-y-auto p-6 ${isDark ? 'bg-black/20' : 'bg-slate-50/50'}`}>
          <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-white/10 bg-slate-900/50' : 'border-slate-200 bg-white'}`}>
            <table className="w-full text-left">
              <thead className={`border-b ${isDark ? 'border-white/10 bg-black/20' : 'border-slate-200 bg-slate-50'}`}>
                <tr>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider uppercase opacity-70">Assignment</th>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider uppercase opacity-70">Status</th>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider uppercase opacity-70">Reward</th>
                  <th className="px-6 py-4 text-xs font-bold tracking-wider uppercase opacity-70">Feedback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-inherit">
                {studentPerformance.length > 0 ? studentPerformance.map((item, idx) => (
                  <tr key={idx} className={`transition-colors ${isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'}`}>
                    <td className="px-6 py-4">
                      <p className="font-bold text-sm">{item.assignment.title}</p>
                      <p className="text-xs opacity-50 mt-1">Due: {new Date(item.assignment.deadline).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(item.status)}
                        <span className="text-xs font-bold uppercase tracking-wider opacity-80">{item.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-bold text-sm ${item.status === 'completed' ? 'text-emerald-500' : 'opacity-50'}`}>
                        {item.status === 'completed' ? '+' : ''}{item.assignment.xp} XP
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm italic opacity-80 max-w-xs truncate" title={item.feedback || 'No feedback yet'}>
                        {item.feedback || '-'}
                      </p>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" className="px-6 py-8 text-center opacity-50">No assignments assigned yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
