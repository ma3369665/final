import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import LandingPage from './pages/LandingPage';
import CommunityPage from './pages/CommunityPage';
import StudyingAreaPage from './pages/StudyingAreaPage';
import DashboardPage from './pages/DashboardPage';
import StorePage from './pages/StorePage';
import ProfilePage from './pages/ProfilePage';
import SigninPage from './pages/SigninPage';
import SignupPage from './pages/SignupPage';
import GrowthHubPage from './pages/GrowthHubPage';
import ProgressPage from './pages/ProgressPage';
import { useStudyStore } from './store/useStudyStore';
import useCommunityStore from './store/useCommunityStore';
import { useGamificationStore } from './store/useGamificationStore';
import { useAuthStore } from './store/useAuthStore';
import { useGrowthHubStore } from './store/useGrowthHubStore';
import { connectSocket, disconnectSocket } from './api/socket';
import TopNavbar from './components/community/TopNavbar';
import CommandPalette from './components/shared/CommandPalette';
import UniversalAIAssistant from './components/shared/UniversalAIAssistant';
import FoxPet from './components/shared/FoxPet';
import FoxyOnboarding from './components/shared/FoxyOnboarding';
import PetTransparencyFilter from './components/shared/PetTransparencyFilter';

import AiChatButton from './components/shared/AiChatButton';

// Ticks stat decay + syncs derived mood on every app load & page-visibility change
// Also auto-feeds focus minutes to the pet while a focus session is running
function GlobalPetTick() {
  const { tickStatDecay, syncPetMood, addFocusMinutes } = useGamificationStore();
  const { focusMode } = useStudyStore();
  const focusMinuteRef = React.useRef(null);

  useEffect(() => {
    tickStatDecay();
    syncPetMood();
    const onVisible = () => { tickStatDecay(); syncPetMood(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-award 1 focus minute to pet every 60s while timer is running
  useEffect(() => {
    if (focusMode.isRunning && !focusMode.isBreak) {
      focusMinuteRef.current = setInterval(() => {
        addFocusMinutes(1);
      }, 60000);
    } else {
      if (focusMinuteRef.current) clearInterval(focusMinuteRef.current);
    }
    return () => { if (focusMinuteRef.current) clearInterval(focusMinuteRef.current); };
  }, [focusMode.isRunning, focusMode.isBreak, addFocusMinutes]);

  return null;
}

function GlobalTimer() {
  const { focusMode, tickFocusTimer, completeFocusSession } = useStudyStore();
  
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

  return null;
}

function GlobalDataFetcher() {
  const { isAuthenticated, fetchMe, token } = useAuthStore();
  const { fetchTasks, fetchHabits, fetchNotebooks, fetchFlashcards, fetchAssets, fetchCalendarEvents, fetchSkills, fetchPages } = useStudyStore();
  const { fetchEconomy, fetchPet, fetchGoals, fetchInventory, fetchEquipped } = useGamificationStore();
  const { fetchPosts, fetchRooms, fetchChallenges, fetchLeaderboard, fetchFriends, fetchDMs, fetchChannels, fetchNotifications, fetchUsersDirectory, initSocketListeners } = useCommunityStore();
  const { fetchSpaces } = useGrowthHubStore();

  useEffect(() => {
    if (isAuthenticated) {
      fetchMe();
      fetchTasks();
      fetchHabits();
      fetchNotebooks();
      fetchFlashcards();
      fetchAssets();
      fetchCalendarEvents();
      fetchSkills();
      fetchPages();
      
      fetchEconomy();
      fetchPet();
      fetchGoals();
      fetchInventory();
      fetchEquipped();
      fetchPosts();
      fetchRooms();
      fetchSpaces();
      fetchChallenges();
      fetchLeaderboard();
      fetchFriends();
      fetchDMs();
      fetchChannels();
      fetchNotifications();
      fetchUsersDirectory();
      
      // Connect to WebSocket server with token
      connectSocket(token);
      initSocketListeners();
    } else {
      disconnectSocket();
    }
  }, [
    isAuthenticated, token, fetchMe, fetchTasks, fetchHabits, fetchNotebooks, fetchFlashcards, fetchAssets, fetchCalendarEvents, fetchSkills, fetchPages,
    fetchEconomy, fetchPet, fetchGoals, fetchInventory, fetchEquipped,
    fetchPosts, fetchRooms, fetchSpaces, fetchChallenges, fetchLeaderboard, fetchFriends, fetchDMs, fetchChannels, initSocketListeners
  ]);

  useEffect(() => {
    const handleAuthExpired = () => {
      const { logout } = useAuthStore.getState();
      if (logout) logout();
      window.location.href = '/signin';
    };
    window.addEventListener('auth-expired', handleAuthExpired);
    return () => window.removeEventListener('auth-expired', handleAuthExpired);
  }, []);

  return null;
}

function GlobalLayout() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Routes that shouldn't have the global topbar
  const noTopbarRoutes = ['/', '/signin', '/signup'];
  const showTopbar = !noTopbarRoutes.includes(location.pathname);

  // Focus Mode Theater State
  const { focusMode, setCommandPaletteOpen } = useStudyStore();
  const { activeRoomId } = useCommunityStore();
  const isTheaterMode = focusMode.isRunning || (activeRoomId && location.pathname === '/community');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setCommandPaletteOpen]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* Immersive Focus Mode Glowing Background */}
      <AnimatePresence>
        {isTheaterMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 0,
              background: 'radial-gradient(circle at 50% 50%, rgba(34,197,94,0.15) 0%, rgba(0,0,0,1) 80%)',
              pointerEvents: 'none'
            }}
          />
        )}
      </AnimatePresence>

      <GlobalPetTick />
      <GlobalTimer />
      <GlobalDataFetcher />
      <CommandPalette />
      <UniversalAIAssistant />
      <FoxyOnboarding />
      <FoxPet />
      <PetTransparencyFilter />
      <AiChatButton />
      
      {/* Global Topbar - Hides in Theater Mode */}
      <AnimatePresence>
        {showTopbar && !isTheaterMode && (
          <motion.div
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            exit={{ y: -100 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            style={{ zIndex: 50, position: 'relative', pointerEvents: 'none' }}
          >
            <div className="pointer-events-auto pt-4">
              <TopNavbar onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageTransition><LandingPage /></PageTransition>} />
            <Route path="/community" element={<PageTransition><CommunityPage isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} /></PageTransition>} />
            <Route path="/study" element={<PageTransition><StudyingAreaPage isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} /></PageTransition>} />
            <Route path="/growth-hub" element={<PageTransition><GrowthHubPage isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} /></PageTransition>} />
            <Route path="/dashboard" element={<PageTransition><DashboardPage isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} /></PageTransition>} />
            <Route path="/store" element={<PageTransition><StorePage isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} /></PageTransition>} />
            <Route path="/profile" element={<PageTransition><ProfilePage isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} /></PageTransition>} />
            <Route path="/signin" element={<PageTransition><SigninPage /></PageTransition>} />
            <Route path="/signup" element={<PageTransition><SignupPage /></PageTransition>} />
            <Route path="/progress" element={<PageTransition><ProgressPage isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} /></PageTransition>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </div>
    </div>
  );
}

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ 
        duration: 0.3, 
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
      style={{ width: '100%', height: '100%', willChange: 'opacity, transform' }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <GlobalLayout />
    </BrowserRouter>
  );
}
