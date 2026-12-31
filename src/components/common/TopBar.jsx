import React from 'react';
import { ChevronLeft, Settings, Volume2, VolumeX, Flame, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AVATARS, getLevelInfo } from '../../data/avatars';
import { playTap } from '../../utils/sound';

const SCREEN_TITLES = {
  home: 'Clockwise Kids',
  learn: 'Learn the Clock',
  lesson: 'Lesson',
  practice: 'Practice Time',
  routine: 'Daily Routine',
  challenges: 'Time Challenges',
  rewards: 'My Rewards',
  parent: 'Parent Dashboard',
  reports: 'Learning Report',
  settings: 'Settings',
};

export default function TopBar({ currentScreen, titleOverride, canGoBack, onBack, onOpenRewards, onOpenSettings }) {
  const { state, tr, toggleSetting } = useApp();
  const avatar = AVATARS.find((a) => a.id === state.profile.avatarId) || AVATARS[0];
  const { current } = getLevelInfo(state.stars);
  const title = titleOverride || tr(`screen.${currentScreen}`) || SCREEN_TITLES[currentScreen] || 'Clockwise Kids';

  return (
    <header className="topbar">
      {canGoBack ? (
        <button
          className="back-pill-btn"
          onClick={() => {
            playTap(state.settings.sound);
            onBack();
          }}
          aria-label="Go back"
        >
          <ChevronLeft size={20} strokeWidth={2.8} />
          <span>{tr('nav.back')}</span>
        </button>
      ) : (
        <button
          className="topbar-brand"
          onClick={() => {
            playTap(state.settings.sound);
            onOpenRewards();
          }}
          aria-label="Open rewards and profile"
        >
          <div
            className="topbar-avatar"
            style={{ background: `linear-gradient(135deg, ${avatar.color}, #A78BFA)` }}
          >
            {avatar.emoji}
          </div>
          <div className="topbar-title-wrap" style={{ textAlign: 'left' }}>
            <span className="topbar-title">Clockwise Kids</span>
            <span className="topbar-sub">{state.profile.name} • Lv.{current.level}</span>
          </div>
        </button>
      )}

      {canGoBack && (
        <div
          className="display"
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: '#3B3355',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            textAlign: 'center',
            flex: 1,
            padding: '0 4px',
          }}
        >
          {title}
        </div>
      )}

      <div className="topbar-stats">
        {!canGoBack && (
          <span className="stat-pill streak" title="Daily streak">
            <Flame size={14} fill="#EC4899" color="#DB2777" />
            {state.streak}
          </span>
        )}
        <button
          className="stat-pill stars"
          title="Stars collected"
          onClick={() => {
            playTap(state.settings.sound);
            onOpenRewards();
          }}
        >
          <Star size={14} fill="#FBBF24" color="#B45309" />
          {state.stars}
        </button>
        <button
          className="icon-btn"
          aria-label={state.settings.sound ? 'Mute sound' : 'Turn sound on'}
          onClick={() => {
            if (!state.settings.sound) playTap(true);
            toggleSetting('sound');
          }}
        >
          {state.settings.sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        {currentScreen !== 'settings' && (
          <button
            className="icon-btn"
            aria-label="Open Settings"
            onClick={() => {
              playTap(state.settings.sound);
              onOpenSettings();
            }}
            style={{ background: '#F3E8FF', color: '#7C3AED', boxShadow: '0 3px 0 #DDD6FE' }}
          >
            <Settings size={18} />
          </button>
        )}
      </div>
    </header>
  );
}
