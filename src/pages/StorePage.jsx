import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGamificationStore } from '../store/useGamificationStore';
import { 
  ShoppingBag, Zap, Music, Image as ImageIcon, Sparkles, Box, 
  Shield, Crown, Search, Check, Coins, AlertCircle, X, 
  ArrowLeft, ArrowRight, SlidersHorizontal, ArrowUpDown, Heart,
  ChevronLeft, ChevronRight
} from 'lucide-react';

const RARITY_DETAILS = {
  common: { label: 'Common', color: 'text-slate-400', border: 'border-slate-800', bg: 'bg-slate-500/10', glow: 'shadow-slate-500/5', colorCode: '#94a3b8' },
  rare: { label: 'Rare', color: 'text-blue-400', border: 'border-blue-500/20', bg: 'bg-blue-500/10', glow: 'shadow-[0_0_20px_rgba(59,130,246,0.15)]', colorCode: '#60a5fa' },
  epic: { label: 'Epic', color: 'text-purple-400', border: 'border-purple-500/30', bg: 'bg-purple-500/10', glow: 'shadow-[0_0_25px_rgba(168,85,247,0.2)]', colorCode: '#c084fc' },
  legendary: { label: 'Legendary', color: 'text-amber-400', border: 'border-amber-500/40', bg: 'bg-amber-500/10', glow: 'shadow-[0_0_35px_rgba(245,158,11,0.25)]', colorCode: '#fbbf24' },
};

const CATEGORIES = [
  { id: 'all', label: 'All Items', icon: Sparkles },
  { id: 'powerups', label: 'Power-Ups', icon: Zap },
  { id: 'sounds', label: 'Sound Packs', icon: Music },
  { id: 'cosmetics', label: 'Cosmetics', icon: ImageIcon },
  { id: 'lootboxes', label: 'Mystery Crates', icon: Box },
  { id: 'petcare', label: 'Pet Care', icon: Heart },
];

const STORE_ITEMS = [
  { 
    id: 'p1', 
    name: '2x XP Booster', 
    type: 'powerups', 
    rarity: 'epic',
    price: 500, 
    icon: '🔥', 
    desc: 'Double your XP gain for the next 24 hours of study time.', 
    color: 'from-orange-500/20 to-red-500/20', 
    border: 'border-orange-500/30', 
    accent: 'text-orange-400', 
    shadow: 'hover:shadow-[0_0_30px_rgba(249,115,22,0.15)]',
    badge: 'HOT',
    stats: ['XP Multiplier: 2.0x', 'Duration: 24 Hours', 'Applies globally']
  },
  { 
    id: 'p2', 
    name: 'Focus Shield', 
    type: 'powerups', 
    rarity: 'rare',
    price: 300, 
    icon: '🛡️', 
    desc: 'Blocks all distractions and locks your apps during the next 3 sessions.', 
    color: 'from-blue-500/20 to-cyan-500/20', 
    border: 'border-blue-500/30', 
    accent: 'text-blue-400', 
    shadow: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]',
    badge: 'NEW',
    stats: ['Distraction Block: 100%', 'Charge: 3 Sessions', 'Auto-Locks notifications']
  },
  { 
    id: 's1', 
    name: 'Midnight Lofi', 
    type: 'sounds', 
    rarity: 'epic',
    price: 800, 
    icon: '🎧', 
    desc: 'A curated pack of deep focus, chill midnight lofi tracks.', 
    color: 'from-purple-500/20 to-indigo-500/20', 
    border: 'border-purple-500/30', 
    accent: 'text-purple-400', 
    shadow: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.15)]',
    badge: null,
    stats: ['12 Premium Tracks', 'High-Fidelity Audio', 'Distraction-Free BPM']
  },
  { 
    id: 's2', 
    name: 'Rainstorm Ambience', 
    type: 'sounds', 
    rarity: 'common',
    price: 400, 
    icon: '🌧️', 
    desc: 'Cozy thunderstorm and rain sounds for reading and deep work.', 
    color: 'from-slate-500/20 to-gray-500/20', 
    border: 'border-slate-500/30', 
    accent: 'text-slate-300', 
    shadow: 'hover:shadow-[0_0_30px_rgba(148,163,184,0.15)]',
    badge: null,
    stats: ['Ambient Loops: Infinite', 'Real Rain Audio', 'Relaxation multiplier: +15%']
  },
  { 
    id: 'c1', 
    name: 'Neon Ring Frame', 
    type: 'cosmetics', 
    rarity: 'legendary',
    price: 1200, 
    icon: '⭕', 
    desc: 'An animated glowing neon ring for your community profile picture.', 
    color: 'from-emerald-500/20 to-green-500/20', 
    border: 'border-emerald-500/30', 
    accent: 'text-emerald-400', 
    shadow: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]',
    badge: 'EXCL',
    stats: ['Animated Frame: Yes', 'Community Profile Glow', 'Increases study status']
  },
  { 
    id: 'c2', 
    name: 'Night Owl Badge', 
    type: 'cosmetics', 
    rarity: 'rare',
    price: 600, 
    icon: '🦉', 
    desc: 'Exclusive display title and badge for late-night study warriors.', 
    color: 'from-indigo-500/20 to-blue-500/20', 
    border: 'border-indigo-500/30', 
    accent: 'text-indigo-400', 
    shadow: 'hover:shadow-[0_0_30px_rgba(99,102,241,0.15)]',
    badge: null,
    stats: ['Profile Badge Badge: Owl', 'Title: "Night Owl"', 'Increases charisma']
  },
  { 
    id: 'l1', 
    name: 'Epic Mystery Crate', 
    type: 'lootboxes', 
    rarity: 'legendary',
    price: 1000, 
    icon: '📦', 
    desc: 'Contains a random rare cosmetic, legendary pet accessory, or mega booster.', 
    color: 'from-amber-500/20 to-yellow-500/20', 
    border: 'border-amber-500/30', 
    accent: 'text-amber-400', 
    shadow: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.15)]',
    badge: 'LEGENDARY',
    stats: ['Legendary Drop Rate: 15%', 'Guaranteed rare item', 'XP multiplier chances']
  },
  { 
    id: 'l2', 
    name: 'Daily Supply Drop', 
    type: 'lootboxes', 
    rarity: 'common',
    price: 250, 
    icon: '🎁', 
    desc: 'A small boost to your daily study sessions. Contains minor power-ups.', 
    color: 'from-pink-500/20 to-rose-500/20', 
    border: 'border-pink-500/30', 
    accent: 'text-pink-400', 
    shadow: 'hover:shadow-[0_0_30px_rgba(236,72,153,0.15)]',
    badge: 'DAILY',
    stats: ['Common Drop Rate: 80%', 'Coin booster chances', 'Small study pack inside']
  },
  {
    id: 'pc-kibble', name: 'Standard Fuel Ration', type: 'petcare', rarity: 'common', price: 10, icon: '🍎',
    desc: 'Basic caloric intake to maintain baseline focus.', color: 'from-amber-500/20 to-orange-500/20',
    border: 'border-amber-500/30', accent: 'text-amber-400', shadow: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.15)]',
    badge: null, stats: ['+25 Fullness']
  },
  {
    id: 'pc-meal', name: 'High-Performance Fuel', type: 'petcare', rarity: 'rare', price: 30, icon: '🍖',
    desc: 'Premium nutrition for sustained deep work.', color: 'from-red-500/20 to-rose-500/20',
    border: 'border-red-500/30', accent: 'text-red-400', shadow: 'hover:shadow-[0_0_30px_rgba(239,68,68,0.15)]',
    badge: null, stats: ['+50 Fullness', '+10 Happiness']
  },
  {
    id: 'pc-toy', name: 'Morale Catalyst', type: 'petcare', rarity: 'rare', price: 50, icon: '🎮',
    desc: 'A brief recreational break to restore cognitive bandwidth.', color: 'from-pink-500/20 to-fuchsia-500/20',
    border: 'border-pink-500/30', accent: 'text-pink-400', shadow: 'hover:shadow-[0_0_30px_rgba(236,72,153,0.15)]',
    badge: null, stats: ['+20 Happiness']
  },
  {
    id: 'pc-potion', name: 'Caffeine Stimulant', type: 'petcare', rarity: 'rare', price: 40, icon: '☕',
    desc: 'Rapidly restores operational energy for critical deadlines.', color: 'from-yellow-500/20 to-amber-500/20',
    border: 'border-yellow-500/30', accent: 'text-yellow-400', shadow: 'hover:shadow-[0_0_30px_rgba(234,179,8,0.15)]',
    badge: null, stats: ['+40 Energy']
  },
  {
    id: 'pc-bed', name: 'Deep Sleep Module', type: 'petcare', rarity: 'epic', price: 75, icon: '🛌',
    desc: 'Optimized recovery protocol for complete system restoration.', color: 'from-indigo-500/20 to-violet-500/20',
    border: 'border-indigo-500/30', accent: 'text-indigo-400', shadow: 'hover:shadow-[0_0_30px_rgba(99,102,241,0.15)]',
    badge: null, stats: ['+50 Rest']
  },
  {
    id: 'pc-crystal', name: 'Performance Multiplier', type: 'petcare', rarity: 'epic', price: 300, icon: '✨',
    desc: 'Rapid skill acquisition protocol.', color: 'from-cyan-500/20 to-blue-500/20',
    border: 'border-cyan-500/30', accent: 'text-cyan-400', shadow: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]',
    badge: 'BOOST', stats: ['+200 Growth XP']
  },
  {
    id: 'pc-elixir', name: 'Executive Paradigm Shift', type: 'petcare', rarity: 'legendary', price: 1000, icon: '🌟',
    desc: 'Guaranteed massive advancement to the next operational tier.', color: 'from-yellow-500/20 to-orange-500/20',
    border: 'border-yellow-500/30', accent: 'text-yellow-400', shadow: 'hover:shadow-[0_0_30px_rgba(234,179,8,0.15)]',
    badge: 'RARE', stats: ['+1000 Growth XP']
  },
];

// 1. Confetti Burst Component
function ConfettiBurst({ trigger }) {
  const [particles, setParticles] = useState([]);
  useEffect(() => {
    if (!trigger) return;
    const colors = ['#f43f5e', '#3b82f6', '#10b981', '#eab308', '#a855f7', '#ff7849'];
    const newParticles = Array.from({ length: 80 }).map((_, i) => {
      const startX = Math.random() * window.innerWidth;
      return {
        id: `${trigger}-${i}`,
        x: startX,
        y: -20,
        targetX: startX + (Math.random() * 140 - 70),
        targetY: window.innerHeight + 50,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 6,
        delay: Math.random() * 0.4,
        duration: Math.random() * 2 + 1.5,
        angle: Math.random() * 360,
        borderRadius: Math.random() > 0.5 ? '50%' : '0%',
      };
    });
    setParticles(newParticles);
  }, [trigger]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[110] overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ x: p.x, y: p.y, opacity: 1, rotate: 0 }}
            animate={{ 
              y: p.targetY, 
              x: p.targetX,
              rotate: p.angle + 720,
              opacity: [1, 1, 0]
            }}
            exit={{ opacity: 0 }}
            transition={{ 
              duration: p.duration, 
              delay: p.delay,
              ease: "easeOut"
            }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              borderRadius: p.borderRadius,
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// 2. Smooth Interpolated Coin Balance Component
function AnimatedCounter({ value }) {
  const [displayValue, setDisplayValue] = useState(value);
  
  useEffect(() => {
    let startTime = null;
    const startValue = displayValue;
    const endValue = value;
    const duration = 800; // ms
    
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease out quad
      const easedProgress = progress * (2 - progress);
      const currentVal = Math.floor(startValue + (endValue - startValue) * easedProgress);
      
      setDisplayValue(currentVal);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(endValue);
      }
    };
    
    requestAnimationFrame(animate);
  }, [value]);
  
  return <span>{displayValue.toLocaleString()}</span>;
}

export default function StorePage() {
  const { coins, inventory, buyItem, consumeInventoryItem, addCoins, addXp } = useGamificationStore();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [purchasingId, setPurchasingId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [errorToast, setErrorToast] = useState(null);
  const [viewMode, setViewMode] = useState('market'); // 'market' or 'inventory'
  const [sortBy, setSortBy] = useState('featured'); // 'featured', 'price-low', 'price-high', 'rarity'
  
  // Custom states
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [selectedItem, setSelectedItem] = useState(null);
  
  // Spotlight / Carousel State
  const spotlightItems = STORE_ITEMS.filter(item => item.rarity === 'legendary' || item.badge === 'HOT');
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Auto scroll spotlight
  useEffect(() => {
    const interval = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % spotlightItems.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [spotlightItems.length]);

  // Lootbox State
  const [activeLootbox, setActiveLootbox] = useState(null);
  const [lootboxResult, setLootboxResult] = useState(null);
  const [isOpening, setIsOpening] = useState(false);
  const [lootboxParticles, setLootboxParticles] = useState([]);

  // Background ambient floating particles
  const [ambientParticles] = useState(() => 
    Array.from({ length: 8 }).map((_, i) => ({
      id: i,
      size: Math.random() * 6 + 2,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: Math.random() * 20 + 25,
      delay: Math.random() * -20,
      targetX: Math.random() > 0.5 ? '5vw' : '-5vw',
    }))
  );

  const handleOpenLootbox = (box) => {
    setActiveLootbox(box);
    setIsOpening(true);
    setLootboxResult(null);
    setLootboxParticles([]);
    
    // Simulate opening animation
    setTimeout(() => {
      consumeInventoryItem(box.id);
      
      const possibleRewards = [
        { name: '1000 Coins', icon: '💰', type: 'currency', value: 1000, color: 'text-yellow-400' },
        { name: 'Ultra Focus Shield', icon: '🛡️', type: 'powerups', value: 'shield', color: 'text-blue-400' },
        { name: '500 XP', icon: '⭐', type: 'xp', value: 500, color: 'text-emerald-400' },
        { name: 'Diamond Crown', icon: '👑', type: 'accessory', value: 'crown', color: 'text-cyan-400' }
      ];
      
      const result = possibleRewards[Math.floor(Math.random() * possibleRewards.length)];
      setLootboxResult(result);
      setIsOpening(false);
      
      // Generate swirl particle storm
      const particles = Array.from({ length: 40 }).map((_, i) => ({
        id: i,
        angle: Math.random() * Math.PI * 2,
        distance: Math.random() * 180 + 120,
        color: ['#f43f5e', '#3b82f6', '#10b981', '#eab308', '#a855f7'][Math.floor(Math.random() * 5)],
        size: Math.random() * 6 + 4,
      }));
      setLootboxParticles(particles);
      
      // Apply result
      if (result.type === 'currency') addCoins(result.value);
      if (result.type === 'xp') addXp(result.value);
      
    }, 2500);
  };

  const processSorting = (items) => {
    let sorted = [...items];
    if (sortBy === 'price-low') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rarity') {
      const rarityWeight = { legendary: 4, epic: 3, rare: 2, common: 1 };
      sorted.sort((a, b) => rarityWeight[b.rarity] - rarityWeight[a.rarity]);
    }
    return sorted;
  };

  const filteredMarketItems = processSorting(
    STORE_ITEMS.filter(item => {
      const matchesCat = activeCategory === 'all' || item.type === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.desc.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    })
  );
  
  const filteredInventoryItems = processSorting(
    inventory.filter(item => {
      const matchesCat = activeCategory === 'all' || item.type === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.desc.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    })
  );

  const handlePurchase = (item) => {
    if (coins >= item.price) {
      setPurchasingId(item.id);
      setTimeout(() => {
        const success = buyItem(item);
        setPurchasingId(null);
        if (success) {
          setConfettiTrigger(prev => prev + 1);
          setToastMessage(`Successfully purchased ${item.name}!`);
          setTimeout(() => setToastMessage(null), 3000);
        }
      }, 800);
    } else {
      setErrorToast(`Not enough coins for ${item.name}. Keep studying!`);
      setTimeout(() => setErrorToast(null), 3000);
    }
  };

  // Framer Motion staggered grid variants
  const gridContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.04,
        delayChildren: 0.05
      }
    }
  };

  const gridItem = {
    hidden: { opacity: 0, y: 16 },
    show: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        type: "spring", 
        stiffness: 400, 
        damping: 30,
        mass: 0.8
      } 
    }
  };

  return (
    <div className="h-full pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col gap-8 relative overflow-y-auto overflow-x-hidden scroll-smooth custom-scrollbar">
      
      {/* Background Floating Ambient Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {ambientParticles.map((p) => (
          <motion.div
            key={p.id}
            animate={{
              y: ['0vh', '-100vh'],
              x: ['0vw', p.targetX]
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: "linear",
              delay: p.delay
            }}
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              top: '100%',
              width: p.size,
              height: p.size,
              background: 'rgba(255, 255, 255, 0.08)',
              borderRadius: '50%',
              filter: 'blur(1px)'
            }}
          />
        ))}
      </div>

      <ConfettiBurst trigger={confettiTrigger} />

      {/* Hero Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-[2.5rem] p-8 sm:p-14 flex flex-col md:flex-row items-center justify-between gap-10 shadow-[0_20px_60px_rgba(0,0,0,0.4)] border border-white/10 group bg-[#0a0d14] z-10 shrink-0"
      >
        {/* Fluid Background Gradients */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-brand-primary)]/10 to-transparent" />
          <motion.div 
            animate={{ x: [0, 50, 0], y: [0, -30, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-0 right-0 w-[600px] h-[600px] bg-[var(--color-brand-primary)]/20 blur-[120px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/3" 
          />
          <motion.div 
            animate={{ x: [0, -40, 0], y: [0, 40, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none translate-y-1/2 -translate-x-1/2" 
          />
          {/* Noise Texture Overlay */}
          <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
        </div>
        
        <div className="relative z-10 flex-1 max-w-2xl">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-brand-primary)]/10 text-[var(--color-brand-primary)] text-sm font-black border border-[var(--color-brand-primary)]/20 mb-6 backdrop-blur-md shadow-[0_0_20px_rgba(34,197,94,0.2)] uppercase tracking-widest"
          >
            <Crown size={14} /> Weekly Special
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-4xl sm:text-6xl font-black text-white tracking-tight mb-6 leading-[1.1]"
          >
            Level up your <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-brand-primary)] via-emerald-300 to-cyan-400 drop-shadow-sm">Workspace.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-white/60 text-lg sm:text-xl font-medium max-w-lg leading-relaxed"
          >
            Spend your hard-earned focus coins on legendary power-ups, premium sound packs, and exclusive cosmetics.
          </motion.p>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.5, type: "spring", bounce: 0.5 }}
          className="relative z-10 shrink-0"
        >
          <div className="relative p-8 rounded-3xl border border-white/10 flex flex-col items-center justify-center min-w-[220px] bg-white/5 backdrop-blur-2xl shadow-[0_0_50px_rgba(34,197,94,0.15)] group-hover:shadow-[0_0_80px_rgba(34,197,94,0.25)] transition-all duration-700 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            <span className="text-white/50 text-sm font-bold uppercase tracking-widest mb-3 relative z-10">Your Balance</span>
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--color-brand-primary)] to-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <Coins className="text-black" size={24} />
              </div>
              <span className="text-4xl font-black text-white tracking-tight">
                <AnimatedCounter value={coins} />
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Spotlight Carousel Section */}
      {viewMode === 'market' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl bg-slate-950/40 border border-white/5 p-6 sm:p-8 flex flex-col gap-6 overflow-hidden z-10 backdrop-blur-md shrink-0"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <Sparkles className="text-amber-400" size={18} /> Featured Spotlight
            </h2>
            <div className="flex gap-2">
              <button 
                onClick={() => setCarouselIndex((carouselIndex - 1 + spotlightItems.length) % spotlightItems.length)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center border border-white/10 text-white transition-colors"
              >
                <ArrowLeft size={16} />
              </button>
              <button 
                onClick={() => setCarouselIndex((carouselIndex + 1) % spotlightItems.length)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center border border-white/10 text-white transition-colors"
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-white/5 p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={carouselIndex}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col sm:flex-row items-center justify-between w-full h-full gap-6"
              >
                <div className="flex items-center gap-6 flex-1">
                  <div className="text-6xl sm:text-7xl p-4 rounded-2xl bg-white/5 border border-white/10 shadow-inner">
                    {spotlightItems[carouselIndex].icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <span className={`text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded ${RARITY_DETAILS[spotlightItems[carouselIndex].rarity].bg} ${RARITY_DETAILS[spotlightItems[carouselIndex].rarity].color}`}>
                        {spotlightItems[carouselIndex].rarity}
                      </span>
                      {spotlightItems[carouselIndex].badge && (
                        <span className="text-[10px] font-black bg-rose-500 text-white px-1.5 py-0.5 rounded tracking-widest">
                          {spotlightItems[carouselIndex].badge}
                        </span>
                      )}
                    </div>
                    <h3 className="text-2xl font-black text-white leading-none mb-2">{spotlightItems[carouselIndex].name}</h3>
                    <p className="text-white/60 text-sm max-w-md leading-relaxed mb-3">{spotlightItems[carouselIndex].desc}</p>
                    
                    {spotlightItems[carouselIndex].stats && (
                      <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {spotlightItems[carouselIndex].stats.map((stat, i) => (
                          <div key={i} className="flex items-center gap-1.5 text-[11px] font-bold text-white/50">
                            <Zap size={12} className="text-emerald-500/70 shrink-0" />
                            <span>{stat}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3 w-full sm:w-auto">
                  <button 
                    onClick={() => setSelectedItem(spotlightItems[carouselIndex])}
                    className="px-6 py-3 bg-white/10 hover:bg-white/15 border border-white/10 hover:border-white/20 rounded-xl text-white font-black text-sm transition-all"
                  >
                    View Details
                  </button>
                  <button 
                    onClick={() => handlePurchase(spotlightItems[carouselIndex])}
                    className="px-6 py-3 bg-[var(--color-brand-primary)] hover:bg-emerald-400 rounded-xl text-black font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    Get For <Coins size={14} /> {spotlightItems[carouselIndex].price}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* ═══════ Premium Controls Bar ═══════ */}
      <div className="relative z-[60] -mx-4 px-4 py-4 mb-2 bg-[#05070a]/95 backdrop-blur-3xl border-b border-emerald-500/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] shrink-0">
        <div className="flex flex-col gap-4 max-w-7xl mx-auto">

          {/* Row 1: View Mode Toggle + Search */}
          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">

            {/* Floating Segmented View Toggle */}
            <div className="relative flex bg-black/60 rounded-2xl p-1.5 border border-white/[0.08] shadow-inner shrink-0 min-w-[280px]">
              {/* Animated sliding pill indicator */}
              <motion.div
                initial={false}
                animate={{
                  x: viewMode === 'market' ? 0 : '100%',
                }}
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_2px_15px_rgba(16,185,129,0.4)]"
              />
              <button 
                onClick={() => setViewMode('market')}
                className={`relative z-10 flex items-center justify-center gap-2 flex-1 py-3 text-sm font-black transition-colors duration-500 ${viewMode === 'market' ? 'text-black' : 'text-white/40 hover:text-white/60'}`}
              >
                <ShoppingBag size={16} />
                Marketplace
              </button>
              <button 
                onClick={() => setViewMode('inventory')}
                className={`relative z-10 flex items-center justify-center gap-2 flex-1 py-3 text-sm font-black transition-colors duration-500 ${viewMode === 'inventory' ? 'text-black' : 'text-white/40 hover:text-white/60'}`}
              >
                <Box size={16} />
                Inventory
                {inventory.length > 0 && (
                  <span className={`ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-black ${viewMode === 'inventory' ? 'bg-black/20 text-black' : 'bg-emerald-500/20 text-emerald-400'}`}>
                    {inventory.reduce((a, b) => a + b.qty, 0)}
                  </span>
                )}
              </button>
            </div>

            {/* Premium Search Bar with glow */}
            <div className="relative flex-1 group">
              <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 blur-md" />
              <div className="relative flex items-center bg-black/40 backdrop-blur-xl rounded-2xl border border-white/[0.08] group-focus-within:border-emerald-500/40 transition-all duration-300 shadow-inner">
                <div className="pl-4 pr-2 flex items-center">
                  <Search size={18} className="text-white/20 group-focus-within:text-emerald-400 transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Search store items..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent py-3.5 pr-4 text-sm text-white placeholder:text-white/20 focus:outline-none font-bold"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="mr-3 p-1 rounded-full bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Row 2: Category Pills + Sort Chips */}
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">

            {/* Category Pill Selector */}
            <div className="flex flex-nowrap w-full justify-between items-center gap-1.5 sm:gap-2.5 p-2 bg-black/40 backdrop-blur-2xl rounded-[1.5rem] border border-white/[0.05] flex-1 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
              {CATEGORIES.map(cat => {
                const Icon = cat.icon;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`relative flex-1 flex justify-center items-center gap-2 px-2 sm:px-4 py-2.5 rounded-[1rem] text-[10px] md:text-[12px] xl:text-[13px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer border group min-w-0 ${
                      isActive 
                        ? 'text-white border-emerald-500/40 bg-emerald-500/20 shadow-[0_5px_20px_-5px_rgba(16,185,129,0.4)] md:scale-105 z-10' 
                        : 'text-white/50 border-white/5 bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/10 hover:text-white/90 hover:-translate-y-0.5'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeCat"
                        className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-teal-300/20 rounded-[1rem] blur-[2px]"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center justify-center gap-2 truncate">
                      <Icon size={16} className={`shrink-0 ${isActive ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'opacity-70 group-hover:opacity-100 transition-opacity'}`} />
                      <span className="truncate">{cat.label}</span>
                    </span>
                    {isActive && (
                      <span className="relative z-10 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,1)] shrink-0 animate-pulse hidden lg:block" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Sort Chip Selector */}
            <div className="flex gap-2 p-1.5 bg-black/40 rounded-2xl border border-white/[0.05] shrink-0 overflow-x-auto scrollbar-hide">
              {[
                { value: 'featured', label: 'Featured', icon: '✨' },
                { value: 'rarity', label: 'Rarity', icon: '💎' },
                { value: 'price-low', label: 'Lowest', icon: '↑' },
                { value: 'price-high', label: 'Highest', icon: '↓' },
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setSortBy(opt.value)}
                  className={`relative px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all duration-300 cursor-pointer ${sortBy === opt.value ? 'text-black' : 'text-white/40 hover:text-white/60'}`}
                >
                  {sortBy === opt.value && (
                    <motion.div
                      layoutId="activeSort"
                      className="absolute inset-0 bg-white rounded-xl shadow-lg"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <span className="text-[14px]">{opt.icon}</span>
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <motion.div 
        variants={gridContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative z-10 items-start shrink-0"
      >
        <AnimatePresence mode="popLayout">
          {viewMode === 'market' ? filteredMarketItems.map((item) => (
            <motion.div
              layout
              variants={gridItem}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              key={item.id}
              className="relative flex flex-col rounded-[1.75rem] overflow-hidden group cursor-pointer"
              onClick={() => setSelectedItem(item)}
              style={{ perspective: '800px' }}
            >
              {/* Animated rarity border ring */}
              <div 
                className={`absolute -inset-[1px] rounded-[1.75rem] z-0 opacity-0 group-hover:opacity-100 transition-all duration-700`}
                style={{ background: `linear-gradient(135deg, ${RARITY_DETAILS[item.rarity].colorCode}33, transparent, ${RARITY_DETAILS[item.rarity].colorCode}22)` }}
              />
              {item.rarity === 'legendary' && (
                <motion.div
                  animate={{ opacity: [0.15, 0.35, 0.15] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -inset-1 rounded-[2rem] z-0 blur-xl"
                  style={{ background: `radial-gradient(ellipse at center, ${RARITY_DETAILS[item.rarity].colorCode}40, transparent 70%)` }}
                />
              )}

              <div className="relative z-10 flex flex-col flex-1 bg-[#0c1017] rounded-[1.75rem] border border-white/[0.06] overflow-hidden transition-all duration-500 group-hover:border-white/15 group-hover:-translate-y-2 group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                {/* Badges */}
                <div className="absolute top-3.5 left-3.5 z-20 flex gap-1.5 items-center">
                  <span className={`text-[9px] font-black uppercase tracking-[0.15em] px-2 py-[3px] rounded-md backdrop-blur-xl border border-white/[0.08] ${RARITY_DETAILS[item.rarity].bg} ${RARITY_DETAILS[item.rarity].color}`}>
                    {item.rarity}
                  </span>
                  {item.badge && (
                    <motion.span 
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-[8px] font-black bg-gradient-to-r from-rose-500 to-pink-500 text-white px-2 py-[3px] rounded-md tracking-[0.15em] shadow-lg shadow-rose-500/20"
                    >
                      {item.badge}
                    </motion.span>
                  )}
                </div>

                {/* Icon Area */}
                <div className={`h-44 bg-gradient-to-br ${item.color} flex items-center justify-center relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/[0.15] to-white/0 opacity-0 group-hover:opacity-100 -translate-x-[200%] group-hover:translate-x-[200%] transition-transform duration-[1.2s] ease-out skew-x-12" />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/60 group-hover:from-black/30 group-hover:via-black/10 group-hover:to-black/40 transition-all duration-500" />
                  <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#0c1017] to-transparent z-10" />
                  <motion.span 
                    className="text-7xl relative z-10 drop-shadow-[0_15px_30px_rgba(0,0,0,0.6)]"
                    whileHover={{ scale: 1.3, rotate: -8 }}
                    transition={{ type: 'spring', bounce: 0.5 }}
                  >
                    {item.icon}
                  </motion.span>
                </div>
                
                {/* Info */}
                <div className="p-5 pt-3 flex flex-col flex-1">
                  <h3 className="font-black text-white text-lg leading-tight mb-1.5 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/60 transition-all">{item.name}</h3>
                  <p className="text-[13px] text-white/50 mb-3 leading-relaxed">
                    {item.desc}
                  </p>
                  
                  {item.stats && (
                    <div className="flex flex-col gap-1.5 mb-5 flex-1">
                      {item.stats.map((stat, i) => (
                        <div key={i} className="flex items-start gap-1.5 text-[11px] font-bold text-white/40">
                          <Zap size={12} className="text-emerald-500/50 mt-0.5 shrink-0" />
                          <span>{stat}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <button
                    onClick={(e) => { e.stopPropagation(); handlePurchase(item); }}
                    disabled={purchasingId === item.id}
                    className={`w-full relative flex items-center justify-between px-4 py-3 rounded-xl font-black text-[13px] transition-all overflow-hidden cursor-pointer ${
                      coins >= item.price 
                        ? 'bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] hover:border-white/15 text-white hover:scale-[1.02] active:scale-[0.97]' 
                        : 'bg-white/[0.02] border border-white/[0.04] text-white/30 cursor-not-allowed opacity-40'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {purchasingId === item.id ? (
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full" />
                      ) : (
                        <ShoppingBag size={15} className={coins >= item.price ? item.accent : 'text-white/20'} />
                      )}
                      {purchasingId === item.id ? 'Processing...' : 'Buy Now'}
                    </span>
                    <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[12px] ${coins >= item.price ? 'bg-[var(--color-brand-primary)]/10 text-[var(--color-brand-primary)]' : 'bg-white/[0.03] text-white/20'}`}>
                      <Coins size={12} /> {item.price}
                    </div>
                  </button>
                </div>
              </div>
            </motion.div>
          )) : filteredInventoryItems.map(item => (
            <motion.div
              layout
              variants={gridItem}
              exit={{ opacity: 0, scale: 0.9 }}
              key={item.id}
              className="relative flex flex-col bg-slate-900/60 backdrop-blur-2xl rounded-3xl border border-white/5 overflow-hidden group transition-all duration-500 hover:-translate-y-2 hover:border-white/20 hover:bg-slate-800/80 shadow-xl hover:shadow-2xl cursor-pointer"
              onClick={() => setSelectedItem(item)}
            >
              <div className={`absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-3xl z-0 ${RARITY_DETAILS[item.rarity].glow}`} />

              <div className={`h-40 bg-gradient-to-br ${item.color} flex items-center justify-center relative overflow-hidden`}>
                <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out skew-x-12 z-0" />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500" />
                
                <span className="text-7xl drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] group-hover:scale-125 group-hover:-rotate-6 transition-transform duration-500 relative z-10">
                  {item.icon}
                </span>
                
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-xl text-white font-black border border-white/10 shadow-[0_5px_15px_rgba(0,0,0,0.5)] flex items-center gap-1 z-20"
                >
                  <span className="text-white/50 text-[10px] uppercase">QTY</span>
                  {item.qty}
                </motion.div>
              </div>
              
              <div className="p-6 flex flex-col flex-1 relative z-10">
                <div className="flex justify-between items-start mb-3 gap-2">
                  <h3 className="font-black text-white text-xl leading-tight">{item.name}</h3>
                </div>
                <p className="text-[13px] text-white/50 mb-3 leading-relaxed font-medium">
                  {item.desc}
                </p>

                {item.stats && (
                  <div className="flex flex-col gap-1.5 mb-5 flex-1">
                    {item.stats.map((stat, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[11px] font-bold text-white/40">
                        <Zap size={12} className="text-emerald-500/50 mt-0.5 shrink-0" />
                        <span>{stat}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // prevent modal opening
                    if (item.type === 'lootboxes') {
                      handleOpenLootbox(item);
                    } else {
                      consumeInventoryItem(item.id);
                      setToastMessage(`Used ${item.name}!`);
                      setTimeout(() => setToastMessage(null), 3000);
                    }
                  }}
                  className={`w-full relative flex items-center justify-center px-5 py-3.5 rounded-2xl font-black text-sm transition-all overflow-hidden border bg-white/5 hover:bg-[var(--color-brand-primary)]/20 border-white/10 hover:border-[var(--color-brand-primary)]/50 text-white hover:text-[var(--color-brand-primary)] shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] cursor-pointer`}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    {item.type === 'lootboxes' ? <Box size={18} /> : <Sparkles size={18} />}
                    {item.type === 'lootboxes' ? 'Open Crate' : 'Use Item'}
                  </span>
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {viewMode === 'market' && filteredMarketItems.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-white/40">
            <Search size={48} className="mb-4 opacity-20" />
            <p className="text-lg">No items found matching your search.</p>
          </div>
        )}
        
        {viewMode === 'inventory' && filteredInventoryItems.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-white/40 glass-effect rounded-2xl border border-white/5">
            <Box size={48} className="mb-4 opacity-20" />
            <p className="text-lg font-bold text-white/70">Your inventory is empty</p>
            <p className="text-sm mt-2">Head to the marketplace to grab some power-ups!</p>
            <button 
              onClick={() => setViewMode('market')}
              className="mt-6 px-6 py-2.5 bg-[var(--color-brand-primary)] text-black font-bold rounded-xl hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              Browse Store
            </button>
          </div>
        )}
      </motion.div>

      {/* Item Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-4"
          >
            <motion.div 
              initial={{ scale: 0.85, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full bg-[#080b12] border border-white/[0.08] rounded-[2rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.7)] flex flex-col"
            >
              {/* Cinematic Icon Header */}
              <div className={`relative h-56 bg-gradient-to-br ${selectedItem.color} flex items-center justify-center overflow-hidden`}>
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#080b12] z-10" />
                <motion.div
                  animate={{ y: [0, -12, 0], rotate: [0, 3, -3, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative z-20"
                >
                  <span className="text-[110px] drop-shadow-[0_20px_60px_rgba(0,0,0,0.8)] block">{selectedItem.icon}</span>
                </motion.div>
                {/* Ambient glow behind icon */}
                <div className="absolute inset-0 flex items-center justify-center z-0">
                  <div className="w-48 h-48 rounded-full blur-[80px]" style={{ backgroundColor: RARITY_DETAILS[selectedItem.rarity].colorCode + '40' }} />
                </div>
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-5 right-5 z-30 w-9 h-9 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 flex items-center justify-center border border-white/10 text-white/70 hover:text-white transition-all cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-7 flex flex-col gap-5 -mt-6 relative z-20">
                {/* Tags */}
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-black uppercase tracking-[0.15em] px-2.5 py-1 rounded-md border border-white/[0.06] ${RARITY_DETAILS[selectedItem.rarity].bg} ${RARITY_DETAILS[selectedItem.rarity].color}`}>
                    {selectedItem.rarity}
                  </span>
                  {selectedItem.badge && (
                    <span className="text-[9px] font-black bg-gradient-to-r from-rose-500 to-pink-500 text-white px-2 py-1 rounded-md tracking-[0.12em]">
                      {selectedItem.badge}
                    </span>
                  )}
                  <span className="ml-auto flex items-center gap-1.5 text-sm font-black text-[var(--color-brand-primary)]">
                    <Coins size={16} /> {selectedItem.price}
                  </span>
                </div>
                
                <h2 className="text-3xl font-black text-white leading-tight">{selectedItem.name}</h2>
                <p className="text-white/50 leading-relaxed text-[15px]">{selectedItem.desc}</p>

                {/* Animated Stats */}
                {selectedItem.stats && (
                  <div className="bg-white/[0.03] border border-white/[0.05] rounded-2xl p-5 flex flex-col gap-3">
                    <h4 className="text-[10px] font-black text-[var(--color-brand-primary)] uppercase tracking-[0.2em]">Attributes</h4>
                    {selectedItem.stats.map((stat, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, x: -15 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + i * 0.08 }}
                        className="flex items-center gap-3 text-sm text-white/75 font-bold"
                      >
                        <div className="w-5 h-5 rounded-md bg-[var(--color-brand-primary)]/10 flex items-center justify-center shrink-0">
                          <Check size={12} className="text-[var(--color-brand-primary)]" />
                        </div>
                        {stat}
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-1">
                  <button 
                    onClick={() => setSelectedItem(null)}
                    className="flex-1 py-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] rounded-xl text-white/70 hover:text-white font-black text-sm transition-all cursor-pointer"
                  >
                    Close
                  </button>
                  {viewMode === 'market' ? (
                    <button 
                      onClick={() => { handlePurchase(selectedItem); setSelectedItem(null); }}
                      className="flex-[2] py-3.5 bg-gradient-to-r from-[var(--color-brand-primary)] to-emerald-400 text-black font-black text-sm rounded-xl flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(34,197,94,0.2)] hover:shadow-[0_10px_40px_rgba(34,197,94,0.35)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <ShoppingBag size={16} /> Purchase for {selectedItem.price}
                    </button>
                  ) : (
                    <button 
                      onClick={() => {
                        if (selectedItem.type === 'lootboxes') handleOpenLootbox(selectedItem);
                        else { consumeInventoryItem(selectedItem.id); setToastMessage(`Used ${selectedItem.name}!`); setTimeout(() => setToastMessage(null), 3000); }
                        setSelectedItem(null);
                      }}
                      className="flex-[2] py-3.5 bg-gradient-to-r from-[var(--color-brand-primary)] to-emerald-400 text-black font-black text-sm rounded-xl flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(34,197,94,0.2)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      {selectedItem.type === 'lootboxes' ? <><Box size={16} /> Open Crate</> : <><Sparkles size={16} /> Use Item</>}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lootbox Animation Modal */}
      <AnimatePresence>
        {activeLootbox && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative flex flex-col items-center justify-center p-12 max-w-lg w-full"
            >
               {/* Background Glow */}
               <div className="absolute inset-0 bg-gradient-to-t from-amber-500/20 to-transparent blur-[100px] rounded-full pointer-events-none"></div>
               
               <h2 className="text-3xl font-black text-white mb-12 drop-shadow-lg text-center">
                 {lootboxResult ? 'Crate Opened!' : `Opening ${activeLootbox.name}...`}
               </h2>
               
               <div className="relative w-64 h-64 flex items-center justify-center mb-12">
                 {/* Lootbox Swirl Particle Storm */}
                 {lootboxResult && lootboxParticles.map((p) => {
                   const x = Math.cos(p.angle) * p.distance;
                   const y = Math.sin(p.angle) * p.distance;
                   return (
                     <motion.div
                       key={p.id}
                       initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                       animate={{ x, y, opacity: 0, scale: 0.3 }}
                       transition={{ duration: 1.8, ease: "easeOut" }}
                       style={{
                         position: 'absolute',
                         width: p.size,
                         height: p.size,
                         backgroundColor: p.color,
                         borderRadius: '50%',
                         boxShadow: `0 0 10px ${p.color}`,
                       }}
                     />
                   );
                 })}

                 {isOpening ? (
                   <motion.div
                     animate={{ 
                       rotate: [0, -15, 15, -15, 15, -15, 15, 0],
                       scale: [1, 1.2, 1.2, 1.2, 1.2, 1.2, 1.2, 1.5],
                       y: [0, -10, 10, -10, 10, -10, 10, -20]
                     }}
                     transition={{ duration: 2.5, ease: "easeInOut" }}
                     className="text-[120px] drop-shadow-[0_0_80px_rgba(245,158,11,0.8)]"
                   >
                     {activeLootbox.icon}
                   </motion.div>
                 ) : lootboxResult ? (
                   <motion.div
                     initial={{ scale: 0, rotate: -180 }}
                     animate={{ scale: 1, rotate: 0 }}
                     transition={{ type: "spring", bounce: 0.6, duration: 1 }}
                     className="flex flex-col items-center"
                   >
                     <motion.div 
                        animate={{ y: [0, -15, 0] }}
                        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                        className="text-[140px] drop-shadow-[0_0_100px_rgba(255,255,255,0.8)] mb-6"
                     >
                       {lootboxResult.icon}
                     </motion.div>
                     <span className={`text-4xl font-black ${lootboxResult.color} drop-shadow-md text-center`}>
                       {lootboxResult.name}
                     </span>
                     <span className="text-white/50 text-sm mt-3 font-bold tracking-widest uppercase">
                       Added to your account
                     </span>
                   </motion.div>
                 ) : null}
               </div>

               {lootboxResult && (
                 <motion.button
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   onClick={() => setActiveLootbox(null)}
                   className="px-10 py-4 bg-gradient-to-r from-[var(--color-brand-primary)] to-emerald-400 rounded-xl font-black text-black hover:scale-105 transition-all shadow-[0_0_30px_rgba(34,197,94,0.3)] cursor-pointer"
                 >
                   Claim Reward
                 </motion.button>
               )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notifications */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-8 left-1/2 z-50 flex items-center gap-3 bg-emerald-500/90 backdrop-blur-md text-white px-6 py-3 rounded-full shadow-[0_10px_40px_rgba(16,185,129,0.3)] font-medium border border-emerald-400"
          >
            <Check size={18} />
            {toastMessage}
          </motion.div>
        )}
        
        {errorToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-8 left-1/2 z-50 flex items-center gap-3 bg-red-500/90 backdrop-blur-md text-white px-6 py-3 rounded-full shadow-[0_10px_40px_rgba(239,68,68,0.3)] font-medium border border-red-400"
          >
            <AlertCircle size={18} />
            {errorToast}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
