import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, GraduationCap, LayoutDashboard, FileSpreadsheet, CheckSquare, Zap, Check, Info, AlertTriangle } from 'lucide-react';
import { useGrowthHubStore } from '../store/useGrowthHubStore';
import useCommunityStore from '../store/useCommunityStore';
import { useStudyStore } from '../store/useStudyStore';
import GrowthHubTable from '../components/growth-hub/GrowthHubTable';
import AssignmentDetailsModal from '../components/growth-hub/AssignmentDetailsModal';
import AssignmentManagerModal from '../components/growth-hub/AssignmentManagerModal';
import CreateAssignmentModal from '../components/growth-hub/CreateAssignmentModal';
import CreateSpaceModal from '../components/growth-hub/CreateSpaceModal';
import SpaceDetailsModal from '../components/growth-hub/SpaceDetailsModal';
import WorkspaceAnalytics from '../components/growth-hub/WorkspaceAnalytics';
import AdvisorAnalytics from '../components/growth-hub/AdvisorAnalytics';
import GrowthHubAIAssistant from '../components/growth-hub/GrowthHubAIAssistant';

function ToastContainer() {
  const { toasts } = useCommunityStore();
  
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => {
          let Icon = Info;
          let color = "text-blue-400";
          let border = "border-blue-500/20";
          let bg = "bg-blue-500/10";
          
          if (t.type === 'reward') { Icon = Zap; color = "text-yellow-400"; border = "border-yellow-500/30"; bg = "bg-yellow-500/20"; }
          if (t.type === 'success') { Icon = Check; color = "text-emerald-500"; border = "border-emerald-500/30"; bg = "bg-emerald-500/20"; }
          if (t.type === 'error') { Icon = AlertTriangle; color = "text-red-400"; border = "border-red-500/30"; bg = "bg-red-500/20"; }

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${border} shadow-2xl backdrop-blur-md pointer-events-auto min-w-[200px] bg-slate-900/90`}
            >
              <div className={`p-1.5 rounded-lg ${bg} ${color}`}>
                 <Icon size={16} />
              </div>
              <p className="text-sm font-medium text-white/90 pr-2">{t.text}</p>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export default function GrowthHubPage() {
  const { environment } = useStudyStore();
  const { activeMode, setMode, spaces, assignments, members, currentUser } = useGrowthHubStore();
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [isCreateAssignmentOpen, setIsCreateAssignmentOpen] = useState(false);
  const [isCreateSpaceOpen, setIsCreateSpaceOpen] = useState(false);

  const isDark = environment.isDarkMode;

  const assignmentColumns = [
    { key: 'title', label: 'Assignment Title', type: 'string' },
    { key: 'type', label: 'Type', type: 'badge' },
    { key: 'priority', label: 'Priority', type: 'priority' },
    { key: 'deadline', label: 'Deadline', type: 'date' },
    { key: 'xp', label: 'Reward', type: 'xp' },
    { key: 'status', label: 'Status', type: 'status' },
  ];

  const spaceColumns = [
    { key: 'name', label: 'Space Name', type: 'string' },
    { key: 'role', label: 'Your Role', type: 'badge' },
    { key: 'members', label: 'Members', type: 'number' },
    { key: 'xpRewardPool', label: 'XP Pool', type: 'number' },
  ];

  const workspaceAssignments = (assignments || [])
    .filter(a => spaces.find(s => s.id === a.spaceId && s.role !== 'advisor'))
    .map(a => {
      const userSub = a.submissions?.find(sub => sub.memberId === currentUser.id);
      return {
        ...a,
        status: userSub ? userSub.status : 'pending',
        userSubmission: userSub
      };
    });
  const advisorAssignments = (assignments || []).filter(a => spaces.find(s => s.id === a.spaceId && s.role === 'advisor'));

  return (
    <div className={`h-full w-full flex flex-col transition-colors duration-500 overflow-hidden ${
      isDark ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'
    }`}>
      
      {/* Header & Mode Toggle */}
      <header className={`px-8 py-6 border-b z-20 shrink-0 ${
        isDark ? 'bg-slate-900/50 border-white/10' : 'bg-white border-slate-200'
      }`}>
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>
              <Building2 size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Growth Hub</h1>
              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {activeMode === 'workspace' ? 'Manage your assignments & spaces' : 'Manage your students & teams'}
              </p>
            </div>
          </div>

          {/* Mode Toggle Switch */}
          <div className={`flex items-center p-1 rounded-xl border ${
            isDark ? 'bg-black/50 border-white/10' : 'bg-slate-100 border-slate-200'
          }`}>
            <button
              onClick={() => setMode('workspace')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeMode === 'workspace' 
                  ? (isDark ? 'bg-slate-800 text-white shadow' : 'bg-white text-slate-900 shadow-sm')
                  : (isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')
              }`}
            >
              <GraduationCap size={16} />
              Workspace
            </button>
            <button
              onClick={() => setMode('advisor')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeMode === 'advisor' 
                  ? (isDark ? 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]' : 'bg-emerald-50 text-emerald-600 shadow-sm border border-emerald-100')
                  : (isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')
              }`}
            >
              <LayoutDashboard size={16} />
              Growth Hub
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8 overflow-y-auto custom-scrollbar space-y-8">
        
        {activeMode === 'workspace' ? (
          <>
            <WorkspaceAnalytics />
            <GrowthHubTable 
              title="My Assignments" 
              icon={CheckSquare}
              data={workspaceAssignments} 
              columns={assignmentColumns} 
              defaultSort="deadline"
              onRowClick={(row) => setSelectedAssignment(row)}
              supportKanban={true}
            />
            <GrowthHubTable 
              title="Joined Spaces" 
              icon={Building2}
              data={spaces.filter(s => s.role !== 'advisor')} 
              columns={spaceColumns} 
              defaultSort="name"
              onRowClick={(row) => setSelectedSpace(row)}
              supportGrid={true}
            />
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Manager Dashboard</h2>
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsCreateSpaceOpen(true)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-colors ${
                    isDark ? 'bg-white/10 hover:bg-white/20' : 'bg-slate-200 hover:bg-slate-300'
                  }`}
                >
                  <Building2 size={16} />
                  New Space
                </button>
                <button 
                  onClick={() => setIsCreateAssignmentOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-bold text-sm shadow-lg transition-colors"
                >
                  <CheckSquare size={16} />
                  Create Assignment
                </button>
              </div>
            </div>
            
            <AdvisorAnalytics />
            <GrowthHubTable 
              title="Active Assignments" 
              icon={FileSpreadsheet}
              data={advisorAssignments} 
              columns={assignmentColumns} 
              defaultSort="deadline"
              onRowClick={(row) => setSelectedAssignment(row)}
              supportKanban={true}
            />
            <GrowthHubTable 
              title="Managed Spaces" 
              icon={LayoutDashboard}
              data={spaces.filter(s => s.role === 'advisor')} 
              columns={spaceColumns} 
              defaultSort="name"
              onRowClick={(row) => setSelectedSpace(row)}
              supportGrid={true}
            />
          </>
        )}

      </main>

      {/* Modals */}
      <AnimatePresence>
        {selectedAssignment && (
          activeMode === 'workspace' ? (
            <AssignmentDetailsModal 
              assignment={selectedAssignment} 
              onClose={() => setSelectedAssignment(null)} 
            />
          ) : (
            <AssignmentManagerModal 
              assignment={selectedAssignment} 
              onClose={() => setSelectedAssignment(null)} 
            />
          )
        )}

        {selectedSpace && (
          <SpaceDetailsModal space={selectedSpace} onClose={() => setSelectedSpace(null)} />
        )}
        
        {isCreateAssignmentOpen && (
          <CreateAssignmentModal onClose={() => setIsCreateAssignmentOpen(false)} />
        )}

        {isCreateSpaceOpen && (
          <CreateSpaceModal onClose={() => setIsCreateSpaceOpen(false)} />
        )}
      </AnimatePresence>

      <GrowthHubAIAssistant />
      <ToastContainer />

    </div>
  );
}
