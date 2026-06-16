export const heroData = {
  displayName: 'Alex Morgan',
  level: 12,
  title: 'Focused Scholar',
  rank: 'Gold III',
  streakDays: 14,
  totalXp: 8420,
  nextLevelXp: 9000,
  levelProgress: 84,
  xpInLevel: 420,
  xpForLevel: 1000,
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AlexMorgan',
  motivationalMessage:
    'You are 580 XP from level 13. One deep-focus sprint today could close the gap and evolve Ember.',
};

export const petData = {
  id: 'ember-fox',
  name: 'Ember',
  mood: 'happy',
  level: 12,
  xp: 8420,
  xpToNextLevel: 580,
  happiness: 78,
  energy: 65,
  fulfillment: 72,
  emoji: '🦊',
  imageUrl: '/assets/pets/pet_fox.png',
  evolutionStage: 3,
  evolutionLabel: 'Blaze Form',
  rank: 'Bonded Companion',
  motivationalMessage:
    'Ember senses your momentum — your 14-day streak is charging its neon core. Keep going!',
};

export const xpData = {
  current: 8420,
  level: 12,
  levelProgress: 84,
  xpToNextLevel: 580,
  weeklyGain: 1240,
  sources: [
    { id: 'focus', label: 'Focus sessions', amount: 520 },
    { id: 'tasks', label: 'Tasks completed', amount: 380 },
    { id: 'goals', label: 'Goals achieved', amount: 210 },
    { id: 'community', label: 'Community activity', amount: 130 },
  ],
};

export const analyticsData = {
  focusMinutesThisWeek: 1240,
  tasksCompletedThisWeek: 28,
  studyHoursThisMonth: 42,
  productivityScore: 87,
  weeklyFocus: [
    { day: 'Mon', minutes: 120 },
    { day: 'Tue', minutes: 95 },
    { day: 'Wed', minutes: 180 },
    { day: 'Thu', minutes: 140 },
    { day: 'Fri', minutes: 210 },
    { day: 'Sat', minutes: 165 },
    { day: 'Sun', minutes: 330 },
  ],
};

export const aiInsightsData = [
  {
    id: 'insight-1',
    type: 'tip',
    title: 'Peak focus window',
    message: 'You concentrate best between 9–11 AM. Schedule deep work then.',
  },
  {
    id: 'insight-2',
    type: 'warning',
    title: 'Streak at risk',
    message: 'No focus session logged today. A 25-minute session keeps your streak alive.',
  },
  {
    id: 'insight-3',
    type: 'celebration',
    title: 'Weekly record',
    message: 'You beat last week’s focus time by 18%.',
  },
];

export const achievementsData = [
  {
    id: 'ach-1',
    title: 'First Focus',
    description: 'Complete your first focus session',
    unlocked: true,
    unlockedAt: '2026-01-12',
    rarity: 'common',
  },
  {
    id: 'ach-2',
    title: 'Week Warrior',
    description: 'Maintain a 7-day streak',
    unlocked: true,
    unlockedAt: '2026-02-03',
    rarity: 'rare',
  },
  {
    id: 'ach-3',
    title: 'Century Club',
    description: 'Log 100 hours of focus time',
    unlocked: false,
    progress: 42,
    rarity: 'epic',
  },
];

export const timelineData = [
  {
    id: 'evt-1',
    type: 'xp',
    title: 'Earned 120 XP',
    description: 'Completed 2 focus sessions',
    timestamp: '2026-05-18T09:30:00',
  },
  {
    id: 'evt-2',
    type: 'achievement',
    title: 'Achievement unlocked',
    description: 'Week Warrior',
    timestamp: '2026-05-17T18:45:00',
  },
  {
    id: 'evt-3',
    type: 'level',
    title: 'Reached level 12',
    description: 'Pet companion grew stronger',
    timestamp: '2026-05-15T14:20:00',
  },
];

export const rewardsData = {
  coins: 1250,
  gems: 48,
  redeemable: [
    { id: 'reward-1', name: 'Focus theme pack', cost: 500, currency: 'coins' },
    { id: 'reward-2', name: 'Pet accessory: scarf', cost: 20, currency: 'gems' },
    { id: 'reward-3', name: 'XP boost (24h)', cost: 750, currency: 'coins' },
  ],
  claimed: [
    { id: 'claimed-1', name: 'Starter badge frame', claimedAt: '2026-04-20' },
  ],
};
