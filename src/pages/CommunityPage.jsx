import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useCommunityStore from '../store/useCommunityStore';
import CommunitySidebar from '../components/community/CommunitySidebar';

// We will build these next
import CommunityFeed from '../components/community/CommunityFeed';
import CommunityCoWorking from '../components/community/CommunityCoWorking';
import CommunityNetwork from '../components/community/CommunityNetwork';
import CommunityArcade from '../components/community/CommunityArcade';
import FocusMode from '../components/community/FocusMode'; // Keep old FocusMode for now
import DMPanel from '../components/community/DMPanel';
import ProfilePage from './ProfilePage';

export default function CommunityPage() {
  const { currentView, activeRoomId } = useCommunityStore();
  const inFocusRoom = !!activeRoomId;
  
  React.useEffect(() => {
    if (inFocusRoom) {
      window.scrollTo(0, 0);
    }
  }, [inFocusRoom]);

  if (inFocusRoom) {
    return (
      <div className="fixed inset-0 z-[100] bg-[#050505]">
         <FocusMode />
      </div>
    );
  }

  return (
    <div className={`h-full flex-1 flex flex-col bg-[#050505] text-white relative overflow-hidden ${!inFocusRoom ? 'p-2 md:p-4' : ''}`}>
      {/* Dynamic Animated Mesh Background */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3], rotate: [0, 90, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute top-[-10%] right-[-5%] w-[800px] h-[800px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none transform-gpu will-change-transform" 
      />
      <motion.div 
        animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.4, 0.2], rotate: [0, -90, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none transform-gpu will-change-transform" 
      />
      <motion.div 
        animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.3, 0.1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="absolute top-[40%] left-[40%] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none transform-gpu will-change-transform" 
      />

      {/* Main Container */}
      <div className="max-w-[1500px] mx-auto w-full relative z-10 flex flex-1 overflow-hidden gap-4 lg:gap-6">
        
        {/* Sidebar */}
        <CommunitySidebar />

        {/* Dynamic Content Area */}
        <main className="flex-1 min-w-0 bg-[#0a0c10]/80 backdrop-blur-xl border border-white/10 rounded-[32px] overflow-hidden relative shadow-[0_0_40px_rgba(0,0,0,0.5)] ring-1 ring-white/5 transform-gpu will-change-transform">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0"
            >
              {(() => {
                switch (currentView) {
                  case 'The Feed': return <CommunityFeed />;
                  case 'Co-Working': return <CommunityCoWorking />;
                  case 'Network': return <CommunityNetwork />;
                  case 'The Arcade': return <CommunityArcade />;
                  case 'Profile': return <ProfilePage />;
                  default: return <CommunityFeed />;
                }
              })()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <DMPanel />
    </div>
  );
}
