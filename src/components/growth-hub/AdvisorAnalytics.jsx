import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, TrendingUp, AlertCircle, CheckCircle2, X, Download } from 'lucide-react';
import { useStudyStore } from '../../store/useStudyStore';
import { useGrowthHubStore } from '../../store/useGrowthHubStore';
import useCommunityStore from '../../store/useCommunityStore';

const ReportPreviewModal = ({ 
  isDark, 
  stats, 
  managedMembers, 
  memberAnalytics, 
  spaces, 
  advisorSpaces,
  assignments,
  onClose,
  activeStudents,
  avgCompletion,
  pendingReviews,
  atRiskStudents
}) => {
  const handleExport = () => {
    const csvRows = [];
    const dateStr = new Date().toLocaleString();

    // 1. Header Section
    csvRows.push(['GROWGRESS PRODUCTIVITY OS - ADVISOR REPORT']);
    csvRows.push(['Generated On:', `"${dateStr}"`]);
    csvRows.push([]);
    
    // 2. Executive Summary
    csvRows.push(['--- EXECUTIVE SUMMARY ---']);
    csvRows.push(['Metric', 'Value']);
    csvRows.push(['Total Active Students', activeStudents]);
    csvRows.push(['Managed Spaces', advisorSpaces.length]);
    csvRows.push(['Average Completion Rate', `${avgCompletion}%`]);
    csvRows.push(['Total Pending Reviews', pendingReviews]);
    csvRows.push(['At-Risk Students (<50% Completion)', atRiskStudents]);
    csvRows.push([]);

    // 3. Space Breakdown
    csvRows.push(['--- SPACE BREAKDOWN ---']);
    csvRows.push(['Space Name', 'Members', 'Total Assignments in Space']);
    advisorSpaces.forEach(space => {
      const spaceMembers = managedMembers.filter(m => m.spaceId === space.id).length;
      const spaceAssignments = assignments.filter(a => a.spaceId === space.id).length;
      csvRows.push([`"${space.name}"`, spaceMembers, spaceAssignments]);
    });
    csvRows.push([]);

    // 4. Detailed Student Analytics
    csvRows.push(['--- DETAILED STUDENT PERFORMANCE ---']);
    csvRows.push(['Student ID', 'Student Name', 'Space', 'Total XP', 'Assignments Assigned', 'Completed', 'Pending/Overdue', 'Completion Rate']);
    
    managedMembers.forEach((m, index) => {
      const spaceName = spaces.find(s => s.id === m.spaceId)?.name || 'Unknown';
      const rate = Math.round(memberAnalytics[index] || 0);
      
      const memberAssignments = assignments.filter(a => a.spaceId === m.spaceId && a.submissions?.some(s => s.memberId === m.id));
      const totalAssigned = memberAssignments.length;
      const completed = memberAssignments.filter(a => a.submissions.find(s => s.memberId === m.id)?.status === 'completed').length;
      const pending = totalAssigned - completed;

      csvRows.push([
        `"${m.id}"`, 
        `"${m.name}"`, 
        `"${spaceName}"`, 
        m.xp || 0, 
        totalAssigned, 
        completed, 
        pending, 
        `${rate}%`
      ]);
    });

    const csvContent = csvRows.map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `advisor_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    useCommunityStore.getState().addNotification('Report exported successfully!', 'success');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-4xl flex flex-col rounded-2xl overflow-hidden shadow-2xl border ${
          isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'
        }`}
        style={{ maxHeight: 'calc(100vh - 4rem)' }}
      >
        <div className={`shrink-0 flex items-center justify-between p-6 border-b ${
          isDark ? 'border-white/10 bg-slate-900/50' : 'border-slate-200 bg-slate-50'
        }`}>
          <div>
            <h2 className="text-xl font-bold">Advisor Report Preview</h2>
            <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Review your workspace performance metrics before exporting.</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20"
            >
              <Download size={18} /> Download CSV
            </button>
            <button 
              onClick={onClose}
              className={`p-2.5 rounded-xl transition-colors ${
                isDark ? 'bg-white/5 hover:bg-white/10 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 opacity-70">Overview Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className={`p-5 rounded-2xl border ${isDark ? 'bg-black/20 border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mb-4 ${stat.bg} ${stat.color}`}>
                      <Icon size={20} />
                    </div>
                    <p className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                      {stat.label}
                    </p>
                    <p className="text-2xl font-black mt-1">{stat.value}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 opacity-70">Student Performance</h3>
            <div className={`rounded-2xl border overflow-hidden ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
              <table className="w-full text-sm text-left">
                <thead className={`text-[11px] uppercase tracking-wider font-bold ${isDark ? 'bg-white/5 text-slate-400' : 'bg-slate-50 text-slate-500'}`}>
                  <tr>
                    <th className="px-6 py-4">Student Name</th>
                    <th className="px-6 py-4">Space</th>
                    <th className="px-6 py-4">Current XP</th>
                    <th className="px-6 py-4 text-right">Completion Rate</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                  {managedMembers.map((m, index) => {
                    const spaceName = spaces.find(s => s.id === m.spaceId)?.name || 'Unknown';
                    const rate = Math.round(memberAnalytics[index] || 0);
                    return (
                      <tr key={m.id} className={`${isDark ? 'hover:bg-white/5' : 'hover:bg-slate-50'} transition-colors`}>
                        <td className="px-6 py-4 font-medium flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${isDark ? 'bg-white/10' : 'bg-slate-200'}`}>
                            {m.name.charAt(0)}
                          </div>
                          {m.name}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                            {spaceName}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-medium">{m.xp || 0} XP</td>
                        <td className="px-6 py-4 text-right">
                          <span className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-block min-w-[60px] text-center ${
                            rate >= 80 ? 'bg-emerald-500/20 text-emerald-500' : 
                            rate >= 50 ? 'bg-amber-500/20 text-amber-500' : 
                            'bg-red-500/20 text-red-500'
                          }`}>
                            {rate}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {managedMembers.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center opacity-50">No active students found in your managed spaces.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </motion.div>
    </div>
  );
};

export default function AdvisorAnalytics() {
  const [showReportPreview, setShowReportPreview] = useState(false);
  const { environment } = useStudyStore();
  const { members, assignments, spaces } = useGrowthHubStore();
  const isDark = environment.isDarkMode;

  const advisorSpaces = spaces.filter(s => s.role === 'advisor');
  const advisorSpaceIds = advisorSpaces.map(s => s.id);
  
  const managedMembers = members.filter(m => advisorSpaceIds.includes(m.spaceId));
  const activeStudents = managedMembers.length;
  
  // Dynamically calculate completion rates for each managed member
  const memberAnalytics = managedMembers.map(member => {
    const memberAssignments = assignments.filter(a => a.spaceId === member.spaceId && a.submissions?.some(s => s.memberId === member.id));
    const completedCount = memberAssignments.filter(a => a.submissions.find(s => s.memberId === member.id)?.status === 'completed').length;
    const rate = memberAssignments.length > 0 ? (completedCount / memberAssignments.length) * 100 : 0;
    return rate;
  });

  const avgCompletion = activeStudents === 0 ? 0 : Math.round(
    memberAnalytics.reduce((acc, rate) => acc + rate, 0) / activeStudents
  );
  
  const atRiskStudents = memberAnalytics.filter(rate => rate < 50 && rate > 0).length; // Only count students who actually have assignments but are failing

  const pendingReviews = assignments.reduce((total, a) => {
    if (advisorSpaceIds.includes(a.spaceId) && a.submissions) {
      return total + a.submissions.filter(sub => sub.status === 'submitted').length;
    }
    if (advisorSpaceIds.includes(a.spaceId) && a.status === 'submitted') return total + 1;
    return total;
  }, 0);

  const stats = [
    { label: 'Active Students', value: activeStudents.toString(), icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/20' },
    { label: 'Avg Completion', value: `${avgCompletion}%`, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-500/20' },
    { label: 'Pending Reviews', value: pendingReviews.toString(), icon: CheckCircle2, color: 'text-amber-500', bg: 'bg-amber-500/20' },
    { label: 'At-Risk Students', value: atRiskStudents.toString(), icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/20' },
  ];

  return (
    <div className={`w-full rounded-2xl border p-6 ${
      isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200 shadow-sm'
    }`}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold">Workspace Overview</h2>
        <button 
          onClick={() => setShowReportPreview(true)}
          className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-colors ${
            isDark ? 'bg-white/10 hover:bg-white/20' : 'bg-slate-100 hover:bg-slate-200'
          }`}
        >
          Export Report
        </button>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className={`p-4 rounded-xl border flex items-center gap-4 ${
                isDark ? 'bg-black/20 border-white/5' : 'bg-slate-50 border-slate-100'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${stat.bg} ${stat.color}`}>
                <Icon size={24} />
              </div>
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                  {stat.label}
                </p>
                <p className="text-2xl font-black mt-0.5">{stat.value}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
      <AnimatePresence>
        {showReportPreview && (
          <ReportPreviewModal 
            isDark={isDark}
            stats={stats}
            managedMembers={managedMembers}
            memberAnalytics={memberAnalytics}
            spaces={spaces}
            advisorSpaces={advisorSpaces}
            assignments={assignments}
            onClose={() => setShowReportPreview(false)}
            activeStudents={activeStudents}
            avgCompletion={avgCompletion}
            pendingReviews={pendingReviews}
            atRiskStudents={atRiskStudents}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
