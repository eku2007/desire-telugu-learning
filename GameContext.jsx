import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  createInitialState,
  loadState,
  saveState,
  getTodayKey,
  getYesterdayKey,
  saveAccount,
  findAccount,
} from '../services/storage';
import {
  ACHIEVEMENTS,
  DAILY_MISSIONS,
  HEART_REFILL_COST,
  MAX_HEARTS,
  getLevelInfo,
} from '../data/gamification';
import { ALL_VOCAB } from '../data/curriculum';
import { playSfx } from '../services/audio';

const GameContext = createContext(null);

const HEART_REGEN_MS = 1000 * 60 * 15; // 1 heart regenerates every 15 minutes

export function GameProvider({ children }) {
  const [state, setState] = useState(() => loadState());
  const [toasts, setToasts] = useState([]);
  const [levelUpModal, setLevelUpModal] = useState(null);

  // Persist every state change to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Auto heart regeneration timer
  useEffect(() => {
    const interval = setInterval(() => {
      setState((prev) => {
        if (prev.hearts >= MAX_HEARTS) return prev;
        const elapsed = Date.now() - (prev.heartsUpdatedAt || Date.now());
        if (elapsed >= HEART_REGEN_MS) {
          const gained = Math.floor(elapsed / HEART_REGEN_MS);
          return {
            ...prev,
            hearts: Math.min(MAX_HEARTS, prev.hearts + gained),
            heartsUpdatedAt: Date.now(),
          };
        }
        return prev;
      });
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const pushToast = useCallback((toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // Touch daily streak & daily counters helper
  const withActiveDay = useCallback((prev, extraXP = 0, extraLessons = 0, extraGames = 0) => {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    let streak = prev.streak;
    if (prev.lastActiveDate !== today) {
      if (prev.lastActiveDate === yesterday) streak = Math.max(1, prev.streak + 1);
      else streak = 1;
    } else if (streak === 0) {
      streak = 1;
    }
    const baseDaily =
      prev.dailyStats.date === today
        ? prev.dailyStats
        : { date: today, todayLessons: 0, todayGames: 0, todayXP: 0 };

    return {
      streak,
      longestStreak: Math.max(prev.longestStreak || 0, streak),
      lastActiveDate: today,
      dailyStats: {
        date: today,
        todayLessons: baseDaily.todayLessons + extraLessons,
        todayGames: baseDaily.todayGames + extraGames,
        todayXP: baseDaily.todayXP + extraXP,
      },
    };
  }, []);

  // Evaluate newly earned achievements after state updates
  const checkAchievements = useCallback(
    (nextState) => {
      const newlyUnlocked = ACHIEVEMENTS.filter(
        (ach) => !nextState.unlockedAchievements.includes(ach.id) && ach.check(nextState)
      );
      if (newlyUnlocked.length === 0) return nextState;

      let coinBonus = 0;
      newlyUnlocked.forEach((ach) => {
        coinBonus += ach.coinReward;
        pushToast({
          kind: 'gold',
          icon: ach.icon,
          title: `Badge Unlocked: ${ach.title}`,
          message: `+${ach.coinReward} coins`,
        });
      });
      playSfx('coin', nextState.settings.sfxEnabled);

      return {
        ...nextState,
        coins: nextState.coins + coinBonus,
        unlockedAchievements: [
          ...nextState.unlockedAchievements,
          ...newlyUnlocked.map((a) => a.id),
        ],
      };
    },
    [pushToast]
  );

  const awardXPAndCoins = useCallback(
    (xpAmount = 0, coinAmount = 0, meta = {}) => {
      setState((prev) => {
        const oldLevel = getLevelInfo(prev.xp).level;
        const newXP = prev.xp + xpAmount;
        const newLevel = getLevelInfo(newXP).level;
        const dayUpdate = withActiveDay(
          prev,
          xpAmount,
          meta.lesson ? 1 : 0,
          meta.game ? 1 : 0
        );

        let next = {
          ...prev,
          ...dayUpdate,
          xp: newXP,
          coins: prev.coins + coinAmount,
          gamesPlayed: prev.gamesPlayed + (meta.game ? 1 : 0),
        };

        if (newLevel > oldLevel) {
          playSfx('levelup', prev.settings.sfxEnabled);
          setLevelUpModal({ level: newLevel, bonusCoins: 30 });
          next = { ...next, coins: next.coins + 30 };
        }
        return checkAchievements(next);
      });
    },
    [withActiveDay, checkAchievements]
  );

  const loseHeart = useCallback(() => {
    setState((prev) => {
      const nextHearts = Math.max(0, prev.hearts - 1);
      return {
        ...prev,
        hearts: nextHearts,
        heartsUpdatedAt: prev.hearts === MAX_HEARTS ? Date.now() : prev.heartsUpdatedAt,
      };
    });
  }, []);

  const refillHearts = useCallback(() => {
    let success = false;
    setState((prev) => {
      if (prev.hearts >= MAX_HEARTS) return prev;
      if (prev.coins < HEART_REFILL_COST) return prev;
      success = true;
      playSfx('coin', prev.settings.sfxEnabled);
      return {
        ...prev,
        hearts: MAX_HEARTS,
        coins: prev.coins - HEART_REFILL_COST,
        heartsUpdatedAt: Date.now(),
      };
    });
    if (success) {
      pushToast({ kind: 'success', icon: '❤️', title: 'Hearts Refilled!', message: 'Ready to play again.' });
    } else {
      pushToast({
        kind: 'danger',
        icon: '🪙',
        title: 'Not enough coins',
        message: `You need ${HEART_REFILL_COST} coins to refill hearts.`,
      });
    }
    return success;
  }, [pushToast]);

  const completeLesson = useCallback(
    (lesson) => {
      setState((prev) => {
        const alreadyDone = prev.completedLessons.includes(lesson.id);
        const xpGain = alreadyDone ? Math.round(lesson.xpReward * 0.45) : lesson.xpReward;
        const coinGain = alreadyDone ? Math.round(lesson.coinReward * 0.4) : lesson.coinReward;
        const oldLevel = getLevelInfo(prev.xp).level;
        const newXP = prev.xp + xpGain;
        const newLevel = getLevelInfo(newXP).level;

        const lessonVocabIds = ALL_VOCAB.filter((v) => v.lessonId === lesson.id).map((v) => v.id);
        const masteredSet = new Set([...prev.masteredVocab, ...lessonVocabIds]);

        const dayUpdate = withActiveDay(prev, xpGain, 1, 0);
        let next = {
          ...prev,
          ...dayUpdate,
          xp: newXP,
          coins: prev.coins + coinGain,
          completedLessons: alreadyDone
            ? prev.completedLessons
            : [...prev.completedLessons, lesson.id],
          masteredVocab: Array.from(masteredSet),
        };

        if (newLevel > oldLevel) {
          playSfx('levelup', prev.settings.sfxEnabled);
          setLevelUpModal({ level: newLevel, bonusCoins: 30 });
          next.coins += 30;
        } else {
          playSfx('correct', prev.settings.sfxEnabled);
        }

        pushToast({
          kind: 'success',
          icon: '✨',
          title: alreadyDone ? 'Lesson Reviewed!' : 'Lesson Cleared!',
          message: `+${xpGain} XP • +${coinGain} Coins`,
        });

        return checkAchievements(next);
      });
    },
    [withActiveDay, checkAchievements, pushToast]
  );

  const defeatBoss = useCallback(
    (world) => {
      setState((prev) => {
        const firstTime = !prev.defeatedBosses.includes(world.id);
        const xpGain = firstTime ? world.bossRewardXP : Math.round(world.bossRewardXP * 0.35);
        const coinGain = firstTime ? world.bossRewardCoins : Math.round(world.bossRewardCoins * 0.35);
        const oldLevel = getLevelInfo(prev.xp).level;
        const newXP = prev.xp + xpGain;
        const newLevel = getLevelInfo(newXP).level;
        const dayUpdate = withActiveDay(prev, xpGain, 0, 1);

        let next = {
          ...prev,
          ...dayUpdate,
          xp: newXP,
          coins: prev.coins + coinGain,
          gamesPlayed: prev.gamesPlayed + 1,
          defeatedBosses: firstTime
            ? [...prev.defeatedBosses, world.id]
            : prev.defeatedBosses,
        };

        if (newLevel > oldLevel) {
          setLevelUpModal({ level: newLevel, bonusCoins: 30 });
          next.coins += 30;
        }
        playSfx('levelup', prev.settings.sfxEnabled);
        pushToast({
          kind: 'gold',
          icon: '👑',
          title: firstTime ? `${world.bossTitle} Defeated!` : 'Boss Rematch Won!',
          message: `+${xpGain} XP • +${coinGain} Coins`,
        });
        return checkAchievements(next);
      });
    },
    [withActiveDay, checkAchievements, pushToast]
  );

  const completeQuest = useCallback(
    (quest) => {
      setState((prev) => {
        const firstTime = !prev.completedQuests.includes(quest.id);
        const xpGain = firstTime ? quest.xpReward : Math.round(quest.xpReward * 0.45);
        const coinGain = firstTime ? quest.coinReward : Math.round(quest.coinReward * 0.4);
        const dayUpdate = withActiveDay(prev, xpGain, 0, 1);

        const next = {
          ...prev,
          ...dayUpdate,
          xp: prev.xp + xpGain,
          coins: prev.coins + coinGain,
          gamesPlayed: prev.gamesPlayed + 1,
          completedQuests: firstTime ? [...prev.completedQuests, quest.id] : prev.completedQuests,
        };
        playSfx('correct', prev.settings.sfxEnabled);
        pushToast({
          kind: 'success',
          icon: '💬',
          title: 'Quest Complete!',
          message: `+${xpGain} XP • +${coinGain} Coins`,
        });
        return checkAchievements(next);
      });
    },
    [withActiveDay, checkAchievements, pushToast]
  );

  const recordSpeakingPractice = useCallback(() => {
    setState((prev) => {
      const xpGain = 15;
      const coinGain = 5;
      const dayUpdate = withActiveDay(prev, xpGain, 0, 0);
      const next = {
        ...prev,
        ...dayUpdate,
        xp: prev.xp + xpGain,
        coins: prev.coins + coinGain,
        speakingPracticed: (prev.speakingPracticed || 0) + 1,
      };
      playSfx('coin', prev.settings.sfxEnabled);
      return checkAchievements(next);
    });
  }, [withActiveDay, checkAchievements]);

  // Spaced repetition update
  const recordVocabAnswer = useCallback((vocabId, isCorrect) => {
    if (!vocabId) return;
    setState((prev) => {
      const existing = prev.reviewQueue[vocabId] || { box: 1, misses: 0, lastSeen: 0 };
      const updated = isCorrect
        ? { box: Math.min(4, existing.box + 1), misses: existing.misses, lastSeen: Date.now() }
        : { box: 1, misses: existing.misses + 1, lastSeen: Date.now() };
      const mastered =
        isCorrect && !prev.masteredVocab.includes(vocabId)
          ? [...prev.masteredVocab, vocabId]
          : prev.masteredVocab;
      return {
        ...prev,
        masteredVocab: mastered,
        reviewQueue: { ...prev.reviewQueue, [vocabId]: updated },
      };
    });
  }, []);

  const claimMission = useCallback(
    (missionId) => {
      const mission = DAILY_MISSIONS.find((m) => m.id === missionId);
      if (!mission) return;
      const claimKey = `${getTodayKey()}:${missionId}`;
      setState((prev) => {
        if (prev.claimedMissions.includes(claimKey)) return prev;
        const progress = prev.dailyStats[mission.metric] || 0;
        if (progress < mission.target) return prev;
        playSfx('coin', prev.settings.sfxEnabled);
        pushToast({
          kind: 'gold',
          icon: '🎁',
          title: 'Mission Reward Claimed!',
          message: `+${mission.coinReward} Coins • +${mission.xpReward} XP`,
        });
        return checkAchievements({
          ...prev,
          xp: prev.xp + mission.xpReward,
          coins: prev.coins + mission.coinReward,
          claimedMissions: [...prev.claimedMissions, claimKey],
        });
      });
    },
    [checkAchievements, pushToast]
  );

  const updateProfile = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      onboarded: true,
      profile: { ...prev.profile, ...updates },
    }));
  }, []);

  const updateSettings = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  }, []);

  const completeOnboarding = useCallback((profileData) => {
    setState((prev) => ({
      ...prev,
      onboarded: true,
      profile: { ...prev.profile, ...profileData },
    }));
  }, []);

  const localSignup = useCallback((name, email, password) => {
    if (findAccount(email)) {
      return { ok: false, error: 'An account with this email already exists on this device.' };
    }
    const account = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHint: password.length >= 4 ? btoa(password) : '',
      createdAt: new Date().toISOString(),
    };
    saveAccount(account);
    setState((prev) => ({
      ...prev,
      authMode: 'local',
      onboarded: true,
      profile: { ...prev.profile, name: account.name, email: account.email },
    }));
    pushToast({ kind: 'success', icon: '🚀', title: `Welcome, ${account.name}!`, message: 'Local account created.' });
    return { ok: true };
  }, [pushToast]);

  const localLogin = useCallback((email, password) => {
    const account = findAccount(email.trim().toLowerCase());
    if (!account) {
      return { ok: false, error: 'No local account found for that email. Try Sign Up first!' };
    }
    if (account.passwordHint && account.passwordHint !== btoa(password)) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    setState((prev) => ({
      ...prev,
      authMode: 'local',
      onboarded: true,
      profile: { ...prev.profile, name: account.name, email: account.email },
    }));
    pushToast({ kind: 'success', icon: '👋', title: `Welcome back, ${account.name}!`, message: 'Progress loaded.' });
    return { ok: true };
  }, [pushToast]);

  const continueAsGuest = useCallback(() => {
    setState((prev) => ({
      ...prev,
      authMode: 'guest',
    }));
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    pushToast({ kind: 'danger', icon: '🔄', title: 'Progress Reset', message: 'Starting fresh from World 1.' });
  }, [pushToast]);

  const levelInfo = useMemo(() => getLevelInfo(state.xp), [state.xp]);

  const value = useMemo(
    () => ({
      state,
      levelInfo,
      toasts,
      levelUpModal,
      setLevelUpModal,
      pushToast,
      awardXPAndCoins,
      loseHeart,
      refillHearts,
      completeLesson,
      defeatBoss,
      completeQuest,
      recordSpeakingPractice,
      recordVocabAnswer,
      claimMission,
      updateProfile,
      updateSettings,
      completeOnboarding,
      localSignup,
      localLogin,
      continueAsGuest,
      resetProgress,
      todayKey: getTodayKey(),
    }),
    [
      state,
      levelInfo,
      toasts,
      levelUpModal,
      pushToast,
      awardXPAndCoins,
      loseHeart,
      refillHearts,
      completeLesson,
      defeatBoss,
      completeQuest,
      recordSpeakingPractice,
      recordVocabAnswer,
      claimMission,
      updateProfile,
      updateSettings,
      completeOnboarding,
      localSignup,
      localLogin,
      continueAsGuest,
      resetProgress,
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
