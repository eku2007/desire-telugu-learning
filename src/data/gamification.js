// Gamification constants: Levels, Avatars, Achievements & Daily Missions

export const AVATARS = [
  { id: 'cyber-owl', emoji: '🦉', label: 'Night Owl', ring: '#a855f7' },
  { id: 'neon-fox', emoji: '🦊', label: 'Swift Fox', ring: '#ec4899' },
  { id: 'star-dragon', emoji: '🐉', label: 'Storm Dragon', ring: '#22d3ee' },
  { id: 'lotus-mage', emoji: '🪷', label: 'Lotus Mage', ring: '#c084fc' },
  { id: 'thunder-tiger', emoji: '🐯', label: 'Royal Tiger', ring: '#fb923c' },
  { id: 'crown-knight', emoji: '👑', label: 'Hero Knight', ring: '#fbbf24' },
];

export const MAX_HEARTS = 5;
export const HEART_REFILL_COST = 35;

export function getLevelInfo(xp = 0) {
  let level = 1;
  let threshold = 100;
  let remaining = xp;
  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = Math.round(threshold * 1.28);
  }
  return {
    level,
    currentXP: remaining,
    nextLevelXP: threshold,
    progressPercent: Math.min(100, Math.round((remaining / threshold) * 100)),
  };
}

export const ACHIEVEMENTS = [
  {
    id: 'first-step',
    title: 'First Spark',
    description: 'Complete your very first Telugu lesson.',
    icon: '⚡',
    rarity: 'Common',
    coinReward: 25,
    check: (s) => s.completedLessons.length >= 1,
  },
  {
    id: 'world1-clear',
    title: 'Newbie Conqueror',
    description: 'Defeat the Dawn Gatekeeper in World 1.',
    icon: '🛡️',
    rarity: 'Rare',
    coinReward: 50,
    check: (s) => s.defeatedBosses.includes('world-1'),
  },
  {
    id: 'streak-3',
    title: 'Flame Keeper',
    description: 'Reach a 3-day learning streak.',
    icon: '🔥',
    rarity: 'Rare',
    coinReward: 60,
    check: (s) => s.streak >= 3,
  },
  {
    id: 'xp-500',
    title: 'Neon Scholar',
    description: 'Earn 500 total XP across lessons and games.',
    icon: '💎',
    rarity: 'Epic',
    coinReward: 80,
    check: (s) => s.xp >= 500,
  },
  {
    id: 'game-master',
    title: 'Arcade Challenger',
    description: 'Finish 5 interactive games or quizzes.',
    icon: '🎮',
    rarity: 'Rare',
    coinReward: 50,
    check: (s) => (s.gamesPlayed || 0) >= 5,
  },
  {
    id: 'vocab-25',
    title: 'Word Collector',
    description: 'Unlock 25+ Telugu vocabulary words.',
    icon: '📚',
    rarity: 'Epic',
    coinReward: 75,
    check: (s) => s.masteredVocab.length >= 25,
  },
  {
    id: 'speaker-3',
    title: 'Voice of Telugu',
    description: 'Complete 3 speaking or conversation quests.',
    icon: '🎙️',
    rarity: 'Epic',
    coinReward: 75,
    check: (s) => (s.completedQuests.length + (s.speakingPracticed || 0)) >= 3,
  },
  {
    id: 'hero-crown',
    title: 'Telugu Hero',
    description: 'Defeat the Grand Telugu Hero Trial in World 7.',
    icon: '👑',
    rarity: 'Legendary',
    coinReward: 250,
    check: (s) => s.defeatedBosses.includes('world-7'),
  },
];

export const DAILY_MISSIONS = [
  {
    id: 'mission-lesson',
    title: 'Complete 1 Lesson',
    target: 1,
    metric: 'todayLessons',
    coinReward: 25,
    xpReward: 20,
    icon: '📖',
  },
  {
    id: 'mission-game',
    title: 'Play 2 Games',
    target: 2,
    metric: 'todayGames',
    coinReward: 30,
    xpReward: 25,
    icon: '🎮',
  },
  {
    id: 'mission-xp',
    title: 'Earn 80 XP Today',
    target: 80,
    metric: 'todayXP',
    coinReward: 40,
    xpReward: 30,
    icon: '⭐',
  },
];
