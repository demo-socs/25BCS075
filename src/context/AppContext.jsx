import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { BADGES } from '../data/badges';
import { todayKey } from '../utils/timeHelpers';
import { playFanfare, setAudioConfig } from '../utils/sound';
import { translate } from '../data/i18n';
import { hapticSuccess } from '../utils/haptics';

const STORAGE_KEY = 'clockwise_kids_state_v1';

const DEFAULT_STATE = {
  profile: {
    name: 'Explorer',
    avatarId: 'fox',
    ageGroup: '6-8',
    language: 'en',
  },
  settings: {
    sound: true,
    voice: true,
    volume: 0.8,
    haptics: true,
    use24Hour: false,
    theme: 'light', // 'light' | 'dark'
    textSize: 'normal', // 'normal' | 'large' | 'xlarge'
    animations: true,
  },
  stars: 0,
  streak: 1,
  lastActiveDate: todayKey(),
  dailyStarsToday: 0,
  dailyGoal: 25,
  completedLessons: [],
  gameWins: {
    master_quiz: 0,
    set_clock: 0,
    read_clock: 0,
    match_pairs: 0,
    routines: 0,
    order_time: 0,
    duration: 0,
    elapsed: 0,
  },
  sandboxTaps: 0,
  unlockedBadges: [],
  recentActivity: [],
  stats: {
    attemptedQuestions: 0,
    correctAnswers: 0,
    incorrectAnswers: 0,
  },
  weeklyActivity: {}, // { 'YYYY-MM-DD': { stars, lessons, games, attempted, correct } }
};

function bumpWeekly(weekly = {}, patch = {}) {
  const key = todayKey();
  const prev = weekly[key] || { stars: 0, lessons: 0, games: 0, attempted: 0, correct: 0 };
  return {
    ...weekly,
    [key]: {
      stars: prev.stars + (patch.stars || 0),
      lessons: prev.lessons + (patch.lessons || 0),
      games: prev.games + (patch.games || 0),
      attempted: prev.attempted + (patch.attempted || 0),
      correct: prev.correct + (patch.correct || 0),
    },
  };
}

function safeNonNegInt(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

function safeStringArray(val) {
  return Array.isArray(val) ? val.filter((x) => typeof x === 'string') : [];
}

function sanitizeState(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ...DEFAULT_STATE, lastActiveDate: todayKey() };
  }

  const today = todayKey();
  const rawProfile = parsed.profile && typeof parsed.profile === 'object' ? parsed.profile : {};
  const rawSettings = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};
  const rawWins = parsed.gameWins && typeof parsed.gameWins === 'object' ? parsed.gameWins : {};
  const rawStats = parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {};
  const rawWeekly = parsed.weeklyActivity && typeof parsed.weeklyActivity === 'object' ? parsed.weeklyActivity : {};

  let streak = Math.max(1, safeNonNegInt(parsed.streak, 1));
  let dailyStarsToday = safeNonNegInt(parsed.dailyStarsToday, 0);

  if (typeof parsed.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastActiveDate) && parsed.lastActiveDate !== today) {
    const last = new Date(`${parsed.lastActiveDate}T00:00:00`);
    const now = new Date(`${today}T00:00:00`);
    const diffDays = Math.round((now - last) / (1000 * 60 * 60 * 24));
    if (Number.isFinite(diffDays)) {
      if (diffDays === 1) streak += 1;
      else if (diffDays > 1) streak = 1;
    }
    dailyStarsToday = 0;
  }

  const gameWins = {};
  for (const k of Object.keys(DEFAULT_STATE.gameWins)) {
    gameWins[k] = safeNonNegInt(rawWins[k], 0);
  }

  const validThemes = ['light', 'dark'];
  const validSizes = ['normal', 'large', 'xlarge'];
  const rawVol = Number(rawSettings.volume);
  const volume = Number.isFinite(rawVol) ? Math.max(0, Math.min(1, rawVol)) : 0.8;

  const cleanWeekly = {};
  for (const [dateKey, entry] of Object.entries(rawWeekly)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && entry && typeof entry === 'object') {
      cleanWeekly[dateKey] = {
        stars: safeNonNegInt(entry.stars, 0),
        lessons: safeNonNegInt(entry.lessons, 0),
        games: safeNonNegInt(entry.games, 0),
        attempted: safeNonNegInt(entry.attempted, 0),
        correct: safeNonNegInt(entry.correct, 0),
      };
    }
  }

  const recentActivity = Array.isArray(parsed.recentActivity)
    ? parsed.recentActivity
        .filter((item) => item && typeof item === 'object' && typeof item.label === 'string')
        .slice(0, 12)
        .map((item, i) => ({
          id: typeof item.id === 'string' ? item.id : `act-${i}`,
          label: item.label.slice(0, 80),
          stars: safeNonNegInt(item.stars, 0),
          at: typeof item.at === 'string' ? item.at : '',
        }))
    : [];

  return {
    ...DEFAULT_STATE,
    profile: {
      name: typeof rawProfile.name === 'string' && rawProfile.name.trim() ? rawProfile.name.trim().slice(0, 18) : 'Explorer',
      avatarId: typeof rawProfile.avatarId === 'string' ? rawProfile.avatarId : 'fox',
      ageGroup: ['3-5', '6-8', '9-12'].includes(rawProfile.ageGroup) ? rawProfile.ageGroup : '6-8',
      language: typeof rawProfile.language === 'string' ? rawProfile.language : 'en',
    },
    settings: {
      sound: typeof rawSettings.sound === 'boolean' ? rawSettings.sound : true,
      voice: typeof rawSettings.voice === 'boolean' ? rawSettings.voice : true,
      volume,
      haptics: typeof rawSettings.haptics === 'boolean' ? rawSettings.haptics : true,
      use24Hour: typeof rawSettings.use24Hour === 'boolean' ? rawSettings.use24Hour : false,
      theme: validThemes.includes(rawSettings.theme) ? rawSettings.theme : 'light',
      textSize: validSizes.includes(rawSettings.textSize) ? rawSettings.textSize : 'normal',
      animations: typeof rawSettings.animations === 'boolean' ? rawSettings.animations : true,
    },
    stars: safeNonNegInt(parsed.stars, 0),
    streak,
    lastActiveDate: today,
    dailyStarsToday,
    dailyGoal: Math.min(100, Math.max(10, safeNonNegInt(parsed.dailyGoal, 25))),
    completedLessons: safeStringArray(parsed.completedLessons),
    gameWins,
    sandboxTaps: safeNonNegInt(parsed.sandboxTaps, 0),
    unlockedBadges: safeStringArray(parsed.unlockedBadges),
    recentActivity,
    stats: {
      attemptedQuestions: safeNonNegInt(rawStats.attemptedQuestions, 0),
      correctAnswers: safeNonNegInt(rawStats.correctAnswers, 0),
      incorrectAnswers: safeNonNegInt(rawStats.incorrectAnswers, 0),
    },
    weeklyActivity: cleanWeekly,
  };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE, lastActiveDate: todayKey() };
    const parsed = JSON.parse(raw);
    return sanitizeState(parsed);
  } catch {
    // Safely discard corrupted JSON without crashing the app
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    return { ...DEFAULT_STATE, lastActiveDate: todayKey() };
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [badgeQueue, setBadgeQueue] = useState([]);
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  // Sync status bar gracefully on Capacitor Android/iOS
  useEffect(() => {
    try {
      if (Capacitor.isNativePlatform()) {
        const isDark = state.settings.theme === 'dark';
        StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light }).catch(() => {});
        StatusBar.setBackgroundColor({ color: isDark ? '#1E1B3A' : '#FBF8FF' }).catch(() => {});
      }
    } catch {
      // Running in web browser
    }
  }, [state.settings.theme]);

  // Apply theme, text size, and animation preferences to root element
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', state.settings.theme || 'light');
    root.setAttribute('data-text-size', state.settings.textSize || 'normal');
    root.setAttribute('data-animations', state.settings.animations === false ? 'off' : 'on');
  }, [state.settings.theme, state.settings.textSize, state.settings.animations]);

  // Sync audio master volume, mute & voice preferences
  useEffect(() => {
    setAudioConfig({
      enabled: state.settings.sound,
      volume: state.settings.volume ?? 0.8,
      voice: state.settings.voice ?? true,
    });
  }, [state.settings.sound, state.settings.volume, state.settings.voice]);

  // Persist to localStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Check and unlock any newly earned badges
  const evaluateBadges = useCallback((nextState) => {
    const newlyUnlocked = [];
    for (const badge of BADGES) {
      if (!nextState.unlockedBadges.includes(badge.id) && badge.check(nextState)) {
        newlyUnlocked.push(badge);
      }
    }
    if (newlyUnlocked.length > 0) {
      setBadgeQueue((prev) => [...prev, ...newlyUnlocked]);
      playFanfare(nextState.settings.sound);
      hapticSuccess(nextState.settings.haptics);
      return [...nextState.unlockedBadges, ...newlyUnlocked.map((b) => b.id)];
    }
    return nextState.unlockedBadges;
  }, []);

  const triggerConfetti = useCallback(() => {
    setConfettiTrigger((c) => c + 1);
  }, []);

  const addStars = useCallback((amount, label = 'Activity') => {
    setState((prev) => {
      const activityItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        stars: amount,
        at: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      };
      const draft = {
        ...prev,
        stars: prev.stars + amount,
        dailyStarsToday: prev.dailyStarsToday + amount,
        lastActiveDate: todayKey(),
        weeklyActivity: bumpWeekly(prev.weeklyActivity, { stars: amount }),
        recentActivity: [activityItem, ...prev.recentActivity].slice(0, 12),
      };
      const unlockedBadges = evaluateBadges(draft);
      return { ...draft, unlockedBadges };
    });
  }, [evaluateBadges]);

  const completeLesson = useCallback((lessonId, title, starsReward = 10) => {
    setState((prev) => {
      const alreadyDone = prev.completedLessons.includes(lessonId);
      const completedLessons = alreadyDone
        ? prev.completedLessons
        : [...prev.completedLessons, lessonId];
      const earned = alreadyDone ? Math.max(3, Math.round(starsReward / 3)) : starsReward;
      const activityItem = {
        id: `${Date.now()}-l`,
        label: alreadyDone ? `Reviewed ${title}` : `Finished ${title}`,
        stars: earned,
        at: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      };
      const draft = {
        ...prev,
        completedLessons,
        stars: prev.stars + earned,
        dailyStarsToday: prev.dailyStarsToday + earned,
        lastActiveDate: todayKey(),
        weeklyActivity: bumpWeekly(prev.weeklyActivity, { stars: earned, lessons: 1 }),
        recentActivity: [activityItem, ...prev.recentActivity].slice(0, 12),
      };
      const unlockedBadges = evaluateBadges(draft);
      return { ...draft, unlockedBadges };
    });
    triggerConfetti();
  }, [evaluateBadges, triggerConfetti]);

  const recordGameWin = useCallback((gameKey, label, starsReward = 8) => {
    setState((prev) => {
      const gameWins = {
        ...prev.gameWins,
        [gameKey]: (prev.gameWins[gameKey] || 0) + 1,
      };
      const activityItem = {
        id: `${Date.now()}-g`,
        label,
        stars: starsReward,
        at: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      };
      const draft = {
        ...prev,
        gameWins,
        stars: prev.stars + starsReward,
        dailyStarsToday: prev.dailyStarsToday + starsReward,
        lastActiveDate: todayKey(),
        weeklyActivity: bumpWeekly(prev.weeklyActivity, { stars: starsReward, games: 1 }),
        recentActivity: [activityItem, ...prev.recentActivity].slice(0, 12),
      };
      const unlockedBadges = evaluateBadges(draft);
      return { ...draft, unlockedBadges };
    });
    triggerConfetti();
  }, [evaluateBadges, triggerConfetti]);

  const recordSandboxTap = useCallback(() => {
    setState((prev) => {
      const draft = { ...prev, sandboxTaps: prev.sandboxTaps + 1 };
      const unlockedBadges = evaluateBadges(draft);
      return { ...draft, unlockedBadges };
    });
  }, [evaluateBadges]);

  const recordAnswer = useCallback((isCorrect) => {
    setState((prev) => {
      const prevStats = prev.stats || DEFAULT_STATE.stats;
      const stats = {
        attemptedQuestions: prevStats.attemptedQuestions + 1,
        correctAnswers: prevStats.correctAnswers + (isCorrect ? 1 : 0),
        incorrectAnswers: prevStats.incorrectAnswers + (isCorrect ? 0 : 1),
      };
      const weeklyActivity = bumpWeekly(prev.weeklyActivity, {
        attempted: 1,
        correct: isCorrect ? 1 : 0,
      });
      return { ...prev, stats, weeklyActivity };
    });
  }, []);

  const updateProfile = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const setDailyGoal = useCallback((goal) => {
    const safe = Math.min(100, Math.max(10, Math.round(Number(goal) || 25)));
    setState((prev) => ({ ...prev, dailyGoal: safe }));
  }, []);

  const toggleSetting = useCallback((key) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, [key]: !prev.settings[key] },
    }));
  }, []);

  const setVolume = useCallback((vol) => {
    const safe = Math.max(0, Math.min(1, Number(vol)));
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, volume: safe, sound: safe > 0 },
    }));
  }, []);

  const setSetting = useCallback((key, value) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, [key]: value },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setState({
      ...DEFAULT_STATE,
      lastActiveDate: todayKey(),
    });
    setBadgeQueue([]);
  }, []);

  const dismissBadge = useCallback(() => {
    setBadgeQueue((prev) => prev.slice(1));
  }, []);

  const tr = useCallback(
    (key) => translate(state.profile.language || 'en', key),
    [state.profile.language]
  );

  const value = useMemo(() => ({
    state,
    tr,
    confettiTrigger,
    activeBadge: badgeQueue[0] || null,
    dismissBadge,
    triggerConfetti,
    addStars,
    completeLesson,
    recordGameWin,
    recordSandboxTap,
    recordAnswer,
    updateProfile,
    setDailyGoal,
    toggleSetting,
    setSetting,
    setVolume,
    resetProgress,
  }), [
    state,
    tr,
    confettiTrigger,
    badgeQueue,
    dismissBadge,
    triggerConfetti,
    addStars,
    completeLesson,
    recordGameWin,
    recordSandboxTap,
    recordAnswer,
    updateProfile,
    setDailyGoal,
    toggleSetting,
    setSetting,
    setVolume,
    resetProgress,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
