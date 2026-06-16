// ═══════════════════════════════════════════════════════════════
// ─── SHARED PET CONSTANTS ────────────────────────────────────
// ═══════════════════════════════════════════════════════════════
// Single source of truth for pet visual configuration.
// Used by: PetCompanion, FoxPet, PetGrowthWidget

export const MOOD_FILTERS = {
  sad: 'grayscale(60%) brightness(85%)',
  lonely: 'grayscale(50%) brightness(85%)',
  lazy: 'sepia(30%) brightness(90%) blur(0.3px)',
  bored: 'sepia(30%) brightness(90%) blur(0.3px)',
  exhausted: 'grayscale(40%) sepia(20%) brightness(80%) blur(0.5px)',
  tired: 'grayscale(20%) sepia(10%) brightness(85%)',
  hungry: 'sepia(40%) saturate(120%) brightness(90%)',
  celebrating: 'saturate(140%) brightness(110%) drop-shadow(0 0 10px rgba(250,204,21,0.3))',
  excited: 'saturate(140%) brightness(110%)',
  playful: 'saturate(120%) brightness(105%)',
  love: 'saturate(120%) hue-rotate(-10deg) brightness(105%)',
  focused: 'contrast(115%) saturate(110%)',
  zen: 'contrast(110%) saturate(90%) brightness(105%)',
  thinking: 'contrast(105%) saturate(95%) brightness(95%)',
  curious: 'contrast(105%) saturate(110%)',
  happy: 'saturate(100%)',
  greeting: 'saturate(110%) brightness(105%)'
};

// Mood emoji + label for UI indicators
export const MOOD_INDICATORS = {
  happy:       { emoji: '😊', label: 'Happy',       color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' },
  sad:         { emoji: '😢', label: 'Sad',          color: 'text-blue-400',    bg: 'bg-blue-400/10',    border: 'border-blue-400/20' },
  lonely:      { emoji: '🥺', label: 'Lonely',       color: 'text-indigo-400',  bg: 'bg-indigo-400/10',  border: 'border-indigo-400/20' },
  lazy:        { emoji: '😴', label: 'Lazy',         color: 'text-amber-400',   bg: 'bg-amber-400/10',   border: 'border-amber-400/20' },
  bored:       { emoji: '😐', label: 'Bored',        color: 'text-gray-400',    bg: 'bg-gray-400/10',    border: 'border-gray-400/20' },
  exhausted:   { emoji: '😵', label: 'Exhausted',    color: 'text-gray-500',    bg: 'bg-gray-500/10',    border: 'border-gray-500/20' },
  tired:       { emoji: '😮‍💨', label: 'Tired',      color: 'text-slate-400',   bg: 'bg-slate-400/10',   border: 'border-slate-400/20' },
  hungry:      { emoji: '🍖', label: 'Hungry',       color: 'text-red-400',     bg: 'bg-red-400/10',     border: 'border-red-400/20' },
  celebrating: { emoji: '🎉', label: 'Celebrating',  color: 'text-yellow-400',  bg: 'bg-yellow-400/10',  border: 'border-yellow-400/20' },
  excited:     { emoji: '🤩', label: 'Excited',      color: 'text-orange-400',  bg: 'bg-orange-400/10',  border: 'border-orange-400/20' },
  playful:     { emoji: '🎮', label: 'Playful',      color: 'text-pink-400',    bg: 'bg-pink-400/10',    border: 'border-pink-400/20' },
  love:        { emoji: '❤️', label: 'Loved',        color: 'text-pink-400',    bg: 'bg-pink-400/10',    border: 'border-pink-400/20' },
  focused:     { emoji: '🎯', label: 'Focused',      color: 'text-blue-400',    bg: 'bg-blue-400/10',    border: 'border-blue-400/20' },
  zen:         { emoji: '🧘', label: 'Zen',          color: 'text-emerald-300', bg: 'bg-emerald-300/10', border: 'border-emerald-300/20' },
  thinking:    { emoji: '🤔', label: 'Thinking',     color: 'text-purple-400',  bg: 'bg-purple-400/10',  border: 'border-purple-400/20' },
  curious:     { emoji: '🧐', label: 'Curious',      color: 'text-sky-400',     bg: 'bg-sky-400/10',     border: 'border-sky-400/20' },
  greeting:    { emoji: '👋', label: 'Greeting',     color: 'text-orange-400',  bg: 'bg-orange-400/10',  border: 'border-orange-400/20' },
  sleepy:      { emoji: '💤', label: 'Sleepy',       color: 'text-indigo-400',  bg: 'bg-indigo-400/10',  border: 'border-indigo-400/20' },
};
