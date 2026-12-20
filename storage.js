import { MAX_HEARTS } from '../data/gamification';

const STORAGE_KEY = 'desire_telugu_state_v1';
const ACCOUNTS_KEY = 'desire_telugu_accounts_v1';

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createInitialState() {
  return {
    onboarded: false,
    authMode: 'guest', // 'guest' | 'local'
    profile: {
      name: 'Explorer',
      email: '',
      avatar: 'cyber-owl',
      goalMinutes: 10,
      dailyFocus: 'Speaking & Conversation',
      joinedAt: new Date().toISOString(),
    },
    xp: 0,
    coins: 50,
    hearts: MAX_HEARTS,
    heartsUpdatedAt: Date.now(),
    streak: 1,
    longestStreak: 1,
    lastActiveDate: getTodayKey(),
    completedLessons: [],
    defeatedBosses: [],
    completedQuests: [],
    masteredVocab: [],
    reviewQueue: {}, // { vocabId: { box: 1..4, misses: 0, lastSeen: timestamp } }
    unlockedAchievements: [],
    claimedMissions: [], // e.g. ["2026-12-21:mission-lesson"]
    dailyStats: {
      date: getTodayKey(),
      todayLessons: 0,
      todayGames: 0,
      todayXP: 0,
    },
    gamesPlayed: 0,
    speakingPracticed: 0,
    settings: {
      showRoman: true,
      showHinglish: true,
      sfxEnabled: true,
      speechRate: 0.85,
      autoSpeak: false,
    },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const base = createInitialState();
    const merged = {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) },
      dailyStats: { ...base.dailyStats, ...(parsed.dailyStats || {}) },
    };

    // Reset daily counters on a new calendar day & refresh streak status
    const today = getTodayKey();
    if (merged.dailyStats.date !== today) {
      merged.dailyStats = {
        date: today,
        todayLessons: 0,
        todayGames: 0,
        todayXP: 0,
      };
      const yesterday = getYesterdayKey();
      if (merged.lastActiveDate && merged.lastActiveDate !== today && merged.lastActiveDate !== yesterday) {
        merged.streak = 0;
      }
    }
    return merged;
  } catch {
    return createInitialState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

// Local offline account registry (never stores real cloud secrets)
export function loadAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveAccount(account) {
  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.email.toLowerCase() === account.email.toLowerCase());
  if (idx >= 0) accounts[idx] = account;
  else accounts.push(account);
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function findAccount(email) {
  const accounts = loadAccounts();
  return accounts.find((a) => a.email.toLowerCase() === email.toLowerCase()) || null;
}
