import React from 'react';
import { Volume2, VolumeX, Flame, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AVATARS, getLevelInfo } from '../../data/avatars';
import { playTap } from '../../utils/sound';

export default function TopBar({ onProfileClick }) {
  const { state, toggleSetting } = useApp();
  const avatar = AVATARS.find((a) => a.id === state.profile.avatarId) || AVATARS[0];
  const { current } = getLevelInfo(state.stars);

  return (
    <header className="topbar">
      <button className="topbar-brand" onClick={onProfileClick} aria-label="Open profile and progress">
        <div className="topbar-avatar" style={{ background: `linear-gradient(135deg, ${avatar.color}, #7B61FF)` }}>
          {avatar.emoji}
        </div>
        <div className="topbar-title-wrap" style={{ textAlign: 'left' }}>
          <span className="topbar-title">Clockwise Kids</span>
          <span className="topbar-sub">{state.profile.name} • Lv.{current.level}</span>
        </div>
      </button>

      <div className="topbar-stats">
        <span className="stat-pill streak" title="Daily streak">
          <Flame size={14} fill="#FF5D5D" color="#FF5D5D" />
          {state.streak}
        </span>
        <span className="stat-pill stars" title="Stars collected">
          <Star size={14} fill="#FFB703" color="#D48800" />
          {state.stars}
        </span>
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
      </div>
    </header>
  );
}
