import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { syncStorage } from './syncStorage.js';
import apiClient from '../api/client.js';

export const PET_OPTIONS = [
  { id: 'shiba', name: 'Shiba Inu', emoji: '🐕', imageUrl: '/assets/pets/pet_shiba.png' },
  { id: 'fox', name: 'Fox', emoji: '🦊', imageUrl: '/assets/pet/onboarding/fox-greeting.png' },
  { id: 'owl', name: 'Study Owl', emoji: '🦉', imageUrl: '/assets/pets/pet_owl.png' },
  { id: 'cat', name: 'Lucky Cat', emoji: '🐱', imageUrl: '/assets/pets/pet_cat.png' },
  { id: 'dragon', name: 'Mini Dragon', emoji: '🐲', imageUrl: '/assets/pets/pet_dragon.png' },
  { id: 'raccoon', name: 'Rocket Raccoon', emoji: '🦝', imageUrl: '/assets/pets/pet_raccoon.jpg' }
];

export const ACCESSORIES_MAP = {
  'top-hat': { emoji: '🎩' },
  'crown': { emoji: '👑' },
  'glasses': { emoji: '👓' },
  'scarf': { emoji: '🧣' }
};

// ═══════════════════════════════════════════════════════════════
// ─── 10-STAGE EVOLUTION SYSTEM ───────────────────────────────
// Cumulative growth XP thresholds — growth never resets
// ═══════════════════════════════════════════════════════════════
export const EVOLUTION_STAGES = [
  { stage: 1,  name: 'Egg',            title: 'Dormant',     threshold: 0,      icon: '🥚', scale: 0.6,  auraRings: 0, particleCount: 0,  color: 'from-amber-300 to-orange-300',    glowColor: 'rgba(251,191,36,0.25)',  image: '/assets/pet/evolutions/stage1.png' },
  { stage: 2,  name: 'Newborn Kit',    title: 'Hatchling',   threshold: 500,    icon: '🐣', scale: 0.7,  auraRings: 0, particleCount: 2,  color: 'from-orange-300 to-amber-400',    glowColor: 'rgba(251,146,60,0.25)',  image: '/assets/pet/evolutions/stage2.png' },
  { stage: 3,  name: 'Baby Fox',       title: 'Beginner',    threshold: 1500,   icon: '🦊', scale: 0.8,  auraRings: 0, particleCount: 3,  color: 'from-orange-400 to-amber-500',    glowColor: 'rgba(251,146,60,0.3)',   image: '/assets/pet/evolutions/stage3.png' },
  { stage: 4,  name: 'Young Fox',      title: 'Apprentice',  threshold: 3500,   icon: '🦊', scale: 0.9,  auraRings: 1, particleCount: 4,  color: 'from-orange-500 to-red-400',      glowColor: 'rgba(239,68,68,0.3)',    image: '/assets/pet/evolutions/stage4.png' },
  { stage: 5,  name: 'Smart Fox',      title: 'Scholar',     threshold: 6000,   icon: '📚', scale: 1.0,  auraRings: 2, particleCount: 5,  color: 'from-amber-400 to-yellow-300',    glowColor: 'rgba(252,211,77,0.35)',  image: '/assets/pet/evolutions/stage5.png' },
  { stage: 6,  name: 'Wise Fox',       title: 'Master',      threshold: 9000,   icon: '🧠', scale: 1.05, auraRings: 3, particleCount: 6,  color: 'from-purple-400 to-indigo-400',   glowColor: 'rgba(167,139,250,0.35)', image: '/assets/pet/evolutions/stage6.png' },
  { stage: 7,  name: 'Fire Fox',       title: 'Warrior',     threshold: 13000,  icon: '🔥', scale: 1.1,  auraRings: 3, particleCount: 7,  color: 'from-red-500 to-orange-500',      glowColor: 'rgba(239,68,68,0.4)',    image: '/assets/pet/evolutions/stage7.png' },
  { stage: 8,  name: 'Storm Fox',      title: 'Titan',       threshold: 18000,  icon: '⚡', scale: 1.15, auraRings: 4, particleCount: 8,  color: 'from-blue-400 to-cyan-400',       glowColor: 'rgba(96,165,250,0.4)',    image: '/assets/pet/evolutions/stage8.png' },
  { stage: 9,  name: 'Royal Fox',      title: 'Sovereign',   threshold: 24000,  icon: '👑', scale: 1.2,  auraRings: 4, particleCount: 9,  color: 'from-yellow-400 to-amber-400',    glowColor: 'rgba(250,204,21,0.45)',  image: '/assets/pet/evolutions/stage9.png' },
  { stage: 10, name: 'Legendary Fox',  title: 'Legend',      threshold: 31000,  icon: '🌟', scale: 1.3,  auraRings: 5, particleCount: 12, color: 'from-yellow-300 to-orange-400',   glowColor: 'rgba(250,204,21,0.5)',   image: '/assets/pet/evolutions/stage10.png' },
];

/** Given cumulative growth XP, return the current stage object */
export function getStageForGrowth(totalGrowth) {
  let current = EVOLUTION_STAGES[0];
  for (const s of EVOLUTION_STAGES) {
    if (totalGrowth >= s.threshold) current = s;
    else break;
  }
  return current;
}

/** Progress 0–100 toward the NEXT stage */
export function getStageProgress(totalGrowth) {
  const current = getStageForGrowth(totalGrowth);
  const nextIdx = EVOLUTION_STAGES.findIndex(s => s.stage === current.stage) + 1;
  if (nextIdx >= EVOLUTION_STAGES.length) return 100; // max stage
  const next = EVOLUTION_STAGES[nextIdx];
  const range = next.threshold - current.threshold;
  const progress = totalGrowth - current.threshold;
  return Math.min(100, Math.max(0, (progress / range) * 100));
}

/** Growth XP needed for next stage */
export function getGrowthToNextStage(totalGrowth) {
  const current = getStageForGrowth(totalGrowth);
  const nextIdx = EVOLUTION_STAGES.findIndex(s => s.stage === current.stage) + 1;
  if (nextIdx >= EVOLUTION_STAGES.length) return 0;
  return EVOLUTION_STAGES[nextIdx].threshold - totalGrowth;
}

// ═══════════════════════════════════════════════════════════════
// ─── MOOD DERIVATION (Enhanced with 4 stats) ────────────────
// Priority: explicit override > stat-based auto mood
// ═══════════════════════════════════════════════════════════════
export function deriveMoodFromStats(hap, eng, ful, rest, lastXPGain) {
  const idleMinutes = (Date.now() - lastXPGain) / 60000;

  // Critical needs first
  if (hap < 15) return 'sad';
  if (rest < 15) return 'exhausted';
  if (ful < 20) return 'hungry';
  if (eng < 15) return 'tired';

  // Idle detection
  if (idleMinutes > 20) return 'lazy';
  if (idleMinutes > 10) return 'bored';

  // Positive states
  if (hap > 80 && eng > 70 && ful > 60) return 'excited';
  if (eng > 70 && hap > 50) return 'focused';
  if (hap > 60) return 'happy';
  if (idleMinutes > 5) return 'thinking';

  return 'happy';
}

// ─── Cooldowns ─────────────────────────────────────────────────
const PLAY_COOLDOWN_MS   = 60_000;
const PET_COOLDOWN_MS    = 3_000;
const NAP_COOLDOWN_MS    = 5 * 60_000;
const TOY_COOLDOWN_MS    = 5 * 60_000;
const GROOM_COOLDOWN_MS  = 3 * 60_000;

// Stat decay: every 10 minutes
const DECAY_INTERVAL_MS = 10 * 60_000;
const DECAY_AMOUNT = { hap: 2, eng: 1, ful: 2, rest: 1 };

// ═══════════════════════════════════════════════════════════════
// ─── STORE ───────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════
export const useGamificationStore = create(
  persist(
    (set, get) => ({
      // ─── Onboarding ──────────────────────────────────────────
      hasCompletedOnboarding: false,
      completeOnboarding: () => set({ hasCompletedOnboarding: true }),

      hasSeenTour: false,
      completeTour: () => set({ hasSeenTour: true }),

      // ─── Toast Bridge ─────────────────────────────────────────
      // Many methods in this store call get().addToast(). Delegate to useCommunityStore.
      addToast: (text, type = 'info') => {
        try {
          const { default: useCommunityStore } = require('./useCommunityStore.js');
          useCommunityStore.getState().addToast(text, type);
        } catch {
          console.warn('[GamificationStore] addToast fallback:', text);
        }
      },

      // ─── Economy ─────────────────────────────────────────────
      coins: 3500,
      xp: 450,
      streak: 12,
      productivityScore: 87,

      fetchEconomy: async () => {
        try {
          const res = await apiClient.get('/economy');
          if (res.data) {
            set({ coins: res.data.coins, xp: res.data.xp, streak: res.data.streak });
          }
        } catch (e) { console.error('Failed to fetch economy', e); }
      },

      // ─── Goals ───────────────────────────────────────────────
      goals: [],
      isGoalModalOpen: false,
      setGoalModalOpen: (isOpen) => set({ isGoalModalOpen: isOpen }),
      
      fetchGoals: async () => {
        try {
          const res = await apiClient.get('/goals');
          set({ goals: res.data });
        } catch (e) { console.error('Failed to fetch goals', e); }
      },
      addGoal: async (goal) => {
        try {
          const res = await apiClient.post('/goals', goal);
          set({ goals: [...get().goals, res.data] });
        } catch (e) { console.error('Failed to add goal', e); }
      },
      removeGoal: async (id) => {
        try {
          await apiClient.delete(`/goals/${id}`);
          set({ goals: get().goals.filter(g => g.id !== id) });
        } catch (e) { console.error('Failed to remove goal', e); }
      },

      // ─── Economy Actions ─────────────────────────────────────
      addCoins: (amount) => set({ coins: get().coins + amount }),
      removeCoins: (amount) => set({ coins: Math.max(0, get().coins - amount) }),
      addXp: (amount) => {
        const growthAmount = Math.min(50, Math.round(amount * 0.5));
        set({ xp: get().xp + amount });
        if (growthAmount > 0) get().updatePetGrowth(growthAmount);
      },
      removeXp: (amount) => set({ xp: Math.max(0, get().xp - amount) }),

      // ─── Audio ───────────────────────────────────────────────
      playChime: () => {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          [523, 659, 784].forEach((f, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain); gain.connect(ctx.destination);
            osc.frequency.value = f; osc.type = 'sine';
            gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.3);
            osc.start(ctx.currentTime + i * 0.12);
            osc.stop(ctx.currentTime + i * 0.12 + 0.3);
          });
        } catch {
          // ignore audio context failures
        }
      },

      playLevelUpChime: () => {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          [523, 659, 784, 1047].forEach((f, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain); gain.connect(ctx.destination);
            osc.frequency.value = f; osc.type = 'triangle';
            gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.15);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.5);
            osc.start(ctx.currentTime + i * 0.15);
            osc.stop(ctx.currentTime + i * 0.15 + 0.5);
          });
        } catch {
          // ignore audio context failures
        }
      },

      playBoopSound: () => {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain); gain.connect(ctx.destination);
          osc.frequency.value = 800; osc.type = 'sine';
          gain.gain.setValueAtTime(0.12, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.15);
        } catch {
          // ignore audio context failures
        }
      },

      playFeedSound: () => {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          [400, 500, 600].forEach((f, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain); gain.connect(ctx.destination);
            osc.frequency.value = f; osc.type = 'square';
            gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.12);
            osc.start(ctx.currentTime + i * 0.08);
            osc.stop(ctx.currentTime + i * 0.08 + 0.12);
          });
        } catch {
          // ignore audio context failures
        }
      },

      playEvolutionChime: () => {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain); gain.connect(ctx.destination);
            osc.frequency.value = f; osc.type = 'triangle';
            gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.6);
            osc.start(ctx.currentTime + i * 0.12);
            osc.stop(ctx.currentTime + i * 0.12 + 0.6);
          });
        } catch {
          // ignore audio context failures
        }
      },

      // ─── Storefront State ────────────────────────────────────
      cart: [],
      inventory: [],
      pet: {
        hap: 70,        // Happiness 0–100
        eng: 55,        // Energy 0–100
        ful: 40,        // Fullness 0–100
        rest: 65,       // Rest 0–100 (NEW)
        growth: 0,      // CUMULATIVE growth XP (never resets)
        stage: 1,       // Derived from growth, cached for quick access
        mood: 'happy',
        moodOverrideUntil: 0,
        lastInteraction: Date.now(),
        lastXPGain: Date.now(),
        lastDecay: Date.now(),
        lastPlayTime: 0,
        lastPetTime: 0,
        lastNapTime: 0,
        lastToyTime: 0,
        lastGroomTime: 0,
        // Emotional AI
        emotions: {
          joy: 60,
          trust: 40,
          anticipation: 30,
          surprise: 0,
        },
        // Memory
        totalInteractions: 0,
        totalFocusMinutes: 0,
        milestonesHit: [],
        createdAt: Date.now(),
        lastSessionDate: null,
        consecutiveDays: 0,
      },
      petName: 'Foxy',
      petId: 'fox',

      fetchPet: async () => {
        try {
          const res = await apiClient.get('/pet');
          if (res.data) {
            set({ pet: res.data.state, petId: res.data.petId, petName: res.data.petName });
          }
        } catch (e) { console.error('Failed to fetch pet', e); }
      },

      fetchInventory: async () => {
        try {
          const res = await apiClient.get('/store/inventory');
          set({ inventory: res.data });
        } catch (e) { console.error('Failed to fetch inventory', e); }
      },

      fetchEquipped: async () => {
        try {
          const res = await apiClient.get('/store/equip');
          const equipped = {};
          res.data.forEach(e => equipped[e.slot] = e.productId);
          set({ equippedAccessories: equipped });
        } catch (e) { console.error('Failed to fetch equipped', e); }
      },

      ownedPets: ['fox'],
      ownedThemes: ['default'],
      equippedAccessories: {},
      theme: 'default',
      category: 'all',
      lastEffect: null,

      // ─── Helper: recalc cached stage from growth ────────────
      _recalcStage: (petObj) => {
        const stageObj = getStageForGrowth(petObj.growth);
        return { ...petObj, stage: stageObj.stage };
      },

      // ─── Stat Decay ──────────────────────────────────────────
      tickStatDecay: () => set((state) => {
        const now = Date.now();
        const elapsed = now - (state.pet.lastDecay || now);
        const ticks = Math.floor(elapsed / DECAY_INTERVAL_MS);
        if (ticks <= 0) return state;

        const hap  = Math.max(0, state.pet.hap  - DECAY_AMOUNT.hap  * ticks);
        const eng  = Math.max(0, state.pet.eng  - DECAY_AMOUNT.eng  * ticks);
        const ful  = Math.max(0, state.pet.ful  - DECAY_AMOUNT.ful  * ticks);
        const rest = Math.max(0, (state.pet.rest ?? 65) - DECAY_AMOUNT.rest * ticks);

        const overrideActive = state.pet.moodOverrideUntil > now;
        const mood = overrideActive
          ? state.pet.mood
          : deriveMoodFromStats(hap, eng, ful, rest, state.pet.lastXPGain);

        return {
          pet: {
            ...state.pet,
            hap, eng, ful, rest, mood,
            lastDecay: state.pet.lastDecay + ticks * DECAY_INTERVAL_MS,
          }
        };
      }),

      recordGamePlay: async (gameId, score, coinsEarned) => {
        try {
          const res = await apiClient.post('/games/play', { gameId, score, coinsEarned });
          // The API returns the true amount of coins earned (handles daily limits)
          if (res.data.coinsEarned > 0) {
            get().addToast(`Earned ${res.data.coinsEarned} coins!`, 'success');
            set({ coins: res.data.totalCoins });
          } else {
            get().addToast('Daily arcade limit reached! No coins awarded.', 'info');
          }
        } catch (e) {
          console.error('Failed to record game play', e);
        }
      },

      // --- STORE / MARKETPLACE ACTIONS ---
      setCategory: (cat) => set({ currentCategory: cat }),
      addToCart: (product) => {
        set(state => {
          const ex = state.cart.find(c => c.p.id === product.id);
          if (ex) return { cart: state.cart.map(c => c.p.id === product.id ? { ...c, qty: c.qty + 1 } : c) };
          return { cart: [...state.cart, { p: product, qty: 1 }] };
        });
        get().playChime();
      },
      removeFromCart: (id) => set({ cart: get().cart.filter(c => c.p.id !== id) }),
      changeQty: (id, delta) => {
        set({ cart: get().cart.map(c => c.p.id === id ? { ...c, qty: Math.max(1, c.qty + delta) } : c) });
      },
      confirmPurchase: async () => {
        const { cart } = get();
        if (cart.length === 0) return;
        
        try {
          for (const item of cart) {
            await apiClient.post('/store/purchase', { productId: item.p.id, qty: item.qty });
          }
          await get().fetchInventory();
          const economyRes = await apiClient.get('/economy');
          set({ cart: [], coins: economyRes.data.coins });
          get().addToast('Purchase successful!', 'success');
          get().playChime();
        } catch (e) {
          get().addToast(e.response?.data?.error || 'Purchase failed', 'error');
        }
      },
      buyItem: async (product) => {
        try {
          const res = await apiClient.post('/store/purchase', { productId: product.id, qty: 1 });
          set({ coins: res.data.coinsRemaining });
          await get().fetchInventory();
          get().addToast(`Purchased ${product.name}!`, 'success');
          get().playChime();
        } catch (e) {
          get().addToast(e.response?.data?.error || 'Not enough coins!', 'error');
        }
      },
      useInventoryItem: (id) => {
        const { inventory, pet } = get();
        const item = inventory.find(i => i.id === id);
        if (!item || !item.qty) return;

        // Apply item effects based on type
        if (item.type === 'powerups') {
          set({ xp: get().xp + 100 });
          get().updatePetGrowth(20);
        }
        if (item.type === 'petcare') {
          // Pet care items have specific effects
          const effects = {
            'pc-kibble':   { ful: 25 },
            'pc-meal':     { ful: 50, hap: 10 },
            'pc-toy':      { hap: 20 },
            'pc-potion':   { eng: 40 },
            'pc-bed':      { rest: 50 },
            'pc-crystal':  { growthXP: 200 },
            'pc-elixir':   { growthXP: 1000 },
          };
          const fx = effects[item.id];
          if (fx) {
            const newPet = { ...pet };
            if (fx.ful) newPet.ful = Math.min(100, newPet.ful + fx.ful);
            if (fx.hap) newPet.hap = Math.min(100, newPet.hap + fx.hap);
            if (fx.eng) newPet.eng = Math.min(100, newPet.eng + fx.eng);
            if (fx.rest) newPet.rest = Math.min(100, (newPet.rest ?? 65) + fx.rest);
            set({ pet: newPet });
            if (fx.growthXP) get().updatePetGrowth(fx.growthXP);
          }
        }

        const newInv = inventory.map(i => i.id === id ? { ...i, qty: i.qty - 1 } : i).filter(i => i.qty > 0);
        set({ inventory: newInv });
        get().playChime();
      },
      useItem: (id) => { get().consumeInventoryItem(id); },

      // ═══════════════════════════════════════════════════════════
      // ─── PET GROWTH (Cumulative XP, 10 Stages) ────────────────
      // ═══════════════════════════════════════════════════════════
      updatePetGrowth: (amount) => set((state) => {
        const oldGrowth = state.pet.growth;
        const newGrowth = oldGrowth + amount;
        const oldStage = getStageForGrowth(oldGrowth);
        const newStage = getStageForGrowth(newGrowth);
        const evolved = newStage.stage > oldStage.stage;

        let newMilestones = [...(state.pet.milestonesHit || [])];
        if (evolved) {
          const milestoneId = `evolution-stage-${newStage.stage}`;
          if (!newMilestones.includes(milestoneId)) newMilestones.push(milestoneId);
          try { get().playEvolutionChime(); } catch {
            // ignore audio exception
          }
        }

        const now = Date.now();
        const newMood = evolved
          ? 'celebrating'
          : (state.pet.moodOverrideUntil > now
              ? state.pet.mood
              : deriveMoodFromStats(state.pet.hap, state.pet.eng, state.pet.ful, state.pet.rest ?? 65, now));

        return {
          pet: {
            ...state.pet,
            growth: newGrowth,
            stage: newStage.stage,
            mood: newMood,
            moodOverrideUntil: evolved ? now + 8000 : state.pet.moodOverrideUntil,
            lastXPGain: now,
            milestonesHit: newMilestones,
            emotions: {
              ...state.pet.emotions,
              joy: Math.min(100, (state.pet.emotions?.joy || 60) + (evolved ? 30 : 5)),
              surprise: Math.min(100, (state.pet.emotions?.surprise || 0) + (evolved ? 100 : 0)),
            },
          }
        };
      }),

      // ─── Mood Override ───────────────────────────────────────
      setPetMood: (mood, durationMs = 8000) => set((state) => ({
        pet: { ...state.pet, mood, moodOverrideUntil: Date.now() + durationMs }
      })),

      syncPetMood: () => set((state) => {
        const now = Date.now();
        if (state.pet.moodOverrideUntil > now) return state;
        const mood = deriveMoodFromStats(
          state.pet.hap, state.pet.eng, state.pet.ful, state.pet.rest ?? 65, state.pet.lastXPGain
        );
        if (mood === state.pet.mood) return state;
        return { pet: { ...state.pet, mood } };
      }),

      // ─── Last Interaction ────────────────────────────────────
      updateLastInteraction: () => set((state) => {
        const now = Date.now();
        const today = new Date().toDateString();
        const lastDate = state.pet.lastSessionDate;
        const isNewDay = lastDate !== today;
        const wasYesterday = lastDate && new Date(lastDate).getTime() > now - 172800000;
        const streakBonus = isNewDay && wasYesterday ? 50 : 0;

        return {
          streak: isNewDay && wasYesterday ? state.streak + 1 : (isNewDay && !wasYesterday ? 1 : state.streak),
          pet: {
            ...state.pet,
            lastInteraction: now,
            totalInteractions: (state.pet.totalInteractions || 0) + 1,
            lastSessionDate: today,
            consecutiveDays: isNewDay
              ? (wasYesterday ? (state.pet.consecutiveDays || 0) + 1 : 1)
              : (state.pet.consecutiveDays || 0),
            growth: state.pet.growth + streakBonus,
            stage: getStageForGrowth(state.pet.growth + streakBonus).stage,
            emotions: {
              ...state.pet.emotions,
              joy: Math.min(100, (state.pet.emotions?.joy || 60) + 2),
              trust: Math.min(100, (state.pet.emotions?.trust || 40) + (isNewDay ? 3 : 0.5)),
            },
          },
        };
      }),

      // ═══════════════════════════════════════════════════════════
      // ─── PET INTERACTIONS ─────────────────────────────────────
      // ═══════════════════════════════════════════════════════════

      // Pet (click) — +2 growth, +3 hap, 3s cooldown
      petThePet: () => set((state) => {
        const now = Date.now();
        if (now - (state.pet.lastPetTime || 0) < PET_COOLDOWN_MS) return state;
        const newGrowth = state.pet.growth + 2;
        return {
          pet: {
            ...state.pet,
            lastPetTime: now,
            lastInteraction: now,
            totalInteractions: (state.pet.totalInteractions || 0) + 1,
            growth: newGrowth,
            stage: getStageForGrowth(newGrowth).stage,
            hap: Math.min(100, state.pet.hap + 3),
            emotions: {
              ...state.pet.emotions,
              joy: Math.min(100, (state.pet.emotions?.joy || 60) + 3),
              trust: Math.min(100, (state.pet.emotions?.trust || 40) + 1),
            },
          }
        };
      }),

      // Feed — costs 10 coins, +8 growth, +25 ful, +10 hap, +5 eng
      feedPet: () => set((state) => {
        if (state.coins < 10) return state;
        const now = Date.now();
        const newFul = Math.min(100, state.pet.ful + 25);
        const newHap = Math.min(100, state.pet.hap + 10);
        const newEng = Math.min(100, state.pet.eng + 5);
        const newGrowth = state.pet.growth + 8;
        const mood = state.pet.moodOverrideUntil > now
          ? state.pet.mood
          : deriveMoodFromStats(newHap, newEng, newFul, state.pet.rest ?? 65, state.pet.lastXPGain);
        try { get().playFeedSound(); } catch {
          // ignore audio exception
        }
        return {
          coins: state.coins - 10,
          pet: {
            ...state.pet,
            ful: newFul, hap: newHap, eng: newEng,
            mood,
            growth: newGrowth,
            stage: getStageForGrowth(newGrowth).stage,
            lastInteraction: now,
            emotions: {
              ...state.pet.emotions,
              joy: Math.min(100, (state.pet.emotions?.joy || 60) + 10),
            },
          },
        };
      }),

      // Play — free, 60s cooldown, +10 growth, +12 hap, -8 eng
      playWithPet: () => set((state) => {
        const now = Date.now();
        if (now - (state.pet.lastPlayTime || 0) < PLAY_COOLDOWN_MS) return state;
        const newHap = Math.min(100, state.pet.hap + 12);
        const newEng = Math.max(0, state.pet.eng - 8);
        const newGrowth = state.pet.growth + 10;
        const mood = deriveMoodFromStats(newHap, newEng, state.pet.ful, state.pet.rest ?? 65, state.pet.lastXPGain);
        return {
          pet: {
            ...state.pet,
            hap: newHap, eng: newEng,
            growth: newGrowth,
            stage: getStageForGrowth(newGrowth).stage,
            lastPlayTime: now,
            mood, moodOverrideUntil: 0,
            emotions: {
              ...state.pet.emotions,
              joy: Math.min(100, (state.pet.emotions?.joy || 60) + 10),
              trust: Math.min(100, (state.pet.emotions?.trust || 40) + 2),
            },
          },
        };
      }),

      // Nap — free, 5 min cooldown, +20 rest, +5 eng, requires stage 4+
      napPet: () => set((state) => {
        const now = Date.now();
        if (state.pet.stage < 4) return state;
        if (now - (state.pet.lastNapTime || 0) < NAP_COOLDOWN_MS) return state;
        return {
          pet: {
            ...state.pet,
            rest: Math.min(100, (state.pet.rest ?? 65) + 20),
            eng: Math.min(100, state.pet.eng + 5),
            lastNapTime: now,
            lastInteraction: now,
          },
        };
      }),

      // Give Treat — 25 coins, +15 growth, +15 hap, +10 ful, requires stage 5+
      giveTreat: () => set((state) => {
        if (state.coins < 25 || state.pet.stage < 5) return state;
        const now = Date.now();
        const newGrowth = state.pet.growth + 15;
        try { get().playChime(); } catch {
          // ignore audio exception
        }
        return {
          coins: state.coins - 25,
          pet: {
            ...state.pet,
            hap: Math.min(100, state.pet.hap + 15),
            ful: Math.min(100, state.pet.ful + 10),
            growth: newGrowth,
            stage: getStageForGrowth(newGrowth).stage,
            lastInteraction: now,
            emotions: {
              ...state.pet.emotions,
              joy: Math.min(100, (state.pet.emotions?.joy || 60) + 15),
            },
          },
        };
      }),

      // Give Toy — 50 coins, 5 min cooldown, +25 growth, +20 hap, requires stage 6+
      giveToy: () => set((state) => {
        const now = Date.now();
        if (state.coins < 50 || state.pet.stage < 6) return state;
        if (now - (state.pet.lastToyTime || 0) < TOY_COOLDOWN_MS) return state;
        const newGrowth = state.pet.growth + 25;
        try { get().playChime(); } catch {
          // ignore audio exception
        }
        return {
          coins: state.coins - 50,
          pet: {
            ...state.pet,
            hap: Math.min(100, state.pet.hap + 20),
            growth: newGrowth,
            stage: getStageForGrowth(newGrowth).stage,
            lastToyTime: now,
            lastInteraction: now,
            emotions: {
              ...state.pet.emotions,
              joy: Math.min(100, (state.pet.emotions?.joy || 60) + 20),
              trust: Math.min(100, (state.pet.emotions?.trust || 40) + 3),
            },
          },
        };
      }),

      // Groom — 15 coins, 3 min cooldown, +10 growth, +10 hap, requires stage 7+
      groomPet: () => set((state) => {
        const now = Date.now();
        if (state.coins < 15 || state.pet.stage < 7) return state;
        if (now - (state.pet.lastGroomTime || 0) < GROOM_COOLDOWN_MS) return state;
        const newGrowth = state.pet.growth + 10;
        try { get().playChime(); } catch {
          // ignore audio exception
        }
        return {
          coins: state.coins - 15,
          pet: {
            ...state.pet,
            hap: Math.min(100, state.pet.hap + 10),
            growth: newGrowth,
            stage: getStageForGrowth(newGrowth).stage,
            lastGroomTime: now,
            lastInteraction: now,
          },
        };
      }),

      // ─── Cooldown Remaining Helpers ──────────────────────────
      getPlayCooldownRemaining: () => {
        const { pet } = get();
        return Math.max(0, PLAY_COOLDOWN_MS - (Date.now() - (pet.lastPlayTime || 0)));
      },
      getNapCooldownRemaining: () => {
        const { pet } = get();
        return Math.max(0, NAP_COOLDOWN_MS - (Date.now() - (pet.lastNapTime || 0)));
      },
      getToyCooldownRemaining: () => {
        const { pet } = get();
        return Math.max(0, TOY_COOLDOWN_MS - (Date.now() - (pet.lastToyTime || 0)));
      },
      getGroomCooldownRemaining: () => {
        const { pet } = get();
        return Math.max(0, GROOM_COOLDOWN_MS - (Date.now() - (pet.lastGroomTime || 0)));
      },

      // ─── Focus Minutes ───────────────────────────────────────
      addFocusMinutes: (minutes) => set((state) => {
        const growthGain = minutes * 3;
        const newGrowth = state.pet.growth + growthGain;
        const newEng = Math.min(100, state.pet.eng + Math.floor(minutes / 5));
        const newHap = Math.min(100, state.pet.hap + Math.floor(minutes / 10));
        const now = Date.now();
        const mood = deriveMoodFromStats(newHap, newEng, state.pet.ful, state.pet.rest ?? 65, now);
        return {
          pet: {
            ...state.pet,
            totalFocusMinutes: (state.pet.totalFocusMinutes || 0) + minutes,
            growth: newGrowth,
            stage: getStageForGrowth(newGrowth).stage,
            eng: newEng, hap: newHap,
            mood: state.pet.moodOverrideUntil > now ? state.pet.mood : mood,
            lastXPGain: now,
            lastInteraction: now,
            emotions: {
              ...state.pet.emotions,
              anticipation: Math.min(100, (state.pet.emotions?.anticipation || 30) + minutes),
              trust: Math.min(100, (state.pet.emotions?.trust || 40) + Math.floor(minutes / 3)),
            },
          },
        };
      }),

      // ─── Boost Stats (dev/admin) ─────────────────────────────
      boostPetStats: () => set((state) => ({
        pet: { ...state.pet, hap: 100, eng: 100, ful: 100, rest: 100, lastDecay: Date.now() }
      })),
    }),
    {
      name: 'growgress-gamification-store',
      storage: syncStorage,
    }
  )
);
