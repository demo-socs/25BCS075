import React, { useState } from 'react';
import { Volume2, VolumeX, Smartphone, Trash2, Star, Flame, BookOpen, Check } from 'lucide-react';
import ProgressBar from '../components/common/ProgressBar';
import ParentGateModal from '../components/common/ParentGateModal';
import { useApp } from '../context/AppContext';
import { AVATARS, getLevelInfo } from '../data/avatars';
import { BADGES } from '../data/badges';
import { LESSONS } from '../data/lessons';

export default function ProgressScreen() {
  const { state, updateProfile, toggleSetting, resetProgress } = useApp();
  const [nameInput, setNameInput] = useState(state.profile.name);
  const [editingName, setEditingName] = useState(false);
  const [showResetGate, setShowResetGate] = useState(false);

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
      {/* Profile Card */}
      <div className="card" style={{ textAlign: 'center', padding: 20 }}>
        <div
          style={{
            width: 78,
            height: 78,
            borderRadius: 24,
            background: `linear-gradient(135deg, ${avatar.color}, #7B61FF)`,
            display: 'grid',
            placeItems: 'center',
            fontSize: 42,
            margin: '0 auto 10px',
            boxShadow: '0 8px 20px rgba(74,108,247,0.25)',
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
                padding: '8px 12px',
                borderRadius: 12,
                border: '2px solid #4A6CF7',
                fontFamily: 'Fredoka, sans-serif',
                fontSize: 16,
                width: 170,
                textAlign: 'center',
              }}
              autoFocus
            />
            <button type="submit" className="btn btn-primary btn-sm">
              <Check size={16} />
            </button>
          </form>
        ) : (
          <button
            onClick={() => {
              setNameInput(state.profile.name);
              setEditingName(true);
            }}
            style={{ marginBottom: 4 }}
          >
            <h2 className="display" style={{ margin: 0, fontSize: 23 }}>
              {state.profile.name} <span style={{ fontSize: 13, color: '#4A6CF7' }}>✎</span>
            </h2>
          </button>
        )}

        <div className="chip purple" style={{ marginBottom: 14 }}>
          {current.badge} Level {current.level}: {current.title}
        </div>

        <ProgressBar value={progressPct} max={100} />
        <div style={{ fontSize: 12, fontWeight: 700, color: '#8C92AC', marginTop: 6 }}>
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
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  fontSize: 21,
                  background: active ? a.color : '#F7F1E6',
                  border: active ? '2.5px solid #2B2D42' : '2px solid transparent',
                  transform: active ? 'scale(1.1)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                {a.emoji}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid-3">
        <div className="card" style={{ textAlign: 'center', padding: 12 }}>
          <Star size={20} fill="#FFB703" color="#D48800" style={{ marginBottom: 4 }} />
          <div className="display" style={{ fontSize: 21, fontWeight: 700 }}>{state.stars}</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#8C92AC' }}>Stars</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: 12 }}>
          <Flame size={20} fill="#FF5D5D" color="#FF5D5D" style={{ marginBottom: 4 }} />
          <div className="display" style={{ fontSize: 21, fontWeight: 700 }}>{state.streak}</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#8C92AC' }}>Day Streak</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: 12 }}>
          <BookOpen size={20} color="#00A896" style={{ marginBottom: 4 }} />
          <div className="display" style={{ fontSize: 21, fontWeight: 700 }}>
            {state.completedLessons.length}/{LESSONS.length}
          </div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#8C92AC' }}>Lessons</div>
        </div>
      </div>

      {/* Sticker / Badge Gallery */}
      <div className="section-label" style={{ marginBottom: 0 }}>
        <span>Sticker Book</span>
        <span className="chip amber">{state.unlockedBadges.length}/{BADGES.length}</span>
      </div>

      <div className="grid-3">
        {BADGES.map((badge) => {
          const unlocked = state.unlockedBadges.includes(badge.id);
          return (
            <div
              key={badge.id}
              className="card"
              style={{
                textAlign: 'center',
                padding: '12px 8px',
                background: unlocked ? badge.color : '#F6F2EB',
                opacity: unlocked ? 1 : 0.58,
                borderColor: unlocked ? '#E2D3BC' : '#EFE5D6',
              }}
            >
              <div style={{ fontSize: 30, filter: unlocked ? 'none' : 'grayscale(1)', marginBottom: 4 }}>
                {badge.emoji}
              </div>
              <div className="display" style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.15 }}>
                {badge.title}
              </div>
              <div style={{ fontSize: 10, fontWeight: 600, color: '#5A5F7A', marginTop: 2 }}>
                {unlocked ? 'Unlocked!' : badge.desc}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="section-label" style={{ marginBottom: 0 }}>
        <span>Recent Wins</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#8C92AC' }}>{totalGameWins} games won</span>
      </div>
      <div className="card" style={{ padding: 12 }}>
        {state.recentActivity.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 14, color: '#8C92AC', fontSize: 13, fontWeight: 700 }}>
            Finish a lesson or game to see your wins here!
          </div>
        ) : (
          state.recentActivity.slice(0, 6).map((item, idx) => (
            <div
              key={item.id}
              className="row-between"
              style={{
                padding: '8px 4px',
                borderBottom: idx < Math.min(state.recentActivity.length, 6) - 1 ? '1.5px solid #F3EAD9' : 'none',
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{item.label}</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#8C92AC' }}>{item.at}</div>
              </div>
              <span className="chip amber" style={{ padding: '3px 9px', fontSize: 12 }}>
                +{item.stars} ⭐
              </span>
            </div>
          ))
        )}
      </div>

      {/* Settings */}
      <div className="section-label" style={{ marginBottom: 0 }}>Settings</div>
      <div className="card stack" style={{ gap: 10 }}>
        <div className="row-between">
          <div className="row">
            {state.settings.sound ? <Volume2 size={18} color="#4A6CF7" /> : <VolumeX size={18} color="#8C92AC" />}
            <span className="display" style={{ fontSize: 15, fontWeight: 600 }}>Sound & Chimes</span>
          </div>
          <button
            className={`toggle-chip ${state.settings.sound ? 'on teal' : ''}`}
            onClick={() => toggleSetting('sound')}
          >
            {state.settings.sound ? 'On' : 'Off'}
          </button>
        </div>

        <div className="row-between">
          <div className="row">
            <Smartphone size={18} color="#7B61FF" />
            <span className="display" style={{ fontSize: 15, fontWeight: 600 }}>Vibration Feedback</span>
          </div>
          <button
            className={`toggle-chip ${state.settings.haptics ? 'on' : ''}`}
            onClick={() => toggleSetting('haptics')}
          >
            {state.settings.haptics ? 'On' : 'Off'}
          </button>
        </div>

        <div style={{ height: 1, background: '#F3EAD9' }} />

        <button
          className="btn btn-soft btn-sm"
          style={{ color: '#D93838', borderColor: '#FFD5D5' }}
          onClick={() => setShowResetGate(true)}
        >
          <Trash2 size={15} /> Reset Progress (Grown-Ups)
        </button>
      </div>

      {showResetGate && (
        <ParentGateModal
          onConfirm={() => {
            resetProgress();
            setShowResetGate(false);
          }}
          onCancel={() => setShowResetGate(false)}
        />
      )}
    </div>
  );
}
