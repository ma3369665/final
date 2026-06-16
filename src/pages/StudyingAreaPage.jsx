import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Study OS Components
import StudyOSWorkspaceDock from '../components/study-area/StudyOSWorkspaceDock';
import StudyOSSidebar from '../components/study-area/StudyOSSidebar';
import StudyOSTopBar from '../components/study-area/StudyOSTopBar';
import StudyOSDashboard from '../components/study-area/StudyOSDashboard';
import StudyOSNotebook from '../components/study-area/StudyOSNotebook';
import StudyOSTools from '../components/study-area/StudyOSTools';
import StudyOSMissionControl from '../components/study-area/StudyOSMissionControl';
import StudyOSCommunity from '../components/study-area/StudyOSCommunity';
import StudyOSDrive from '../components/study-area/StudyOSDrive';
import StudyOSAICopilot from '../components/study-area/StudyOSAICopilot';
import StudyOSCommandPalette from '../components/study-area/StudyOSCommandPalette';
import StudyOSAITutor from '../components/study-area/StudyOSAITutor';
import DMPanel from '../components/community/DMPanel';

import { useStudyStore } from '../store/useStudyStore';
import FocusModeOverlay from '../components/study-area/FocusModeOverlay';

export default function StudyingAreaPage() {
  const { focusMode, tickFocusTimer, completeFocusSession, maximizedView } = useStudyStore();
  const [activeWorkspace, setActiveWorkspace] = useState('university');
  const [activeView, setActiveView] = useState('drive'); // Default to the new Drive hub for demo purposes
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [copilotWidth, setCopilotWidth] = useState(typeof window !== 'undefined' ? (window.innerWidth < 1200 ? 320 : 380) : 380);

  useEffect(() => {
    const handleResize = () => {
      setCopilotWidth(window.innerWidth < 1200 ? 320 : 380);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Global Pomodoro Ticker
  useEffect(() => {
    let interval = null;
    if (focusMode.isRunning && focusMode.timeLeft > 0) {
      interval = setInterval(() => {
        tickFocusTimer();
      }, 1000);
    } else if (focusMode.timeLeft === 0 && focusMode.isRunning) {
      completeFocusSession();
    }
    return () => clearInterval(interval);
  }, [focusMode.isRunning, focusMode.timeLeft, tickFocusTimer, completeFocusSession]);

  // Global Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="h-full w-full overflow-hidden flex bg-[#050505] text-slate-200 font-sans selection:bg-indigo-500/30 relative">
      
      {/* 1. Multi-Workspace Dock (Far Left) */}
      {!maximizedView && <StudyOSWorkspaceDock activeWorkspace={activeWorkspace} setActiveWorkspace={setActiveWorkspace} />}

      {/* 2. Universal Sidebar */}
      {!maximizedView && <StudyOSSidebar activeWorkspace={activeWorkspace} activeView={activeView} setActiveView={setActiveView} />}

      {/* Main Column */}
      <div className={`flex-1 flex flex-col overflow-hidden relative z-10 bg-[#0a0c10] ${maximizedView ? '' : 'rounded-tl-[2.5rem] border-t border-l border-white/10'} shadow-2xl shadow-black/50`}>
        
        {/* Soft Ambient Background for the Main Canvas */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden rounded-tl-[2.5rem]">
          <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-indigo-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-fuchsia-500/10 rounded-full blur-[100px]" />
        </div>

        {/* 3. Global Top Bar */}
        <StudyOSTopBar isCopilotOpen={isCopilotOpen} setIsCopilotOpen={setIsCopilotOpen} setIsCommandPaletteOpen={setIsCommandPaletteOpen} activeView={activeView} />

        {/* Dynamic Main Canvas Area & Copilot Split */}
        <div className="flex-1 flex overflow-hidden relative z-10 p-6 pt-0 gap-6">
          
          {/* 4. Main Canvas Router */}
          <div className="flex-1 min-w-0 h-full overflow-y-auto overflow-x-hidden bg-white/[0.02] border border-white/10 rounded-[2rem] shadow-xl backdrop-blur-3xl ring-1 ring-white/5 relative scrollbar-hide">
            <AnimatePresence mode="wait">
              {activeView === 'dashboard' && <StudyOSDashboard key="dashboard" setActiveView={setActiveView} />}
              {activeView === 'mission' && <StudyOSMissionControl key="mission" />}
              {activeView === 'community' && <StudyOSCommunity key="community" />}
              {activeView === 'drive' && <StudyOSDrive key="drive" />}
              {(activeView.startsWith('notes_') || activeView.startsWith('notebook_')) && <StudyOSNotebook key={activeView} activeView={activeView} />}
              {activeView === 'tools_tutor' && <StudyOSAITutor key="tutor" />}
              {activeView.startsWith('tools_') && activeView !== 'tools_tutor' && <StudyOSTools key="tools" activeView={activeView} />}
              {/* Other views would route here */}
            </AnimatePresence>
          </div>

          {/* 5. Contextual AI Copilot */}
          <AnimatePresence>
            {isCopilotOpen && (
              <motion.div 
                initial={{ width: 0, opacity: 0, marginLeft: -24 }}
                animate={{ width: copilotWidth, opacity: 1, marginLeft: 0 }}
                exit={{ width: 0, opacity: 0, marginLeft: -24 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="flex-shrink-0 h-full overflow-hidden"
              >
                <StudyOSAICopilot activeView={activeView} onClose={() => setIsCopilotOpen(false)} />
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* Global DMs */}
      <DMPanel />

      {/* Global Command Palette */}
      <StudyOSCommandPalette 
        isOpen={isCommandPaletteOpen} 
        onClose={() => setIsCommandPaletteOpen(false)} 
        setActiveView={setActiveView} 
      />

      {/* Global Immersive Focus Mode Overlay */}
      <AnimatePresence>
        {focusMode.active && (
          <motion.div
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100]"
          >
            <FocusModeOverlay />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
