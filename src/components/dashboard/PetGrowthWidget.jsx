import React, { useState, useEffect, useRef } from 'react';
import { Heart, Zap, Coffee, Crown, Flame, Utensils, PlayCircle, AlertTriangle, Moon, Gift } from 'lucide-react';
import { useGamificationStore, EVOLUTION_STAGES, getStageForGrowth, getStageProgress } from '../../store/useGamificationStore';
import { motion, AnimatePresence } from 'framer-motion';
import { MOOD_FILTERS } from '../../constants/petConstants';

// Minimalist Stat bar helper
function StatBar({ label, value, color, warn }) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex items-center justify-between">
        <span className="text-[9px] uppercase tracking-wider font-bold text-white/50">{label}</span>
        <span className={`text-[9px] font-black ${warn ? 'text-red-400' : 'text-white/80'}`}>{value}%</span>
      </div>
      <div className="w-full h-0.5 bg-white/5 rounded-full overflow-visible relative">
        <motion.div
          className={`absolute top-0 bottom-0 left-0 rounded-full ${warn ? 'bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]' : color} shadow-[0_0_8px_currentColor]`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ type: 'spring', stiffness: 50 }}
        />
      </div>
    </div>
  );
}

export default function PetGrowthWidget() {
  const {
    pet, petName, coins, 
    feedPet, playWithPet, napPet, giveTreat,
    getPlayCooldownRemaining, getNapCooldownRemaining,
    setPetMood
  } = useGamificationStore();

  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTilt({
      x: (e.clientX - rect.left - rect.width / 2) / 2,
      y: (e.clientY - rect.top - rect.height / 2) / 2,
    });
  };
  const handleMouseLeave = () => { setTilt({ x: 0, y: 0 }); setIsHovering(false); };

  const stageInfo = getStageForGrowth(pet.growth);
  const growthPercent = getStageProgress(pet.growth);
  const petMood = pet.mood || 'happy';

  // Cooldowns
  const [playCd, setPlayCd] = useState(0);
  const [napCd, setNapCd] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setPlayCd(Math.ceil(getPlayCooldownRemaining() / 1000));
      setNapCd(Math.ceil(getNapCooldownRemaining() / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [getPlayCooldownRemaining, getNapCooldownRemaining]);

  // Feedback message state
  const [actionMsg, setActionMsg] = useState('');
  const showActionMsg = (msg) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(''), 3000);
  };

  const handleFeed = () => {
    if (coins < 10) { showActionMsg('Insufficient funds. 💳'); return; }
    if (pet.stage < 3) { showActionMsg('Stage 3 required. 🔒'); return; }
    feedPet();
    setPetMood('happy', 6000);
    showActionMsg('System Refueled! ⚡');
  };

  const handlePlay = () => {
    if (pet.stage < 3) { showActionMsg('Stage 3 required. 🔒'); return; }
    if (playCd > 0) { showActionMsg(`Cooldown: ${playCd}s ⏳`); return; }
    playWithPet();
    setPetMood('excited', 6000);
    showActionMsg('Morale Boosted! 📈');
  };

  const handleNap = () => {
    if (pet.stage < 4) { showActionMsg('Stage 4 required. 🔒'); return; }
    if (napCd > 0) { showActionMsg(`Cooldown: ${napCd}s ⏳`); return; }
    napPet();
    setPetMood('lazy', 6000);
    showActionMsg('Recovery Mode Initiated. 🔋');
  };

  const handleTreat = () => {
    if (coins < 25) { showActionMsg('Insufficient funds. 💳'); return; }
    if (pet.stage < 5) { showActionMsg('Stage 5 required. 🔒'); return; }
    giveTreat();
    setPetMood('love', 6000);
    showActionMsg('Premium Catalyst Deployed! 💎');
  };

  // Urgent stat pulse
  const isHapLow = pet.hap < 25;
  const isEngLow = pet.eng < 25;
  const isFulLow = pet.ful < 25;
  const isRestLow = (pet.rest ?? 65) < 25;
  const hasLowStats = isHapLow || isFulLow || isEngLow || isRestLow;

  const petImageSrc = '/assets/pet/onboarding/fox-greeting.png';
  const moodFilter = MOOD_FILTERS[petMood] || 'saturate(100%)';

  return (
    <div className="w-full h-full bg-slate-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-6 relative overflow-hidden flex flex-col group">
      {/* Subtle Gradient Glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />

      {/* Pulse if urgent */}
      {hasLowStats && (
        <motion.div animate={{ opacity: [0, 0.08, 0] }} transition={{ duration: 1.5, repeat: Infinity }} className="absolute inset-0 bg-red-500 pointer-events-none" />
      )}

      {/* Header */}
      <div className="relative z-10 flex justify-between items-start mb-2">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            {petName}
            <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full text-white/70">Lv {pet.stage}</span>
            {pet.stage >= 9 && <Crown size={12} className={pet.stage >= 10 ? 'text-yellow-400' : 'text-amber-400'} />}
          </h3>
          <p className="text-[10px] text-white/50 uppercase tracking-widest font-bold mt-1">Growth Companion</p>
        </div>
        <div className="flex items-center gap-2">
          {hasLowStats && <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 1 }}><AlertTriangle size={14} className="text-red-400" /></motion.div>}
          <div className={`p-2 rounded-xl ${['hungry','tired','exhausted','sad'].includes(petMood) ? 'bg-red-400/20' : 'bg-emerald-400/20'}`}>
            <Heart size={16} className={['hungry','tired','exhausted','sad'].includes(petMood) ? 'text-red-400' : 'text-emerald-400 animate-pulse'} />
          </div>
        </div>
      </div>

      {/* Pet Avatar */}
      <div className="flex-1 flex items-center justify-center relative z-10 my-4">
        <div
          className="relative w-48 h-48 flex items-center justify-center cursor-pointer group"
          onMouseMove={handleMouseMove} onMouseEnter={() => setIsHovering(true)} onMouseLeave={handleMouseLeave}
          onClick={() => { if (pet.stage >= 3) { setPetMood('love', 4000); showActionMsg('Loved! ❤️'); } }}
          style={{ perspective: 1000 }}
        >

          {/* Ambient Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400 to-cyan-400 rounded-full blur-[50px] opacity-20 group-hover:opacity-40 transition-all duration-500" />
          
          {/* Dynamic Ground Shadow */}
          <div 
            className="absolute -bottom-4 left-1/2 w-28 h-5 bg-black/60 rounded-[100%] blur-[6px] animate-shadow-pulse pointer-events-none" 
            style={{ transform: `rotateX(${-tilt.y}deg) rotateY(${tilt.x}deg) translateX(-50%) translateZ(-20px)`, transformStyle: 'preserve-3d' }} 
          />

          {/* Professional Monochrome XP Ring */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center -m-6" style={{ transform: `rotateX(${-tilt.y * 0.5}deg) rotateY(${tilt.x * 0.5}deg)`, transformStyle: 'preserve-3d' }}>
            <svg className="w-full h-full -rotate-90 opacity-60" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="46" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              <motion.circle 
                cx="50" cy="50" r="46" fill="transparent" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"
                strokeDasharray={289} strokeDashoffset={289 - (289 * growthPercent) / 100}
                strokeLinecap="round" transition={{ duration: 1, ease: "easeOut" }}
              />
            </svg>
          </div>

          {/* Orbiting Elements */}
          <div className="absolute w-full h-full animate-spin-slow pointer-events-none" style={{ animationDuration: '8s', transform: `rotateX(${-tilt.y}deg) rotateY(${tilt.x}deg) translateZ(40px)`, transformStyle: 'preserve-3d' }}>
            <div className={`absolute -top-2 left-1/2 w-2.5 h-2.5 rounded-full ${petMood === 'happy' ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]' : 'bg-white/50 shadow-[0_0_10px_rgba(255,255,255,0.8)]'}`} />
          </div>
          <div className="absolute w-full h-full animate-spin-slow-reverse pointer-events-none" style={{ animationDuration: '12s', transform: `rotateX(${-tilt.y}deg) rotateY(${tilt.x}deg) translateZ(-10px)`, transformStyle: 'preserve-3d' }}>
            <div className={`absolute -bottom-2 right-4 w-2 h-2 rounded-full ${petMood === 'sleepy' ? 'bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.8)]' : 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]'}`} />
          </div>

          {/* 3D Character Container */}
          <div 
            className="w-full h-full flex items-center justify-center relative z-10 transition-transform duration-200 ease-out animate-float-character"
            style={{ transform: `rotateX(${-tilt.y}deg) rotateY(${tilt.x}deg)`, transformStyle: 'preserve-3d' }}
          >
            {/* The Pet itself */}
            <span className="relative animate-breathe flex items-center justify-center w-full h-full" style={{ transform: `translateZ(40px) scale(${stageInfo.scale})` }}>
              <img 
                src={petImageSrc} 
                alt="Growgress Fox" 
                className="w-40 h-40 object-contain transition-transform duration-300 rounded-2xl"
                style={{ filter: `drop-shadow(0 15px 15px rgba(0,0,0,0.4)) drop-shadow(0 5px 5px rgba(0,0,0,0.2)) contrast(1.05) saturate(1.1) ${moodFilter}`, transition: 'filter 1s ease' }} 
              />
            </span>
          </div>

          <AnimatePresence>
            {actionMsg && (
              <motion.div initial={{ opacity: 0, y: 10, scale: 0.8 }} animate={{ opacity: 1, y: -20, scale: 1 }} exit={{ opacity: 0, y: -30, scale: 0.8 }} className="absolute -top-6 whitespace-nowrap bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-[10px] font-bold text-white shadow-xl z-30">
                {actionMsg}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Stats Bottom Area */}
      <div className="relative z-10 space-y-4 mt-auto">
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 px-2">
          <StatBar label="Happy" value={pet.hap} color="bg-white/60" warn={isHapLow} />
          <StatBar label="Full" value={pet.ful} color="bg-white/60" warn={isFulLow} />
          <StatBar label="Energy" value={pet.eng} color="bg-white/60" warn={isEngLow} />
          <StatBar label="Rest" value={pet.rest ?? 65} color="bg-white/60" warn={isRestLow} />
        </div>

        {/* Professional Minimal Action Buttons */}
        <div className="flex gap-2">
          <button onClick={handleFeed} disabled={coins<10} className="flex-1 border border-white/10 hover:bg-white/5 disabled:opacity-30 py-2 rounded-lg flex justify-center items-center transition-colors"><span className="text-[9px] uppercase tracking-widest font-bold text-white/70">Feed</span></button>
          <button onClick={handlePlay} disabled={playCd>0} className="flex-1 border border-white/10 hover:bg-white/5 disabled:opacity-30 py-2 rounded-lg flex justify-center items-center transition-colors"><span className="text-[9px] uppercase tracking-widest font-bold text-white/70">Play</span></button>
          <button onClick={handleNap} disabled={napCd>0} className="flex-1 border border-white/10 hover:bg-white/5 disabled:opacity-30 py-2 rounded-lg flex justify-center items-center transition-colors"><span className="text-[9px] uppercase tracking-widest font-bold text-white/70">Nap</span></button>
          <button onClick={handleTreat} disabled={coins<25} className="flex-1 border border-white/10 hover:bg-white/5 disabled:opacity-30 py-2 rounded-lg flex justify-center items-center transition-colors"><span className="text-[9px] uppercase tracking-widest font-bold text-white/70">Treat</span></button>
        </div>
      </div>
    </div>
  );
}
