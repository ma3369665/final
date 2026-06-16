import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bot, Heart, Sparkles, Zap, Coffee, Moon, Gift, Utensils, 
  PlayCircle, Star, Scissors, Eye, EyeOff, Pencil, Check
} from 'lucide-react';
import { 
  useGamificationStore, 
  getStageForGrowth, 
  getStageProgress, 
  getGrowthToNextStage,
  EVOLUTION_STAGES 
} from '../../store/useGamificationStore';
import { MOOD_FILTERS, MOOD_INDICATORS } from '../../constants/petConstants';
// Companion dialogue per mood
const COMPANION_DIALOGUE = {
  happy: (name) => `${name} is operating at peak efficiency. Your focus powers our growth! 🚀`,
  sad: (name) => `Morale is sub-optimal. Recommend a brief engagement session to restore baseline. 📊`,
  hungry: (name) => `Energy reserves depleted. Refueling recommended to maintain peak performance. 🔋`,
  sleepy: (name) => `Cognitive fatigue detected. Recommend initiating recovery protocol (Nap). 😴`,
  celebrating: (name) => `Growth milestone achieved. Systems upgraded for enhanced performance. 📈`,
  bored: (name) => `System idle. Initiate a study session to resume operational progress. ⚡`,
  lazy: (name) => `Performance metrics are dropping. A brief morale boost (Play) is advised. 🎯`,
  focused: (name) => `Flow state engaged. Distractions neutralized. Let's execute. 🔒`,
};

// --------------- Stat Bar ---------------
function StatBar({ label, value, colorClass, icon: Icon }) {
  return (
    <motion.div
      className="space-y-1.5 bg-white/[0.025] border border-white/[0.06] p-3 rounded-2xl"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex justify-between items-center text-[9px] uppercase tracking-wider font-bold text-white/40">
        <span className="flex items-center gap-1">
          {Icon && <Icon size={10} className="opacity-60" />}
          {label}
        </span>
        <span className="text-white/60 text-[10px] font-black">{value}%</span>
      </div>
      <div className="h-0.5 rounded-full bg-white/5 overflow-hidden shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]">
        <motion.div
          className={`h-full rounded-full ${colorClass}`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          style={{ boxShadow: '0 0 10px currentColor' }}
        />
      </div>
    </motion.div>
  );
}

// --------------- Floating Bokeh Sparkles ---------------
function BokehSparkles({ color }) {
  const sparkles = useMemo(() => 
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: 10 + (i * 12) % 80,
      y: 10 + (i * 17) % 75,
      size: 3 + (i % 4),
      delay: i * 0.4,
      duration: 2.5 + (i % 3),
    })), []
  );

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
      {sparkles.map((s) => (
        <motion.div
          key={s.id}
          className="absolute rounded-full"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            backgroundColor: color,
            boxShadow: `0 0 ${s.size * 3}px ${color}`,
          }}
          animate={{
            opacity: [0, 0.8, 0],
            scale: [0.5, 1.3, 0.5],
            y: [0, -12, 0],
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

// =============== MAIN COMPONENT ===============
export default function PetCompanion() {
  const {
    pet, petName, coins,
    feedPet, playWithPet, napPet, giveTreat, giveToy, groomPet,
    getPlayCooldownRemaining, getNapCooldownRemaining,
    getToyCooldownRemaining, getGroomCooldownRemaining,
    setPetName, setPetMood
  } = useGamificationStore();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(petName);
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (isEditingName && nameInputRef.current) nameInputRef.current.focus();
  }, [isEditingName]);

  const handleNameSave = () => {
    const trimmed = nameValue.trim();
    if (trimmed && trimmed.length <= 20 && setPetName) {
      setPetName(trimmed);
    } else {
      setNameValue(petName);
    }
    setIsEditingName(false);
  };

  const [actionMsg, setActionMsg] = useState('');
  const [zoomedStage, setZoomedStage] = useState(null);
  const [playCd, setPlayCd] = useState(0);
  const [napCd, setNapCd] = useState(0);
  const [toyCd, setToyCd] = useState(0);
  const [groomCd, setGroomCd] = useState(0);
  const [imgError, setImgError] = useState(false);

  // 3D Tilt State
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / 2;
    const y = (e.clientY - rect.top - rect.height / 2) / 2;
    setTilt({ x, y });
  };
  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setPlayCd(Math.ceil(getPlayCooldownRemaining() / 1000));
      setNapCd(Math.ceil(getNapCooldownRemaining() / 1000));
      setToyCd(Math.ceil(getToyCooldownRemaining() / 1000));
      setGroomCd(Math.ceil(getGroomCooldownRemaining() / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [getPlayCooldownRemaining, getNapCooldownRemaining, getToyCooldownRemaining, getGroomCooldownRemaining]);

  const showActionMsg = (msg) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(''), 3000);
  };

  const handleFeed = () => {
    if (coins < 10) { showActionMsg('Need 10 Coins! 🪙'); return; }
    if (pet.stage < 3) { showActionMsg('Unlocks at Stage 3! 🦊'); return; }
    feedPet();
    setPetMood('happy', 6000);
    showActionMsg('Fed Fox! +25 Fullness 🍖');
  };
  const handlePlay = () => {
    if (pet.stage < 3) { showActionMsg('Unlocks at Stage 3! 🦊'); return; }
    if (playCd > 0) { showActionMsg(`Cooldown: ${playCd}s ⏳`); return; }
    playWithPet();
    setPetMood('excited', 6000);
    showActionMsg('Yay! Played! +12 Happy 🎮');
  };
  const handleNap = () => {
    if (pet.stage < 4) { showActionMsg('Unlocks at Stage 4! 🦊'); return; }
    if (napCd > 0) { showActionMsg(`Cooldown: ${napCd}s ⏳`); return; }
    napPet();
    setPetMood('sleepy', 6000);
    showActionMsg('Napping... +20 Rest 😴');
  };
  const handleTreat = () => {
    if (coins < 25) { showActionMsg('Need 25 Coins! 🪙'); return; }
    if (pet.stage < 5) { showActionMsg('Unlocks at Stage 5! 🦊'); return; }
    giveTreat();
    setPetMood('love', 6000);
    showActionMsg('Yum! +15 Happy 🎁');
  };
  const handleToy = () => {
    if (coins < 50) { showActionMsg('Need 50 Coins! 🪙'); return; }
    if (pet.stage < 6) { showActionMsg('Unlocks at Stage 6! 🦊'); return; }
    if (toyCd > 0) { showActionMsg(`Cooldown: ${toyCd}s ⏳`); return; }
    giveToy();
    setPetMood('happy', 6000);
    showActionMsg('Wow! Squeak! +20 Happy 🧸');
  };
  const handleGroom = () => {
    if (coins < 15) { showActionMsg('Need 15 Coins! 🪙'); return; }
    if (pet.stage < 7) { showActionMsg('Unlocks at Stage 7! 🦊'); return; }
    if (groomCd > 0) { showActionMsg(`Cooldown: ${groomCd}s ⏳`); return; }
    groomPet();
    setPetMood('zen', 6000);
    showActionMsg('Brushed! +10 Happy ✨');
  };
  const handleHeroClick = () => {
    if (pet.stage < 3) return;
    setPetMood('love', 4000);
    showActionMsg('Loved! ❤️');
  };

  const stageInfo = getStageForGrowth(pet.growth);
  const growthPercent = getStageProgress(pet.growth);
  const growthRemaining = getGrowthToNextStage(pet.growth);
  const petMood = pet.mood || 'happy';
  const moodIndicator = MOOD_INDICATORS[petMood] || MOOD_INDICATORS.happy;

  const petImageSrc = '/assets/pet/onboarding/fox-greeting.png';

  const moodFilter = MOOD_FILTERS[petMood] || 'saturate(100%)';

  const dialogueText = (COMPANION_DIALOGUE[petMood] || COMPANION_DIALOGUE.happy)(petName);

  return (
    <div className="w-full flex flex-col gap-6">
      <div className="w-full flex flex-col xl:flex-row gap-6 relative">
      {/* Floating Action Toast */}
      <AnimatePresence>
        {actionMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 border border-orange-500/30 px-6 py-2.5 rounded-full text-xs font-bold text-white shadow-2xl flex items-center gap-2 backdrop-blur-md whitespace-nowrap"
          >
            <Sparkles size={12} className="text-orange-400" />
            {actionMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ======== LEFT COLUMN: Pet Hero ======== */}
      <div className="flex-1 flex flex-col bg-slate-950/60 border border-white/[0.06] rounded-3xl relative overflow-hidden min-h-[460px]">
        


        {/* Bokeh particles */}
        <BokehSparkles color="#fb923c" />

        {/* Header */}
        <div className="flex justify-between items-start z-10 p-5 pb-0">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              {isEditingName ? (
                <div className="flex items-center gap-1.5">
                  <input
                    ref={nameInputRef}
                    value={nameValue}
                    onChange={(e) => setNameValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleNameSave();
                      if (e.key === 'Escape') { setNameValue(petName); setIsEditingName(false); }
                    }}
                    maxLength={20}
                    className="bg-white/10 border border-white/20 rounded-lg px-2.5 py-1 text-base font-black text-white outline-none focus:border-orange-400/60 w-28"
                  />
                  <button onClick={handleNameSave} className="p-1.5 bg-orange-500/20 rounded-lg hover:bg-orange-500/30 transition-colors">
                    <Check size={14} className="text-orange-400" />
                  </button>
                </div>
              ) : (
                <div
                  className="flex items-center gap-2 group cursor-pointer"
                  onClick={() => { setNameValue(petName); setIsEditingName(true); }}
                >
                  <h3 className="text-xl font-black text-white tracking-tight">{petName}</h3>
                  <Pencil size={11} className="text-white/20 group-hover:text-white/50 transition-colors" />
                </div>
              )}
              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-white/60 border border-white/10 uppercase tracking-wider">
                Stage {pet.stage}
              </span>
              {/* Premium Mood Indicator */}
              <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border ${moodIndicator.bg} ${moodIndicator.border} shadow-inner`}>
                <span className="text-[10px] drop-shadow-sm">{moodIndicator.emoji}</span>
                <span className={`text-[9px] font-black uppercase tracking-widest ${moodIndicator.color}`}>
                  {moodIndicator.label}
                </span>
              </div>
            </div>
            <p className="text-[9px] uppercase tracking-widest font-bold text-white/30 mt-0.5 flex items-center gap-1">
              <Zap size={9} className="text-orange-400" />
              {stageInfo.name} · {stageInfo.title}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded-xl border ${moodIndicator.bg} ${moodIndicator.border} ${moodIndicator.color}`}>
              {moodIndicator.emoji} {moodIndicator.label}
            </span>
          </div>
        </div>

        {/* ======= Pet Art Hero ======= */}
        <div className="flex-1 flex items-center justify-center relative py-2 px-6">
          <div 
            className="relative w-full max-w-[320px] h-[300px] flex items-center justify-center group"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ perspective: 1000 }}
          >
            {/* Ambient Glow */}
            <div className={`absolute inset-0 bg-gradient-to-tr from-orange-500/20 to-amber-500/20 rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-all duration-500`} />
            
            {/* Dynamic Ground Shadow */}
            <div 
              className="absolute -bottom-6 left-1/2 w-40 h-6 bg-black/60 rounded-[100%] blur-[8px] animate-shadow-pulse pointer-events-none" 
              style={{ transform: `rotateX(${-tilt.y}deg) rotateY(${tilt.x}deg) translateX(-50%) translateZ(-20px)`, transformStyle: 'preserve-3d' }} 
            />

            {/* Orbiting Elements */}
            <div className="absolute w-full h-full animate-spin-slow pointer-events-none" style={{ animationDuration: '8s', transform: `rotateX(${-tilt.y}deg) rotateY(${tilt.x}deg) translateZ(40px)`, transformStyle: 'preserve-3d' }}>
              <div className={`absolute -top-2 left-1/2 w-3 h-3 rounded-full ${petMood === 'happy' ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]' : 'bg-white/50 shadow-[0_0_12px_rgba(255,255,255,0.8)]'}`} />
            </div>
            <div className="absolute w-full h-full animate-spin-slow-reverse pointer-events-none" style={{ animationDuration: '12s', transform: `rotateX(${-tilt.y}deg) rotateY(${tilt.x}deg) translateZ(-10px)`, transformStyle: 'preserve-3d' }}>
              <div className={`absolute bottom-4 right-8 w-2 h-2 rounded-full ${petMood === 'sleepy' ? 'bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.8)]' : 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]'}`} />
            </div>

            {/* 3D Character Container */}
            <div 
              className="w-full h-full flex items-center justify-center relative z-10 transition-transform duration-200 ease-out animate-float-character cursor-pointer"
              style={{ transform: `rotateX(${-tilt.y}deg) rotateY(${tilt.x}deg)`, transformStyle: 'preserve-3d' }}
              onClick={handleHeroClick}
            >
              <span className="relative animate-breathe flex items-center justify-center w-full h-full" style={{ transform: 'translateZ(40px)' }}>
                <AnimatePresence mode="wait">
                  <motion.img
                    key={petImageSrc}
                    src={petImageSrc}
                    alt={`${petName} the fox`}
                    className="w-full h-full object-contain select-none pointer-events-none transition-transform duration-300"
                    style={{ maxHeight: 280, maxWidth: 280, filter: `drop-shadow(0 15px 15px rgba(0,0,0,0.4)) drop-shadow(0 5px 5px rgba(0,0,0,0.2)) contrast(1.05) saturate(1.1) ${moodFilter}`, transition: 'filter 1s ease' }}
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
                    onError={() => setImgError(true)}
                    draggable={false}
                  />
                </AnimatePresence>
              </span>
            </div>
          </div>
        </div>

        {/* Speech Bubble */}
        <div className="z-10 mx-5 mb-5 bg-white/[0.02] border border-white/5 shadow-lg p-4 rounded-full flex gap-3 items-center backdrop-blur-xl">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(251,146,60,0.4)]">
            <Bot size={14} className="text-white animate-pulse" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] uppercase tracking-widest font-black text-orange-400/80 mb-0.5 flex items-center gap-1">
              <Sparkles size={10} /> Foxy says
            </p>
            <p className="text-xs font-medium text-white/90 leading-snug">{dialogueText}</p>
          </div>
        </div>
      </div>

      {/* ======== RIGHT COLUMN ======== */}
      <div className="w-full xl:w-[340px] flex flex-col gap-4">

        {/* Wallet */}
        <div className="bg-slate-950/60 border border-white/[0.06] rounded-2xl p-4 flex justify-between items-center">
          <span className="text-[10px] text-white/40 uppercase tracking-wider font-bold">Wallet</span>
          <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl">
            <Star size={11} className="text-amber-400 fill-amber-400/30" />
            <span className="text-sm font-black text-amber-400">
              {coins} <span className="text-[10px] font-bold text-amber-400/60">Coins</span>
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2.5">
          <StatBar icon={Heart} label="Happy" value={pet.hap} colorClass="bg-gradient-to-r from-pink-500 to-rose-400" />
          <StatBar icon={Coffee} label="Fullness" value={pet.ful} colorClass="bg-gradient-to-r from-amber-500 to-orange-400" />
          <StatBar icon={Zap} label="Energy" value={pet.eng} colorClass="bg-gradient-to-r from-yellow-400 to-amber-300" />
          <StatBar icon={Moon} label="Rest" value={pet.rest ?? 65} colorClass="bg-gradient-to-r from-indigo-500 to-violet-400" />
        </div>

        {/* Interactions */}
        <div className="bg-slate-950/60 border border-white/[0.06] rounded-3xl p-4 space-y-3 flex-1">
          <h4 className="text-[9px] uppercase tracking-widest font-black text-white/35 border-b border-white/[0.05] pb-2">
            Interactions
          </h4>
          <div className="grid grid-cols-2 gap-2">
            
            {[
              { label: 'Feed',    sub: `10c`,   icon: Utensils,   color: 'text-amber-400',  hoverBorder: 'hover:border-amber-500/40',  handler: handleFeed,  disabled: coins < 10 || pet.stage < 3 },
              { label: 'Play',    sub: playCd > 0 ? `${playCd}s` : 'Free', icon: PlayCircle, color: 'text-pink-400',   hoverBorder: 'hover:border-pink-500/40',   handler: handlePlay,  disabled: playCd > 0 || pet.stage < 3 },
              { label: 'Nap',     sub: napCd > 0 ? `${napCd}s` : 'Free',   icon: Moon,       color: 'text-indigo-400', hoverBorder: 'hover:border-indigo-500/40', handler: handleNap,   disabled: napCd > 0 || pet.stage < 4 },
              { label: 'Treat',   sub: `25c`,   icon: Gift,       color: 'text-purple-400', hoverBorder: 'hover:border-purple-500/40', handler: handleTreat, disabled: coins < 25 || pet.stage < 5 },
              { label: 'Toy',  sub: toyCd > 0 ? `${toyCd}s` : '50c',   icon: Sparkles,   color: 'text-violet-400', hoverBorder: 'hover:border-violet-500/40', handler: handleToy,   disabled: coins < 50 || toyCd > 0 || pet.stage < 6 },
              { label: 'Brush',    sub: groomCd > 0 ? `${groomCd}s` : '15c', icon: Scissors, color: 'text-cyan-400',   hoverBorder: 'hover:border-cyan-500/40',   handler: handleGroom, disabled: coins < 15 || groomCd > 0 || pet.stage < 7 },
            ].map(({ label, sub, icon: Icon, color, hoverBorder, handler, disabled }) => (
              <button
                key={label}
                onClick={handler}
                disabled={disabled}
                className={`group py-2.5 rounded-xl bg-transparent disabled:opacity-25 disabled:cursor-not-allowed border border-white/10 ${hoverBorder} hover:bg-white/5 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer`}
              >
                <Icon size={14} className={`${color} opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all`} />
                <span className="text-[10px] font-bold text-white/70 group-hover:text-white leading-none">{label}</span>
                <span className="text-[8px] font-black text-white/30 uppercase tracking-wider">{sub}</span>
              </button>
            ))}

          </div>
        </div>

        {/* Evolution Progress */}
        <div className="bg-slate-950/60 border border-white/[0.06] rounded-3xl p-4 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[9px] uppercase tracking-widest font-black text-white/35">Evolution Path</span>
            {growthRemaining > 0 ? (
              <span className="text-[9px] font-black text-orange-400">{growthPercent.toFixed(1)}% · {growthRemaining} XP left</span>
            ) : (
              <span className="text-[9px] font-black text-yellow-400">MAX 🌟</span>
            )}
          </div>

          <div className="h-2 rounded-full bg-black/50 border border-white/5 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300"
              initial={{ width: 0 }}
              animate={{ width: `${growthPercent}%` }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          </div>

          <div className="flex justify-between px-0.5 pt-1">
            {EVOLUTION_STAGES.map((s) => {
              const isActive = s.stage <= pet.stage;
              const isCurrent = s.stage === pet.stage;
              return (
                <div key={s.stage} className="relative group cursor-help" title={`${s.name}: ${s.title}`}>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] transition-all shadow-md ${
                      isActive
                        ? `bg-gradient-to-br ${s.color} border border-white/20 text-slate-950`
                        : 'bg-white/5 border border-white/5 text-white/20'
                    }`}
                  >
                    {s.icon}
                  </div>
                  {isCurrent && (
                    <motion.div
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2.5, repeat: Infinity }}
                      className="absolute -inset-1 rounded-full border border-orange-400/50"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
    
      {/* Evolution Gallery Section */}
      <div className="bg-slate-950/60 border border-white/[0.06] rounded-3xl p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-white/[0.05] pb-3">
          <div>
            <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
              <Sparkles size={18} className="text-orange-400" />
              Evolution Gallery
            </h3>
            <p className="text-xs text-white/40">View and unlock all 10 stages of your companion's forms</p>
          </div>
          <div className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400">
            Stage {pet.stage} / 10 Unlocked
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {EVOLUTION_STAGES.map((s) => {
            const isUnlocked = s.stage <= pet.stage;
            const isCurrent = s.stage === pet.stage;
            return (
              <motion.div
                key={s.stage}
                whileHover={isUnlocked ? { scale: 1.03 } : {}}
                onClick={() => isUnlocked && setZoomedStage(s)}
                className={`relative p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-between text-center cursor-pointer ${
                  isCurrent
                    ? 'bg-gradient-to-b from-orange-500/20 to-amber-500/5 border-orange-500/50 shadow-[0_0_25px_rgba(249,115,22,0.15)] animate-[pulse_3s_infinite]'
                    : isUnlocked
                    ? 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.06] hover:border-white/20'
                    : 'bg-black/40 border-white/[0.03] opacity-50 cursor-not-allowed'
                }`}
              >
                {/* Stage Badge */}
                <span className={`absolute top-2 left-2 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                  isCurrent ? 'bg-orange-500 text-white' : 'bg-white/10 text-white/50'
                }`}>
                  St. {s.stage}
                </span>

                {/* Stage Icon/Symbol */}
                <span className="absolute top-2 right-2 text-[10px] opacity-70">
                  {s.icon}
                </span>

                {/* Form Image */}
                <div className="w-20 h-20 my-4 flex items-center justify-center relative">
                  <img
                    src={s.image}
                    alt={s.name}
                    className={`w-full h-full object-contain transition-all duration-500 ${
                      isUnlocked ? 'filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]' : 'filter grayscale contrast-125 brightness-50'
                    }`}
                  />
                  {!isUnlocked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-full backdrop-blur-[1px]">
                      <Moon size={16} className="text-white/40" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="space-y-1">
                  <h5 className={`text-xs font-black tracking-tight ${isCurrent ? 'text-orange-400' : 'text-white'}`}>
                    {s.name}
                  </h5>
                  <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest leading-none">
                    {s.title}
                  </p>
                  <div className="pt-2 text-[8px] font-medium text-white/40">
                    {isUnlocked ? (
                      <span className="text-emerald-400 font-bold">✓ Unlocked</span>
                    ) : (
                      <span>Req: {s.threshold} XP</span>
                    )}
                  </div>
                </div>

                {/* Highlight Ring for Current Form */}
                {isCurrent && (
                  <motion.div
                    animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.1, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="absolute -inset-0.5 rounded-2xl border-2 border-orange-500/30 pointer-events-none"
                  />
                )}
                {/* Frosted Glass Overlay for locked ones */}
                {!isUnlocked && (
                  <div className="absolute inset-0 bg-white/[0.02] backdrop-blur-[1px] rounded-2xl pointer-events-none" />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Detail Zoom Modal */}
        <AnimatePresence>
          {zoomedStage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md cursor-pointer pointer-events-auto"
              onClick={() => setZoomedStage(null)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                className="w-full max-w-md bg-[#0d1015] border border-white/10 rounded-3xl p-6 space-y-6 shadow-2xl relative cursor-default"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Close Button */}
                <button
                  onClick={() => setZoomedStage(null)}
                  className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors cursor-pointer"
                >
                  <Moon size={14} className="text-white" />
                </button>

                <div className="flex flex-col items-center text-center space-y-4">
                  <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-gradient-to-r ${zoomedStage.color} text-white`}>
                    Stage {zoomedStage.stage} • {zoomedStage.title}
                  </span>

                  {/* Huge Image Zoom */}
                  <div className="w-56 h-56 relative flex items-center justify-center bg-white/[0.02] border border-white/5 rounded-3xl p-4 overflow-hidden">
                    {/* Aura rings glow background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-transparent opacity-30" />
                    <motion.img
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                      src={zoomedStage.image}
                      alt={zoomedStage.name}
                      className="w-full h-full object-contain filter drop-shadow-[0_16px_32px_rgba(0,0,0,0.8)]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="text-xl font-black text-white tracking-tight flex items-center justify-center gap-1.5">
                      {zoomedStage.icon} {zoomedStage.name}
                    </h4>
                    <p className="text-xs text-white/50 px-4">
                      {zoomedStage.stage === 1 
                        ? "A mysterious glowing egg filled with untapped magic. Keep studying to help it hatch!"
                        : zoomedStage.stage === 2
                        ? "A newly hatched fox kit. Delicate, fluffy, and extremely curious about the world."
                        : zoomedStage.stage === 3
                        ? "Your loyal baby fox companion! It loves celebrating your wins and sleeping."
                        : `An evolved and highly sophisticated ${zoomedStage.name} form, possessing incredible aura energy.`}
                    </p>
                  </div>

                  <div className="w-full pt-4 border-t border-white/[0.06] flex justify-around text-center">
                    <div>
                      <p className="text-[10px] text-white/40 uppercase tracking-wider font-bold">XP Requirement</p>
                      <p className="text-sm font-black text-orange-400">{zoomedStage.threshold} XP</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/40 uppercase tracking-wider font-bold">Form Rarity</p>
                      <p className="text-sm font-black text-yellow-400">
                        {zoomedStage.stage <= 3 ? 'Common' : zoomedStage.stage <= 6 ? 'Rare' : zoomedStage.stage <= 9 ? 'Epic' : 'Legendary'}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
