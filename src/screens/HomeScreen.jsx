import React from 'react';
import { ChevronRight, Play, ShieldCheck, Settings } from 'lucide-react';
import ClockMascot from '../components/common/ClockMascot';
import ProgressBar from '../components/common/ProgressBar';
import { useApp } from '../context/AppContext';
import { LESSONS } from '../data/lessons';
import { BADGES } from '../data/badges';
import { getAgeGroupInfo, getLocalizedWelcome } from '../data/profileOptions';
import { playTap } from '../utils/sound';

export default function HomeScreen({ onNavigate, onStartLesson }) {
  const { state, tr } = useApp();
  const nextLesson = LESSONS.find((l) => !state.completedLessons.includes(l.id)) || LESSONS[0];
  const dailyPct = Math.min(100, Math.round((state.dailyStarsToday / state.dailyGoal) * 100));
  const totalGameWins = Object.values(state.gameWins).reduce((sum, v) => sum + v, 0);
  const welcome = getLocalizedWelcome(state.profile.language);
  const ageInfo = getAgeGroupInfo(state.profile.ageGroup);

  const go = (fn) => {
    playTap(state.settings.sound);
    fn();
  };

  const ACTIVITY_CARDS = [
    {
      id: 'learn',
      title: tr('home.card.learn.title'),
      desc: tr('home.card.learn.desc'),
      emoji: '📘',
      tone: 'card-purple',
      titleColor: '#4C1D95',
      descColor: '#7C3AED',
      pill: `${state.completedLessons.length}/${LESSONS.length} ${tr('home.done')}`,
      pillTone: 'purple',
      action: () => onNavigate('learn'),
    },
    {
      id: 'practice',
      title: tr('home.card.practice.title'),
      desc: tr('home.card.practice.desc'),
      emoji: '🕰️',
      tone: 'card-green',
      titleColor: '#14532D',
      descColor: '#15803D',
      pill: tr('lab.title'),
      pillTone: 'green',
      action: () => onNavigate('practice'),
    },
    {
      id: 'routine',
      title: tr('home.card.routine.title'),
      desc: tr('home.card.routine.desc'),
      emoji: '🌞',
      tone: 'card-yellow',
      titleColor: '#78350F',
      descColor: '#B45309',
      pill: 'AM & PM',
      pillTone: 'yellow',
      action: () => onNavigate('routine'),
    },
    {
      id: 'challenges',
      title: tr('home.card.challenges.title'),
      desc: tr('home.card.challenges.desc'),
      emoji: '🎮',
      tone: 'card-pink',
      titleColor: '#831843',
      descColor: '#BE185D',
      pill: `${totalGameWins} ${tr('home.won')}`,
      pillTone: 'pink',
      action: () => onNavigate('challenges'),
    },
    {
      id: 'progress',
      title: tr('home.card.progress.title'),
      desc: tr('home.card.progress.desc'),
      emoji: '🏆',
      tone: 'card-blue',
      titleColor: '#0C4A6E',
      descColor: '#0284C7',
      pill: `${state.unlockedBadges.length}/${BADGES.length} ${tr('home.badges')}`,
      pillTone: 'blue',
      action: () => onNavigate('rewards'),
    },
  ];

  return (
    <div className="stack animate-slide">
      {/* Logo + Welcome Message + Animated Smiling Clock Mascot */}
      <section className="screen-banner tone-blue" style={{ padding: '20px 16px 20px 20px' }}>
        <div className="screen-banner-copy">
          {/* Clockwise Kids Logo Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 12px 5px 6px',
              borderRadius: 999,
              background: 'rgba(255, 255, 255, 0.9)',
              boxShadow: '0 3px 0 rgba(56, 189, 248, 0.28)',
              marginBottom: 10,
            }}
          >
            <img
              src="/icon.svg"
              alt="Clockwise Kids logo"
              width={26}
              height={26}
              style={{ borderRadius: 8, display: 'block' }}
            />
            <span
              className="display"
              style={{
                fontSize: 13.5,
                fontWeight: 700,
                background: 'linear-gradient(90deg, #7C3AED, #EC4899, #0284C7)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              Clockwise Kids
            </span>
          </div>

          <h1 className="screen-banner-title" style={{ fontSize: 24 }}>
            {welcome.greeting},<br />{state.profile.name}!
          </h1>
          <p className="screen-banner-sub" style={{ fontSize: 13.5, marginTop: 6 }}>
            {welcome.tagline}
          </p>

          <div className="row wrap" style={{ gap: 8, marginTop: 10 }}>
            <button
              className="btn btn-amber btn-sm"
              onClick={() => go(() => onStartLesson(nextLesson.id))}
            >
              <Play size={15} fill="#78350F" />
              {state.completedLessons.length === LESSONS.length ? tr('home.replayLesson') : `${tr('home.continueLesson')} ${nextLesson.number}`}
            </button>
            <button
              className="chip"
              onClick={() => go(() => onNavigate('settings'))}
              style={{
                background: 'rgba(255, 255, 255, 0.86)',
                color: '#4C1D95',
                padding: '6px 11px',
                fontSize: 11.5,
              }}
              aria-label="Edit child profile"
            >
              {ageInfo.emoji} {ageInfo.label} • {welcome.info.flag}
            </button>
          </div>
        </div>

        <div className="animate-float screen-banner-mascot">
          <ClockMascot pose="happy" size={112} />
        </div>
      </section>

      {/* Compact Daily Star Goal Strip */}
      <div className="card" style={{ padding: '12px 16px' }}>
        <div className="row-between" style={{ marginBottom: 6 }}>
          <span className="display" style={{ fontSize: 14.5, fontWeight: 700, color: '#3B3355' }}>
            ⭐ {tr('home.dailyGoal')}
          </span>
          <span className={`chip ${dailyPct >= 100 ? 'green' : 'yellow'}`} style={{ padding: '3px 10px', fontSize: 11.5 }}>
            {state.dailyStarsToday} / {state.dailyGoal} {tr('home.stars')}
          </span>
        </div>
        <ProgressBar value={state.dailyStarsToday} max={state.dailyGoal} height={12} />
      </div>

      {/* Section Title */}
      <div className="section-label">
        <span>{tr('home.pickActivity')}</span>
      </div>

      {/* Five Clickable Pastel Activity Cards */}
      <div className="stack" style={{ gap: 12 }}>
        {ACTIVITY_CARDS.map((card) => (
          <button
            key={card.id}
            onClick={() => go(card.action)}
            className={`card ${card.tone}`}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '15px 16px',
              textAlign: 'left',
              minHeight: 84,
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 20,
                background: '#FFFFFF',
                display: 'grid',
                placeItems: 'center',
                fontSize: 32,
                flexShrink: 0,
                boxShadow: '0 4px 0 rgba(59, 51, 85, 0.08)',
              }}
            >
              {card.emoji}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row-between" style={{ gap: 6, marginBottom: 3 }}>
                <span className="display" style={{ fontSize: 18, fontWeight: 700, color: card.titleColor }}>
                  {card.title}
                </span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: card.descColor, marginBottom: 6, lineHeight: 1.25 }}>
                {card.desc}
              </div>
              <span className={`chip ${card.pillTone}`} style={{ padding: '3px 10px', fontSize: 11, border: '1.5px solid #FFFFFF' }}>
                {card.pill}
              </span>
            </div>

            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.85)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
                color: card.descColor,
              }}
            >
              <ChevronRight size={20} strokeWidth={2.8} />
            </div>
          </button>
        ))}
      </div>

      {/* Grown-Up Quick Links: Parent Dashboard & Settings */}
      <div className="grid-2" style={{ marginTop: 4 }}>
        <button
          className="btn btn-soft btn-sm"
          style={{ color: '#7C3AED', borderColor: '#DDD6FE' }}
          onClick={() => go(() => onNavigate('parent'))}
        >
          <ShieldCheck size={17} /> {tr('home.parentDashboard')}
        </button>
        <button
          className="btn btn-soft btn-sm"
          style={{ color: '#0284C7', borderColor: '#BAE6FD' }}
          onClick={() => go(() => onNavigate('settings'))}
        >
          <Settings size={17} /> {tr('screen.settings')}
        </button>
      </div>
    </div>
  );
}
