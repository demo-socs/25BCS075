import React, { useState } from 'react';
import { ShieldCheck, Settings, Star, Flame, BookOpen, Check } from 'lucide-react';
import ProgressBar from '../components/common/ProgressBar';
import ScreenBanner from '../components/common/ScreenBanner';
import { useApp } from '../context/AppContext';
import { AVATARS, getLevelInfo } from '../data/avatars';
import { BADGES, FEATURED_BADGES } from '../data/badges';
import { LESSONS } from '../data/lessons';

export default function ProgressScreen({ onNavigate }) {
  const { state, updateProfile } = useApp();
  const [nameInput, setNameInput] = useState(state.profile.name);
  const [editingName, setEditingName] = useState(false);

  const avatar = AVATARS.find((a) => a.id === state.profile.avatarId) || AVATARS[0];
  const { current, next, progressPct } = getLevelInfo(state.stars);
  const totalGameWins = Object.values(state.gameWins).reduce((sum, v) => sum + v, 0);

  const saveName = (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (trimmed) {
      updateProfile({ name: trimmed.slice(0, 18) });
    }
    setEditingName(false);
  };

  return (
    <div className="stack animate-slide">
      <ScreenBanner
        tone="yellow"
        pose="trophy"
        eyebrow={`${current.badge} Level ${current.level}`}
        title="My Awards"
        subtitle={current.title}
      />

      {/* Profile Card */}
      <div className="card" style={{ textAlign: 'center', padding: 20 }}>
        <div
          style={{
            width: 82,
            height: 82,
            borderRadius: 26,
            background: `linear-gradient(135deg, ${avatar.color}, #A78BFA)`,
            display: 'grid',
            placeItems: 'center',
            fontSize: 44,
            margin: '0 auto 10px',
            border: '4px solid #FFFFFF',
            boxShadow: '0 6px 0 rgba(124,58,237,0.14), 0 10px 20px rgba(124,58,237,0.18)',
          }}
        >
          {avatar.emoji}
        </div>

        {editingName ? (
          <form onSubmit={saveName} className="row" style={{ justifyContent: 'center', marginBottom: 8 }}>
            <input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={18}
              style={{
                padding: '10px 14px',
                borderRadius: 16,
                border: '2.5px solid #A78BFA',
                fontFamily: 'Fredoka, sans-serif',
                fontSize: 17,
                width: 175,
                textAlign: 'center',
              }}
              autoFocus
            />
            <button type="submit" className="btn btn-primary btn-sm">
              <Check size={17} />
            </button>
          </form>
        ) : (
          <button
            onClick={() => {
              setNameInput(state.profile.name);
              setEditingName(true);
            }}
            style={{ marginBottom: 8 }}
          >
            <h2 className="display" style={{ margin: 0, fontSize: 23 }}>
              {state.profile.name} <span style={{ fontSize: 14, color: '#7C3AED' }}>✎</span>
            </h2>
          </button>
        )}

        <ProgressBar value={progressPct} max={100} />
        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#635B80', marginTop: 7 }}>
          {next
            ? `${next.minStars - state.stars} more stars to reach ${next.title}!`
            : 'Max level reached — you are a Clockwise Wizard!'}
        </div>

        {/* Avatar Picker */}
        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8 }}>
          {AVATARS.map((a) => {
            const active = a.id === state.profile.avatarId;
            return (
              <button
                key={a.id}
                onClick={() => updateProfile({ avatarId: a.id })}
                aria-label={`Choose ${a.name}`}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  fontSize: 23,
                  background: active ? a.color : '#F5F0FD',
                  border: active ? '3px solid #3B3355' : '2px solid #FFFFFF',
                  transform: active ? 'scale(1.1)' : 'none',
                  boxShadow: active ? '0 4px 0 rgba(59,51,85,0.18)' : '0 2px 0 #EDE6F9',
                  transition: 'all 0.15s cubic-bezier(0.34,1.56,0.64,1)',
                }}
              >
                {a.emoji}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pastel Stats Grid */}
      <div className="grid-3">
        <div className="card card-yellow" style={{ textAlign: 'center', padding: 12 }}>
          <Star size={22} fill="#FBBF24" color="#B45309" style={{ marginBottom: 4 }} />
          <div className="display" style={{ fontSize: 22, fontWeight: 700 }}>{state.stars}</div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#92400E' }}>Stars</div>
        </div>
        <div className="card card-pink" style={{ textAlign: 'center', padding: 12 }}>
          <Flame size={22} fill="#EC4899" color="#DB2777" style={{ marginBottom: 4 }} />
          <div className="display" style={{ fontSize: 22, fontWeight: 700 }}>{state.streak}</div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#BE185D' }}>Streak</div>
        </div>
        <div className="card card-green" style={{ textAlign: 'center', padding: 12 }}>
          <BookOpen size={22} color="#16A34A" style={{ marginBottom: 4 }} />
          <div className="display" style={{ fontSize: 22, fontWeight: 700 }}>
            {state.completedLessons.length}/{LESSONS.length}
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#15803D' }}>Lessons</div>
        </div>
      </div>

      {/* Featured 4 Milestone Badges Collection */}
      <div className="section-label">
        <span>Featured Badges 🏅</span>
        <span className="chip purple">
          {FEATURED_BADGES.filter((b) => state.unlockedBadges.includes(b.id)).length}/{FEATURED_BADGES.length}
        </span>
      </div>

      <div className="grid-2" style={{ gap: 10 }}>
        {FEATURED_BADGES.map((badge) => {
          const unlocked = state.unlockedBadges.includes(badge.id);
          const cur = badge.progress ? badge.progress(state) : unlocked ? 1 : 0;
          const target = badge.target || 1;
          return (
            <div
              key={badge.id}
              className="card"
              style={{
                textAlign: 'center',
                padding: '14px 10px',
                background: unlocked ? badge.color : '#F8F5FD',
                borderColor: unlocked ? '#FFFFFF' : '#EDE6F9',
                boxShadow: unlocked ? '0 5px 0 rgba(59,51,85,0.08)' : 'none',
                opacity: unlocked ? 1 : 0.72,
              }}
            >
              <div
                className={unlocked ? 'animate-float' : ''}
                style={{ fontSize: 38, filter: unlocked ? 'none' : 'grayscale(1)', marginBottom: 4 }}
              >
                {badge.emoji}
              </div>
              <div className="display" style={{ fontSize: 14.5, fontWeight: 700, color: '#3B3355' }}>
                {badge.title}
              </div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#635B80', margin: '3px 0 8px' }}>
                {unlocked ? '🎉 Unlocked!' : badge.desc}
              </div>
              <ProgressBar value={unlocked ? target : cur} max={target} height={8} />
            </div>
          );
        })}
      </div>

      {/* Full Achievement Collection */}
      <div className="section-label">
        <span>Achievement Collection ✨</span>
        <span className="chip yellow">{state.unlockedBadges.length}/{BADGES.length}</span>
      </div>

      <div className="grid-3">
        {BADGES.filter((b) => !b.featured).map((badge) => {
          const unlocked = state.unlockedBadges.includes(badge.id);
          return (
            <div
              key={badge.id}
              className="card"
              style={{
                textAlign: 'center',
                padding: '13px 8px',
                background: unlocked ? badge.color : '#F8F5FD',
                opacity: unlocked ? 1 : 0.62,
                borderColor: unlocked ? '#FFFFFF' : '#EDE6F9',
              }}
            >
              <div style={{ fontSize: 32, filter: unlocked ? 'none' : 'grayscale(1)', marginBottom: 4 }}>
                {badge.emoji}
              </div>
              <div className="display" style={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.15 }}>
                {badge.title}
              </div>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#635B80', marginTop: 3 }}>
                {unlocked ? 'Unlocked!' : badge.desc}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Wins */}
      <div className="section-label">
        <span>Recent Wins</span>
        <span className="chip blue" style={{ padding: '4px 10px', fontSize: 11.5 }}>{totalGameWins} wins</span>
      </div>
      <div className="card" style={{ padding: 12 }}>
        {state.recentActivity.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 14, color: '#9288B0', fontSize: 13.5, fontWeight: 700 }}>
            Finish a lesson or game to see your wins here!
          </div>
        ) : (
          state.recentActivity.slice(0, 6).map((item, idx) => (
            <div
              key={item.id}
              className="row-between"
              style={{
                padding: '9px 4px',
                borderBottom: idx < Math.min(state.recentActivity.length, 6) - 1 ? '2px dashed #EDE6F9' : 'none',
              }}
            >
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{item.label}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#9288B0' }}>{item.at}</div>
              </div>
              <span className="chip yellow" style={{ padding: '4px 10px', fontSize: 12 }}>
                +{item.stars} ⭐
              </span>
            </div>
          ))
        )}
      </div>

      {/* Quick Navigation to Parent Dashboard & Settings */}
      <div className="section-label">More Controls</div>
      <div className="grid-2">
        <button className="btn btn-primary" onClick={() => onNavigate && onNavigate('parent')}>
          <ShieldCheck size={18} /> Parents
        </button>
        <button className="btn btn-blue" onClick={() => onNavigate && onNavigate('settings')}>
          <Settings size={18} /> Settings
        </button>
      </div>
    </div>
  );
}
