import React, { useState } from 'react';
import { Bell, Coins, Zap, User, Smile, Frown, Sparkles, Check, Info, Menu } from 'lucide-react';
import useCommunityStore from '../../store/useCommunityStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useGamificationStore } from '../../store/useGamificationStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function TopNavbar({ onMobileMenuToggle }) {
  const { currentUser, petMood, notifications, markNotificationsRead, setCurrentView, setViewedUserId } = useCommunityStore();
  const { user } = useAuthStore();
  const { coins, xp, level, petName } = useGamificationStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const links = ['Dashboard', 'Study Area', 'Growth Hub', 'Community', 'Progress', 'Store'];

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleToggleNotifications = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications && unreadCount > 0) {
      markNotificationsRead();
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'reward': return <Zap size={14} className="text-yellow-400" />;
      case 'success': return <Check size={14} className="text-[var(--color-brand-primary)]" />;
      case 'system': return <Sparkles size={14} className="text-blue-400" />;
      default: return <Info size={14} className="text-white/50" />;
    }
  };

  const topNavRoutes = {
    Dashboard: '/dashboard',
    'Study Area': '/study',
    'Growth Hub': '/growth-hub',
    Community: '/community',
    Progress: '/progress',
    Store: '/store',
  };

  const getActiveLink = () => {
    if (location.pathname.startsWith('/store')) return 'Store';
    if (location.pathname.startsWith('/progress')) return 'Progress';
    if (location.pathname.startsWith('/growth-hub')) return 'Growth Hub';
    if (location.pathname.startsWith('/dashboard')) return 'Dashboard';
    if (location.pathname.startsWith('/community')) return 'Community';
    if (location.pathname.startsWith('/study')) return 'Study Area';
    return null;
  };

  const activeLink = getActiveLink();

  return (
    <nav className="mx-4 xl:mx-auto max-w-7xl bg-[#0e1115]/80 backdrop-blur-2xl border border-white/10 rounded-full px-3 sm:px-6 py-2 flex items-center justify-between shadow-2xl relative">
      <div className="flex items-center gap-2 lg:gap-6 min-w-0">
        {onMobileMenuToggle && (
          <button onClick={onMobileMenuToggle} className="md:hidden text-white hover:text-[var(--color-brand-primary)]">
            <Menu size={24} />
          </button>
        )}
        <Link to="/" className="flex items-center gap-2.5 font-heading font-bold text-xl sm:text-2xl tracking-tight truncate pl-1 group">
          <div className="relative flex items-center justify-center">
            {/* Subtle glow behind the logo */}
            <div className="absolute inset-0 bg-[var(--color-brand-primary)]/20 blur-xl rounded-full group-hover:bg-[var(--color-brand-primary)]/40 transition-all duration-500"></div>
            {/* The Logo Image with mix-blend-mode to remove black background */}
            <img 
              src="/logo.png" 
              alt="Growgress Logo" 
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain relative z-10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 drop-shadow-md" 
            />
          </div>
          <span className="bg-gradient-to-r from-[var(--color-brand-primary)] to-emerald-300 bg-clip-text text-transparent drop-shadow-sm group-hover:drop-shadow-[0_0_8px_rgba(34,197,94,0.5)] transition-all duration-500">
            Growgress
          </span>
        </Link>
        
        <div className="hidden md:flex items-center gap-0.5 lg:gap-1">
          {links.map((link) => {
            const isActive = link === activeLink;
            return (
              <Link
                key={link} 
                to={topNavRoutes[link] || '/community'}
                className={`relative px-2 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-[14px] font-bold transition-colors group ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {/* Active Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeGlobalNav"
                    className="absolute inset-0 bg-white/10 rounded-full border border-white/5 shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                    initial={false}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  />
                )}
                
                {/* Inactive Hover */}
                {!isActive && (
                  <div className="absolute inset-0 bg-white/5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
                
                <span className="relative z-10">{link}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-4 pr-1">
        <div className="hidden sm:flex gap-1.5 lg:gap-2.5">
          <div className="relative group flex items-center gap-1 sm:gap-1.5 bg-[var(--color-brand-accent)]/10 text-[var(--color-brand-accent)] px-2 xl:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold border border-[var(--color-brand-accent)]/20 cursor-help hover:bg-[var(--color-brand-accent)]/20 hover:shadow-[0_0_15px_rgba(245,158,11,0.2)] transition-all">
            <Coins size={14} className="sm:w-4 sm:h-4" />
            <span>{coins}</span>
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap pointer-events-none">
               Available Coins
            </div>
          </div>
          <div className="relative group flex items-center gap-1 sm:gap-1.5 bg-[var(--color-brand-primary)]/10 text-[var(--color-brand-primary)] px-2 xl:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold border border-[var(--color-brand-primary)]/20 cursor-help hover:bg-[var(--color-brand-primary)]/20 hover:shadow-[0_0_15px_rgba(34,197,94,0.2)] transition-all">
            <Zap size={14} className="sm:w-4 sm:h-4" />
            <span>{xp} XP</span>
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap pointer-events-none z-50">
               Experience Points
            </div>
          </div>
        </div>

        <div className="relative">
          <button 
            onClick={handleToggleNotifications}
            className="p-2 text-white/70 hover:bg-white/10 hover:text-white rounded-full transition-colors relative cursor-pointer"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border border-[#0e1115] shadow-[0_0_8px_rgba(239,68,68,0.6)]"></span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-1rem))] sm:w-80 glass-effect bg-white/5 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-[60]"
              >
                <div className="bg-white/5 border-b border-white/10 px-4 py-3 flex justify-between items-center">
                  <h3 className="font-bold text-white text-sm">Notifications</h3>
                  {unreadCount > 0 && <span className="text-xs text-[var(--color-brand-primary)] font-semibold">{unreadCount} New</span>}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-white/50 text-xs">No notifications yet.</div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className={`p-4 border-b border-white/5 flex items-start gap-3 ${!n.read ? 'bg-white/5' : ''}`}>
                         <div className="mt-0.5 p-1.5 bg-white/5 rounded-lg border border-white/10 shrink-0">
                           {getNotificationIcon(n.type)}
                         </div>
                         <div className="flex flex-col gap-1">
                           <p className="text-sm text-white/90">{n.text}</p>
                           <p className="text-[10px] text-white/40">{new Date(n.id).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                         </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button 
          onClick={() => { setViewedUserId(null); setCurrentView('Profile'); navigate('/community'); }}
          className="hidden md:flex items-center gap-2 pl-4 border-l border-white/10 cursor-pointer hover:bg-white/5 rounded-xl px-2 py-1 transition-colors group text-left"
        >
          <div className="flex flex-col items-end">
            <span className="text-sm font-bold text-white group-hover:text-[var(--color-brand-primary)] transition-colors">{user?.name || 'Explorer'}</span>
            <div className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
              <span>Level {level}</span>
              {petMood === 'happy' || petMood === 'active' ? (
                <Smile size={12} className="text-[var(--color-brand-primary)] drop-shadow-[0_0_5px_currentColor]" />
              ) : (
                <Frown size={12} className="text-white/50" />
              )}
              <span>{petName || 'Sparky'}</span>
            </div>
          </div>
          <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-transparent group-hover:border-[var(--color-brand-primary)] transition-colors relative shrink-0">
            {user?.profileImage ? (
              <img src={user.profileImage} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-white/10 flex items-center justify-center text-white/80 group-hover:bg-[var(--color-brand-primary)]/20 group-hover:text-[var(--color-brand-primary)] transition-colors">
                <User size={20} />
              </div>
            )}
          </div>
        </button>
      </div>
    </nav>
  );
}
