import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Heart, Moon, Zap, ChevronUp, ChevronDown, X, Star, TrendingUp, Flame, Crown, Utensils, PlayCircle, AlertTriangle, Gift, Pencil, Check } from 'lucide-react';
import { useGamificationStore, EVOLUTION_STAGES, getStageForGrowth, getStageProgress } from '../../store/useGamificationStore';
import { useStudyStore } from '../../store/useStudyStore';
import { useLocation } from 'react-router-dom';
import { MOOD_FILTERS } from '../../constants/petConstants';


const MOOD_VISUALS = {
  happy:       { glowColor: 'rgba(74,222,128,0.25)', dotColor: 'bg-green-400', overlayEffect: 'hearts' },
  focused:     { glowColor: 'rgba(96,165,250,0.25)', dotColor: 'bg-blue-400', overlayEffect: 'focus-rings' },
  lazy:        { glowColor: 'rgba(147,130,220,0.2)', dotColor: 'bg-amber-400', overlayEffect: 'zzz' },
  bored:       { glowColor: 'rgba(147,130,220,0.2)', dotColor: 'bg-gray-400', overlayEffect: 'zzz' },
  celebrating: { glowColor: 'rgba(250,204,21,0.3)',  dotColor: 'bg-yellow-400', overlayEffect: 'sparkles' },
  thinking:    { glowColor: 'rgba(192,132,252,0.2)', dotColor: 'bg-purple-400', overlayEffect: 'bubbles' },
  zen:         { glowColor: 'rgba(167,243,208,0.25)',dotColor: 'bg-emerald-300', overlayEffect: 'focus-rings' },
  excited:     { glowColor: 'rgba(251,146,60,0.3)',  dotColor: 'bg-orange-500', overlayEffect: 'sparkles' },
  tired:       { glowColor: 'rgba(156,163,175,0.2)', dotColor: 'bg-gray-400', overlayEffect: 'zzz' },
  exhausted:   { glowColor: 'rgba(156,163,175,0.4)', dotColor: 'bg-gray-600', overlayEffect: 'zzz' },
  hungry:      { glowColor: 'rgba(248,113,113,0.2)', dotColor: 'bg-red-400', overlayEffect: 'bubbles' },
  sad:         { glowColor: 'rgba(96,165,250,0.2)',  dotColor: 'bg-blue-300', overlayEffect: 'none' },
  playful:     { glowColor: 'rgba(244,114,182,0.3)', dotColor: 'bg-pink-400', overlayEffect: 'sparkles' },
  lonely:      { glowColor: 'rgba(167,139,250,0.2)', dotColor: 'bg-indigo-300', overlayEffect: 'none' },
  curious:     { glowColor: 'rgba(125,211,252,0.25)',dotColor: 'bg-sky-400', overlayEffect: 'bubbles' },
};


const getTimeGreeting = () => {
  const h = new Date().getHours();
  if (h < 6) return 'late-night'; if (h < 12) return 'morning';
  if (h < 17) return 'afternoon'; if (h < 21) return 'evening'; return 'night';
};

// ═══════════════════════════════════════════════════════════════
// ─── CONTEXTUAL DIALOGUE ENGINE ──────────────────────────────
// ═══════════════════════════════════════════════════════════════
const FOX_COMMENTS = {
  happy: ["Ready for a productive session? 🎯", "Let's smash our goals today!", "I believe in you! 🦊", "Today's going to be great! ✨", "Let's make today amazing! 🌟", "You've got this, partner! 💪"],
  happy: ["Operating at peak efficiency. 🎯", "All systems nominal. Ready to execute.", "Optimal focus maintained. ⚡", "Awaiting next directive. 📈", "Momentum established. Let's proceed. 🚀"],
  lazy: ["Cognitive fatigue detected. Recommend brief rest cycle. 🔋", "Energy conservation mode engaged.", "Performance metrics dropping. 📉", "Awaiting system recharge. ⏳"],
  bored: ["System idle. Awaiting next objective. 🎯", "Standing by for new tasks.", "Ready to deploy when you are. ⚡", "Workflow paused. Ready to resume."],
  exhausted: ["Critical energy depletion. Immediate recovery required. ⚠️", "Systems shutting down for maintenance...", "Operating below optimal parameters. 📉"],
  hungry: ["Energy reserves depleted. Refueling recommended for optimal focus. 🔋", "Caloric intake required to maintain performance. 🍎", "Nutrition protocol recommended.", "Fuel levels critical. ⚠️"],
  playful: ["Ready to execute strategic maneuvers. ⚡", "Morale high. Let's build momentum! 🎮", "Gamification protocols active.", "Awaiting tactical input. 🎯"],
  greeting: {
    morning: ["Good morning. Initializing daily objectives. ☀️", "System online. Ready for the day's tasks. 🌅", "Morning sync complete. Let's execute. 📊", "A new operational cycle begins. ✨"],
    afternoon: ["Good afternoon. Midday performance is optimal. 🌤️", "Midday sync. Maintaining strong workflow. 📊", "Reviewing afternoon objectives. 💪", "Sustaining momentum into the second half. ⚡"],
    evening: ["Evening protocol initiated. Let's finish strong. 🌆", "Reviewing daily output metrics. 📈", "Final push before system shutdown. 🌇", "Maximizing evening productivity window. 🔥"],
    night: ["Late operational hours detected. 🦉", "Maintaining focus outside standard parameters. 🌙", "Quiet hours activated. Deep work mode. 🔒", "Night cycle performance optimal. ⭐"],
    'late-night': ["Extended operational period. Monitoring fatigue levels. 💫", "Executing critical late-night tasks. ⚡", "The world sleeps, but progress continues. 📈", "Deep focus mode engaged. 🔥"],
  },
  // ─── PAGE-CONTEXT COMMENTS ──────────────────────────────
  pageContext: {
    '/store': ["Marketplace accessed. Consider investments that maximize workflow efficiency. 💼", "Reviewing available operational upgrades. 📊", "Asset acquisition mode. 💰"],
    '/community': ["Establishing network connections. 🤝", "Syncing with peer operational units. 🌐", "Collaborative protocols engaged. 💬"],
    '/study': ["Deep work session initiated. Distractions muted. 📚", "Knowledge acquisition protocol active. 🧠", "Focus systems engaged. ✨", "Optimizing for maximum retention. 💪"],
    '/growth-hub': ["Reviewing strategic assignments and deadlines. 📊", "Project management overview active. 🎯", "Organizing operational priorities. 🗂️"],
    '/dashboard': ["Mission Control online. All systems nominal. 🏠", "Reviewing global progress metrics. 📈", "Dashboard overview synchronized. ⚡"],
    '/progress': ["Analyzing historical performance data. 🌟", "Progress tracking active. Milestones reached. 📊", "Evaluating long-term growth metrics. 🏆"],
    '/profile': ["Reviewing operational profile and configurations. ⚙️", "Identity protocols synchronized. 🛡️", "Customizing user parameters. 🎨"],
  },
  // ─── FOCUS SESSION ENCOURAGEMENTS ──────────────────────
  focusEncouragements: [
    "Optimal focus parameters achieved. Keep executing. 💪",
    "Flow state engaged. Distractions neutralized. 🎯",
    "Deep work protocol functioning perfectly. 🔒",
    "Momentum is building. Do not break sequence. 🔥",
    "Performance metrics are exceptionally high. ⚡",
    "Every minute invested compounds our returns. ⏱️",
    "Exceptional operational discipline. 🌟",
    "Noise cancelled. Output maximized. 💎",
    "You are currently operating in the flow state. 🌊",
    "Productivity engine running at maximum capacity. ⚙️",
  ],
  // ─── TASK COMPLETION TRIGGERS ──────────────────────────
  taskComplete: [
    "Objective neutralized. Excellent execution. What's next? ⚡",
    "Task logged and verified. Moving to next priority. 📊",
    "Operational milestone achieved. 🎉",
    "Target acquired and completed. 🎯",
    "Exceptional workflow efficiency demonstrated. 📈",
    "Another objective cleared from the queue. ✨",
  ],
  // ─── STREAK MILESTONES ────────────────────────────────
  streakMilestones: {
    100: "100 DAYS! TRIPLE DIGITS! ABSOLUTE CHAMPION! 🌟🦊👑",
  },
  // ─── IDLE COMMENTS ─────────────────────────────────────
  idle: [
    "Hello? Anyone there? *pokes screen* 👀",
    "I'll just... sit here... alone... 🥺",
    "*taps paw* ...waiting... ⏳",
    "Is it nap time? Because I could nap... 😴",
  ],
  // ─── EVOLUTION CELEBRATIONS ────────────────────────────
  evolution: [
    "WOAH! I just evolved! Look at me! 🌟🔥",
    "I can feel the power! I've GROWN! ⚡✨",
    "NEW FORM UNLOCKED! Check me out! 🦊👑",
    "I'm evolving! This is incredible! 🎆🎇",
  ],
};

const getRandomComment = (mood) => {
  if (mood === 'greeting') {
    const pool = FOX_COMMENTS.greeting[getTimeGreeting()] || FOX_COMMENTS.greeting.morning;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const pool = FOX_COMMENTS[mood] || FOX_COMMENTS.happy;
  return pool[Math.floor(Math.random() * pool.length)];
};

const getPageComment = (pathname) => {
  const pool = FOX_COMMENTS.pageContext[pathname];
  if (!pool) return null;
  return pool[Math.floor(Math.random() * pool.length)];
};

const getRandomFocusEncouragement = () => {
  const pool = FOX_COMMENTS.focusEncouragements;
  return pool[Math.floor(Math.random() * pool.length)];
};

const getTaskCompleteComment = () => {
  const pool = FOX_COMMENTS.taskComplete;
  return pool[Math.floor(Math.random() * pool.length)];
};

const getStreakComment = (streakDays) => {
  const milestones = Object.keys(FOX_COMMENTS.streakMilestones).map(Number).sort((a, b) => b - a);
  for (const m of milestones) {
    if (streakDays >= m) return FOX_COMMENTS.streakMilestones[m];
  }
  return null;
};

const getIdleComment = () => {
  const pool = FOX_COMMENTS.idle;
  return pool[Math.floor(Math.random() * pool.length)];
};

const getEvolutionComment = () => {
  const pool = FOX_COMMENTS.evolution;
  return pool[Math.floor(Math.random() * pool.length)];
};

// ═══════════════════════════════════════════════════════════════
// ─── OVERLAY EFFECTS ─────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════
function ZzzOverlay() {
  return <div className="absolute -top-2 -right-1 z-30 pointer-events-none">{[0, 1, 2].map((i) => (<motion.span key={i} initial={{ opacity: 0, y: 0, x: 0, scale: 0.5 }} animate={{ opacity: [0, 1, 1, 0], y: [-5 - i * 8, -25 - i * 12], x: [2 + i * 4, 6 + i * 8], scale: [0.5 + i * 0.15, 0.8 + i * 0.2] }} transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.7, ease: 'easeOut' }} className="absolute text-blue-300/80 font-black" style={{ fontSize: `${10 + i * 3}px` }}>Z</motion.span>))}</div>;
}
function SparkleOverlay({ count = 6 }) {
  return <div className="absolute inset-0 z-30 pointer-events-none overflow-visible">{[...Array(count)].map((_, i) => (<motion.div key={i} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: [0, 1, 0.8, 0], scale: [0, 1.2, 0.8, 0], x: [0, Math.cos((i / count) * Math.PI * 2) * (40 + Math.random() * 20)], y: [0, Math.sin((i / count) * Math.PI * 2) * (40 + Math.random() * 20) - 10] }} transition={{ duration: 2 + Math.random(), repeat: Infinity, delay: i * 0.3, ease: 'easeOut' }} className="absolute top-1/2 left-1/2"><Star size={6 + Math.random() * 6} className="text-yellow-400 fill-yellow-400 drop-shadow-[0_0_4px_rgba(250,204,21,0.8)]" /></motion.div>))}</div>;
}
function HeartOverlay() {
  return <div className="absolute inset-0 z-30 pointer-events-none overflow-visible">{[0, 1, 2].map((i) => (<motion.div key={i} initial={{ opacity: 0, y: 0, scale: 0.3 }} animate={{ opacity: [0, 0.9, 0], y: [-10, -40 - i * 10], x: [-8 + i * 12, -5 + i * 15], scale: [0.3, 0.7, 0.4] }} transition={{ duration: 3, repeat: Infinity, delay: i * 1.2, ease: 'easeOut' }} className="absolute top-1/4 left-1/2"><Heart size={10} className="text-pink-400 fill-pink-400 drop-shadow-[0_0_6px_rgba(244,114,182,0.6)]" /></motion.div>))}</div>;
}
function FocusRingOverlay() {
  return <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center">{[0, 1].map((i) => (<motion.div key={i} initial={{ opacity: 0.3, scale: 0.8 }} animate={{ opacity: [0.15, 0.35, 0.15], scale: [0.85 + i * 0.15, 1.1 + i * 0.15, 0.85 + i * 0.15] }} transition={{ duration: 3 + i, repeat: Infinity, ease: 'easeInOut' }} className="absolute w-full h-full rounded-full border border-blue-400/30" />))}</div>;
}

function StageAuraRings({ stage, stageInfo }) {
  if (stage <= 1) return null;
  return <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center">{[...Array(stageInfo.auraRings)].map((_, i) => (<motion.div key={i} animate={{ rotate: i % 2 === 0 ? 360 : -360 }} transition={{ duration: 8 + i * 4, repeat: Infinity, ease: 'linear' }} className="absolute rounded-full border" style={{ width: `${110 + i * 20}%`, height: `${110 + i * 20}%`, borderColor: stageInfo.glowColor, opacity: 0.3 - i * 0.05 }} />))}</div>;
}

function InteractionBurst({ active }) {
  if (!active) return null;
  return <>{[...Array(8)].map((_, i) => (<motion.div key={i} initial={{ scale: 0, opacity: 1, x: 0, y: 0 }} animate={{ scale: [0, 1.2, 0], opacity: [1, 0.8, 0], x: Math.cos((i / 8) * Math.PI * 2) * 50, y: Math.sin((i / 8) * Math.PI * 2) * 50 - 15 }} transition={{ duration: 0.9, ease: 'easeOut' }} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30">{i % 4 === 0 ? <Heart size={10} className="text-pink-400 fill-pink-400" /> : i % 4 === 1 ? <Sparkles size={10} className="text-yellow-400" /> : <Star size={8} className="text-orange-400 fill-orange-400" />}</motion.div>))}</>;
}

// ═══════════════════════════════════════════════════════════════
// ─── EVOLUTION ANIMATION ─────────────────────────────────────
// ═══════════════════════════════════════════════════════════════
function EvolutionFlash({ active, onComplete }) {
  if (!active) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{ duration: 2, times: [0, 0.1, 0.7, 1] }}
      onAnimationComplete={onComplete}
      className="fixed inset-0 z-[150] pointer-events-none flex items-center justify-center"
    >
      {/* White flash */}
      <motion.div
        animate={{ opacity: [0, 0.8, 0], scale: [0.5, 3, 5] }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        className="absolute w-40 h-40 rounded-full bg-white blur-[60px]"
      />
      {/* Particle burst */}
      {[...Array(16)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0, opacity: 1 }}
          animate={{
            scale: [0, 1.5, 0],
            opacity: [1, 0.8, 0],
            x: Math.cos((i / 16) * Math.PI * 2) * (120 + Math.random() * 60),
            y: Math.sin((i / 16) * Math.PI * 2) * (120 + Math.random() * 60),
          }}
          transition={{ duration: 1.2 + Math.random() * 0.5, delay: 0.1 + Math.random() * 0.2, ease: 'easeOut' }}
          className="absolute"
        >
          {i % 3 === 0 ? (
            <Star size={12 + Math.random() * 8} className="text-yellow-400 fill-yellow-400" />
          ) : i % 3 === 1 ? (
            <Sparkles size={10 + Math.random() * 6} className="text-purple-400" />
          ) : (
            <Heart size={10 + Math.random() * 6} className="text-pink-400 fill-pink-400" />
          )}
        </motion.div>
      ))}
      {/* Stage text */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5, y: 20 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.2, 1, 0.8], y: [20, -30, -40, -60] }}
        transition={{ duration: 2, times: [0, 0.2, 0.7, 1] }}
        className="absolute text-center z-10"
      >
        <p className="text-3xl font-black text-white drop-shadow-[0_0_20px_rgba(250,204,21,0.8)]">
          ✨ EVOLVED! ✨
        </p>
      </motion.div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
// ─── PET NAME EDIT COMPONENT ────────────────────────────────
// ═══════════════════════════════════════════════════════════════
function PetNameEditor({ petName, onSave }) {
  const [isEditing, setIsEditing] = useState(false);
  const [nameValue, setNameValue] = useState(petName);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) inputRef.current.focus();
  }, [isEditing]);

  const handleSave = () => {
    const trimmed = nameValue.trim();
    if (trimmed && trimmed.length <= 20) {
      onSave(trimmed);
    } else {
      setNameValue(petName);
    }
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-1">
        <input
          ref={inputRef}
          value={nameValue}
          onChange={(e) => setNameValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') { setNameValue(petName); setIsEditing(false); } }}
          maxLength={20}
          className="bg-white/10 border border-white/20 rounded-lg px-2 py-0.5 text-sm font-black text-white outline-none focus:border-orange-400/50 w-24"
        />
        <button onClick={handleSave} className="p-1 bg-emerald-500/20 rounded-md hover:bg-emerald-500/30 transition-colors">
          <Check size={12} className="text-emerald-400" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 group cursor-pointer" onClick={() => setIsEditing(true)}>
      <h3 className="text-sm font-black text-white">{petName}</h3>
      <Pencil size={10} className="text-white/30 group-hover:text-white/60 transition-colors" />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// ─── MAIN COMPONENT ─────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════
export default function FoxPet() {
  const { 
    pet, petName, setPetMood, updateLastInteraction, xp, streak, coins, 
    petThePet, feedPet, playWithPet, napPet, giveTreat, giveToy, 
    getPlayCooldownRemaining, getNapCooldownRemaining, getToyCooldownRemaining, 
    tickStatDecay, syncPetMood, playBoopSound, playEvolutionChime
  } = useGamificationStore();
  const setPetName = useGamificationStore(s => s.setPetName);
  const { focusMode, tasks, driveAssets, customNotebooks } = useStudyStore();
  const location = useLocation();

  const [comment, setComment] = useState('');
  const [showComment, setShowComment] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [bounce, setBounce] = useState(false);
  const [showBurst, setShowBurst] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [xpFloats, setXpFloats] = useState([]);
  const [showEvolution, setShowEvolution] = useState(false);
  
  const [playCd, setPlayCd] = useState(0);
  const [napCd, setNapCd] = useState(0);
  const [toyCd, setToyCd] = useState(0);

  const prevGrowth = useRef(pet.growth);
  const prevStage = useRef(pet.stage);
  const prevStreak = useRef(streak);
  const prevPathname = useRef(location.pathname);
  const prevTaskCount = useRef(0);
  const focusEncouragementTimer = useRef(null);
  const randomEncouragementTimer = useRef(null);
  const speechBubbleTimer = useRef(null);
  
  const stageInfo = getStageForGrowth(pet.growth);
  const growthPercent = getStageProgress(pet.growth);
  const moodVisual = MOOD_VISUALS[pet.mood] || MOOD_VISUALS.happy;
  const moodFilter = MOOD_FILTERS[pet.mood] || 'saturate(100%)';

  // ─── Cooldown ticker ─────────────────────────────────────
  useEffect(() => {
    const cdInterval = setInterval(() => {
      setPlayCd(Math.ceil(getPlayCooldownRemaining() / 1000));
      setNapCd(Math.ceil(getNapCooldownRemaining() / 1000));
      setToyCd(Math.ceil(getToyCooldownRemaining() / 1000));
    }, 1000);
    return () => clearInterval(cdInterval);
  }, [getPlayCooldownRemaining, getNapCooldownRemaining, getToyCooldownRemaining]);

  // ─── Speech bubble helper ────────────────────────────────
  const showSpeechBubble = useCallback((mood, customMsg = null) => {
    if (speechBubbleTimer.current) clearTimeout(speechBubbleTimer.current);
    setComment(customMsg || getRandomComment(mood));
    setShowComment(true);
    speechBubbleTimer.current = setTimeout(() => setShowComment(false), 7000);
  }, []);

  // ─── XP Float effect ──────────────────────────────────────
  useEffect(() => {
    const diff = pet.growth - prevGrowth.current;
    if (diff > 0 && diff < 1000) setXpFloats(f => [...f, { id: Date.now(), value: diff }]);
    prevGrowth.current = pet.growth;
  }, [pet.growth]);

  // ═══════════════════════════════════════════════════════════
  // ─── EVOLUTION DETECTION ──────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (pet.stage > prevStage.current && prevStage.current > 0) {
      setShowEvolution(true);
      showSpeechBubble('celebrating', getEvolutionComment());
      try { playEvolutionChime(); } catch {}
    }
    prevStage.current = pet.stage;
  }, [pet.stage, showSpeechBubble, playEvolutionChime]);

  // ═══════════════════════════════════════════════════════════
  // ─── GREETING ON LOAD ─────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (!hasGreeted) {
      // Check for absence
      const lastSession = pet.lastSessionDate;
      const today = new Date().toDateString();
      const daysSinceLastSession = lastSession 
        ? Math.floor((Date.now() - new Date(lastSession).getTime()) / 86400000)
        : 0;

      let greetMsg;
      if (daysSinceLastSession >= 3) {
        greetMsg = "YOU'RE BACK! I missed you so much! 😭❤️";
      } else if (daysSinceLastSession >= 1) {
        greetMsg = "Welcome back! I was waiting for you! 🦊💕";
      } else {
        greetMsg = null; // Use default greeting
      }

      setTimeout(() => { 
        showSpeechBubble('greeting', greetMsg); 
        setHasGreeted(true); 
      }, 2000);
    }
  }, [hasGreeted, showSpeechBubble, pet.lastSessionDate]);

  // ═══════════════════════════════════════════════════════════
  // ─── PAGE CONTEXT COMMENTS ────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (location.pathname !== prevPathname.current) {
      prevPathname.current = location.pathname;
      const pageComment = getPageComment(location.pathname);
      if (pageComment && Math.random() < 0.6) {
        setTimeout(() => showSpeechBubble(pet.mood, pageComment), 1500);
      }
    }
  }, [location.pathname, showSpeechBubble, pet.mood]);

  // ═══════════════════════════════════════════════════════════
  // ─── STREAK MILESTONE DETECTION ───────────────────────────
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (streak > prevStreak.current) {
      const streakComment = getStreakComment(streak);
      if (streakComment) {
        setTimeout(() => showSpeechBubble('celebrating', streakComment), 3000);
      }
    }
    prevStreak.current = streak;
  }, [streak, showSpeechBubble]);

  // ═══════════════════════════════════════════════════════════
  // ─── TASK COMPLETION DETECTION ────────────────────────────
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    const completedCount = tasks?.filter(t => t.completed)?.length || 0;
    if (completedCount > prevTaskCount.current && prevTaskCount.current > 0) {
      showSpeechBubble('celebrating', getTaskCompleteComment());
    }
    prevTaskCount.current = completedCount;
  }, [tasks, showSpeechBubble]);

  // ═══════════════════════════════════════════════════════════
  // ─── FOCUS SESSION ENCOURAGEMENT (every 5 min) ────────────
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    if (focusMode.isRunning && !focusMode.isBreak) {
      focusEncouragementTimer.current = setInterval(() => {
        showSpeechBubble('focused', getRandomFocusEncouragement());
      }, 5 * 60 * 1000); // Every 5 minutes
    } else {
      if (focusEncouragementTimer.current) clearInterval(focusEncouragementTimer.current);
    }
    return () => { if (focusEncouragementTimer.current) clearInterval(focusEncouragementTimer.current); };
  }, [focusMode.isRunning, focusMode.isBreak, showSpeechBubble]);

  // ═══════════════════════════════════════════════════════════
  // ─── RANDOM ENCOURAGEMENT (15% chance every 45s) ──────────
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    randomEncouragementTimer.current = setInterval(() => {
      if (showComment) return; // Don't interrupt existing bubble
      if (Math.random() < 0.15) {
        // Check if idle
        const idleMs = Date.now() - (pet.lastInteraction || Date.now());
        if (idleMs > 20 * 60 * 1000) {
          showSpeechBubble('bored', getIdleComment());
        } else if (idleMs > 10 * 60 * 1000) {
          showSpeechBubble('curious', getIdleComment());
        } else {
          showSpeechBubble(pet.mood);
        }
      }
    }, 45000);
    return () => { if (randomEncouragementTimer.current) clearInterval(randomEncouragementTimer.current); };
  }, [showComment, pet.mood, pet.lastInteraction, showSpeechBubble]);

  // ─── Click handler ────────────────────────────────────────
  const handlePetClick = () => {
    playBoopSound();
    setBounce(true); setShowBurst(true);
    updateLastInteraction();
    petThePet();
    setPetMood('love', 4000);
    setTimeout(() => setBounce(false), 700);
    setTimeout(() => setShowBurst(false), 1000);
    showSpeechBubble('love');
  };

  const handleFeed = () => {
    if (coins < 10 || pet.stage < 3) return;
    feedPet();
    setPetMood('happy', 6000);
  };
  const handlePlay = () => {
    if (playCd > 0 || pet.stage < 3) return;
    playWithPet();
    setPetMood('excited', 6000);
  };
  const handleNap = () => {
    if (napCd > 0 || pet.stage < 4) return;
    napPet();
    setPetMood('lazy', 6000);
  };
  const handleTreat = () => {
    if (coins < 25 || pet.stage < 5) return;
    giveTreat();
    setPetMood('love', 6000);
  };

  const handlePetNameSave = (newName) => {
    if (setPetName) setPetName(newName);
  };

  const currentImg = '/assets/pet/onboarding/fox-greeting.png';
  
  if (['/', '/signin', '/signup'].includes(location.pathname)) return null;

  return (
    <>
      {/* Evolution flash overlay */}
      <EvolutionFlash active={showEvolution} onComplete={() => setShowEvolution(false)} />

      <div className="fixed bottom-6 right-6 z-[100] pointer-events-none select-none" style={{ width: 270, minHeight: 140 }}>
        <div className="absolute bottom-0 right-0 flex flex-col items-end gap-2">
          
          {isMinimized && (
            <motion.button
              initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
              onClick={() => setIsMinimized(false)}
              className="pointer-events-auto w-14 h-14 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-[0_0_20px_rgba(251,146,60,0.35)] relative cursor-pointer"
            >
              <span className="text-xl">🦊</span>
              {/* Thin progress ring on minimized orb */}
              <svg className="absolute inset-0 rotate-[-90deg] pointer-events-none" width="56" height="56">
                <circle cx="28" cy="28" r="25" fill="transparent" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
                <circle cx="28" cy="28" r="25" fill="transparent" stroke="#fb923c" strokeWidth="3" strokeDasharray={25*2*Math.PI} strokeDashoffset={(25*2*Math.PI) * (1 - growthPercent/100)} strokeLinecap="round" />
              </svg>
              {(pet.hap < 25 || pet.ful < 25 || pet.eng < 25 || (pet.rest ?? 65) < 25) && (
                <span className="absolute -top-1 -left-1 w-4 h-4 bg-red-500 rounded-full border-2 border-black flex items-center justify-center animate-pulse"><AlertTriangle size={8} className="text-white"/></span>
              )}
            </motion.button>
          )}

          {!isMinimized && (
            <motion.div className="flex flex-col items-end gap-2 pointer-events-none">
              <AnimatePresence>
                {isExpanded && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="pointer-events-auto w-64 bg-[#0e1115]/40 backdrop-blur-2xl border border-white/10 rounded-2xl overflow-hidden mb-2 shadow-2xl">
                    <div className="p-4 relative overflow-hidden">
                      <div className={`absolute inset-0 bg-gradient-to-r ${stageInfo.color} opacity-25 pointer-events-none`} />
                      <div className="relative z-10 flex items-center justify-between">
                        <div>
                          <PetNameEditor petName={petName} onSave={handlePetNameSave} />
                          <p className="text-[10px] font-bold text-white/80 uppercase">Lv.{stageInfo.stage} • {stageInfo.title}</p>
                        </div>
                        <button onClick={() => setIsExpanded(false)} className="p-1 bg-black/20 rounded-lg"><X size={14} className="text-white" /></button>
                      </div>
                    </div>

                    <div className="p-3 space-y-3">
                      <div className="grid grid-cols-3 gap-1.5">
                        <div className="bg-white/5 rounded-xl p-2 text-center"><Zap size={12} className="text-emerald-400 mx-auto" /><p className="text-[11px] font-black text-white">{xp}</p><p className="text-[8px] text-white/40">XP</p></div>
                        <div className="bg-white/5 rounded-xl p-2 text-center"><Star size={12} className="text-amber-400 mx-auto" /><p className="text-[11px] font-black text-white">{coins}</p><p className="text-[8px] text-white/40">Coins</p></div>
                        <div className="bg-white/5 rounded-xl p-2 text-center"><Flame size={12} className="text-orange-400 mx-auto" /><p className="text-[11px] font-black text-white">{streak}d</p><p className="text-[8px] text-white/40">Streak</p></div>
                      </div>

                      <div className="space-y-1.5">
                        {[
                          { l: 'Happy', v: pet.hap, c: 'bg-pink-500' },
                          { l: 'Energy', v: pet.eng, c: 'bg-yellow-400' },
                          { l: 'Full', v: pet.ful, c: 'bg-amber-500' },
                          { l: 'Rest', v: pet.rest ?? 65, c: 'bg-indigo-400' }
                        ].map(({ l, v, c }) => (
                          <div key={l}>
                            <div className="flex justify-between mb-0.5"><span className="text-[8px] font-bold text-white/40 uppercase">{l}</span><span className="text-[8px] font-black text-white/50">{v}%</span></div>
                            <div className="w-full h-[2px] bg-white/5 rounded-full shadow-[inset_0_1px_1px_rgba(0,0,0,0.5)]"><div className={`h-full rounded-full ${c} transition-all duration-500`} style={{ width: `${v}%`, boxShadow: '0 0 5px currentColor' }} /></div>
                          </div>
                        ))}
                      </div>

                      {/* Evolution progress */}
                      <div className="bg-white/5 rounded-xl p-2.5">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-[8px] font-bold text-white/40 uppercase">Next Evolution</span>
                          <span className="text-[9px] font-black text-orange-400">{growthPercent.toFixed(0)}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                          <motion.div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400" animate={{ width: `${growthPercent}%` }} transition={{ type: 'spring', stiffness: 50 }} />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 mt-2">
                        <button onClick={handleFeed} disabled={coins < 10 || pet.stage < 3} className="py-2 rounded-xl text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 disabled:opacity-50 flex items-center justify-center gap-1.5 transition-colors"><Utensils size={11} /> Feed</button>
                        <button onClick={handlePlay} disabled={playCd > 0 || pet.stage < 3} className="py-2 rounded-xl text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 disabled:opacity-50 flex items-center justify-center gap-1.5 transition-colors"><PlayCircle size={11} /> {playCd > 0 ? `${playCd}s` : 'Play'}</button>
                        <button onClick={handleNap} disabled={napCd > 0 || pet.stage < 4} className="py-2 rounded-xl text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 disabled:opacity-50 flex items-center justify-center gap-1.5 transition-colors"><Moon size={11} /> {napCd > 0 ? `${napCd}s` : 'Nap'}</button>
                        <button onClick={handleTreat} disabled={coins < 25 || pet.stage < 5} className="py-2 rounded-xl text-[10px] font-black uppercase bg-white/5 hover:bg-white/10 disabled:opacity-50 flex items-center justify-center gap-1.5 transition-colors"><Gift size={11} /> Treat</button>
                      </div>

                      {/* 10-stage evolution path */}
                      <div className="flex items-center justify-between px-0.5 pt-1">
                        {EVOLUTION_STAGES.map(s => {
                          const isActive = s.stage <= pet.stage;
                          const isCurrent = s.stage === pet.stage;
                          return (
                            <div key={s.stage} className="relative flex items-center justify-center">
                              <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[5px] transition-all ${isActive ? `bg-gradient-to-br ${s.color} ring-1 ring-white/20` : 'bg-white/5'}`}>{s.icon}</div>
                              {isCurrent && <motion.div animate={{ scale: [1,1.5,1], opacity: [0.5,0,0.5] }} transition={{ duration: 2, repeat: Infinity }} className="absolute -inset-0.5 rounded-full border border-orange-400/50" />}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-row-reverse items-end gap-3 pointer-events-auto relative">
                <div className="relative w-32 h-32 flex items-center justify-center" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setTilt({ x: ((e.clientX - r.left)/r.width - 0.5)*20, y: ((e.clientY - r.top)/r.height - 0.5)*-20 }); }} onMouseLeave={() => setTilt({x:0, y:0})} style={{ perspective: 800 }}>

                  <AnimatePresence>
                    {showComment && (
                      <motion.div initial={{ opacity: 0, scale: 0.7, y: 10, x: 10 }} animate={{ opacity: 1, scale: 1, y: 0, x: 0 }} exit={{ opacity: 0, scale: 0.7, y: 10 }} className="absolute bottom-full right-14 mb-8 w-52 z-30 pointer-events-none">
                        <div className="relative bg-[#0e1115]/40 backdrop-blur-2xl border border-white/15 rounded-2xl p-3 shadow-2xl">
                          <p className="text-[11px] text-white/90 font-medium">{comment}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* XP float animations */}
                  <AnimatePresence>
                    {xpFloats.map(f => (
                      <motion.div
                        key={f.id}
                        initial={{ opacity: 1, y: 0, x: 0 }}
                        animate={{ opacity: 0, y: -40, x: Math.random() * 20 - 10 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.5, ease: 'easeOut' }}
                        onAnimationComplete={() => setXpFloats(prev => prev.filter(x => x.id !== f.id))}
                        className="absolute top-0 left-1/2 -translate-x-1/2 pointer-events-none z-40"
                      >
                        <span className="text-[10px] font-black text-emerald-400 drop-shadow-[0_0_4px_rgba(16,185,129,0.6)]">+{f.value}</span>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  <InteractionBurst active={showBurst} />

                  <motion.div animate={bounce ? { y: [0,-22,0,-10,0], rotate: [0,-6,6,-3,0] } : { y: [0,-4,0] }} transition={bounce ? { duration: 0.7 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }} onClick={handlePetClick} className="relative w-24 h-24 cursor-pointer select-none z-10" style={{ transform:`rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)` }}>

                    <motion.div className="relative w-full h-full z-10" animate={{ y: ['lazy', 'exhausted', 'tired'].includes(pet.mood) ? [0, 2, 0] : [0, -5, 0], scale: ['lazy', 'exhausted'].includes(pet.mood) ? [1, 1.05, 1] : 1 }} transition={{ duration: ['lazy', 'exhausted'].includes(pet.mood) ? 5 : 3, repeat: Infinity, ease: 'easeInOut' }}>
                      <img src={currentImg} alt="Pet" className="w-full h-full object-contain" style={{ filter: `drop-shadow(0 15px 15px rgba(0,0,0,0.4)) drop-shadow(0 5px 5px rgba(0,0,0,0.2)) contrast(1.05) saturate(1.1) ${moodFilter} url(#remove-checkerboard) scale(${stageInfo.scale})`, transition: 'filter 1s ease' }} />
                    </motion.div>

                    {/* Mood overlay effects */}
                    {moodVisual.overlayEffect === 'zzz' && <ZzzOverlay />}
                    {moodVisual.overlayEffect === 'sparkles' && <SparkleOverlay count={stageInfo.particleCount || 6} />}
                    {moodVisual.overlayEffect === 'hearts' && <HeartOverlay />}
                    {moodVisual.overlayEffect === 'focus-rings' && <FocusRingOverlay />}

                  </motion.div>
                </div>

                <div className="flex flex-col gap-1.5 mb-2 items-end">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-white/80">{petName}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md bg-gradient-to-r ${stageInfo.color} text-white`}>Lv.{pet.stage}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => setIsExpanded(!isExpanded)} className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold bg-white/5 hover:bg-white/10 rounded-lg text-white/70 transition-all">Stats</button>
                    <button onClick={() => setIsMinimized(true)} className="px-2.5 py-1 text-[10px] font-bold bg-white/5 hover:bg-white/10 rounded-lg text-white/40 transition-all">Hide</button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}
