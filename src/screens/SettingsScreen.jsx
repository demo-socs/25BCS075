import React, { useState } from 'react';
import { Volume2, VolumeX, Smartphone, Clock, ShieldCheck, Trash2, Check, Award, Minus, Plus } from 'lucide-react';
import ScreenBanner from '../components/common/ScreenBanner';
import ParentGateModal from '../components/common/ParentGateModal';
import { useApp } from '../context/AppContext';
import { AVATARS } from '../data/avatars';
import { playTap } from '../utils/sound';

export default function SettingsScreen({ onNavigate }) {
  const { state, updateProfile, toggleSetting, setDailyGoal, resetProgress } = useApp();
  const [nameInput, setNameInput] = useState(state.profile.name);
  const [savedNotice, setSavedNotice] = useState(false);
  const [showResetGate, setShowResetGate] = useState(false);

  const handleSaveName = (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (trimmed) {
      playTap(state.settings.sound);
      updateProfile({ name: trimmed.slice(0, 18) });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
    }
  };

  return (
    <div className="stack">
      <ScreenBanner
        tone="blue"
        pose="lab"
        eyebrow="App Controls"
        title="Settings"
        subtitle="Customize sound, clock format & profile"
      />

      {/* Profile Settings */}
      <div className="card card-purple stack" style={{ gap: 12 }}>
        <div className="display" style={{ fontSize: 16, fontWeight: 700, color: '#4C1D95' }}>
          Learner Profile
        </div>
        <form onSubmit={handleSaveName} className="row">
          <input
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            maxLength={18}
            aria-label="Learner name"
            style={{
              flex: 1,
              minWidth: 0,
              padding: '12px 14px',
              borderRadius: 16,
              border: '2.5px solid #DDD6FE',
              fontFamily: 'Fredoka, sans-serif',
              fontSize: 16,
              outline: 'none',
            }}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            <Check size={17} /> {savedNotice ? 'Saved!' : 'Save'}
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          {AVATARS.map((a) => {
            const active = a.id === state.profile.avatarId;
            return (
              <button
                key={a.id}
                onClick={() => {
                  playTap(state.settings.sound);
                  updateProfile({ avatarId: a.id });
                }}
                aria-label={`Select ${a.name}`}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  fontSize: 22,
                  background: active ? a.color : '#FFFFFF',
                  border: active ? '3px solid #3B3355' : '2px solid #EDE6F9',
                  transform: active ? 'scale(1.08)' : 'none',
                }}
              >
                {a.emoji}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sound, Vibration & Clock Mode */}
      <div className="card card-green stack" style={{ gap: 12 }}>
        <div className="display" style={{ fontSize: 16, fontWeight: 700, color: '#14532D' }}>
          Experience
        </div>

        <div className="row-between">
          <div className="row">
            {state.settings.sound ? <Volume2 size={20} color="#16A34A" /> : <VolumeX size={20} color="#9288B0" />}
            <div>
              <div className="display" style={{ fontSize: 15, fontWeight: 600 }}>Sound & Chimes</div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: '#635B80' }}>Ticks, celebrations & voice</div>
            </div>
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
            <Smartphone size={20} color="#7C3AED" />
            <div>
              <div className="display" style={{ fontSize: 15, fontWeight: 600 }}>Vibration Feedback</div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: '#635B80' }}>Gentle touch haptics on Android</div>
            </div>
          </div>
          <button
            className={`toggle-chip ${state.settings.haptics ? 'on' : ''}`}
            onClick={() => toggleSetting('haptics')}
          >
            {state.settings.haptics ? 'On' : 'Off'}
          </button>
        </div>

        <div className="row-between">
          <div className="row">
            <Clock size={20} color="#0284C7" />
            <div>
              <div className="display" style={{ fontSize: 15, fontWeight: 600 }}>24-Hour Clock</div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: '#635B80' }}>Show 13:00–23:59 in Lab & Routine</div>
            </div>
          </div>
          <button
            className={`toggle-chip ${state.settings.use24Hour ? 'on amber' : ''}`}
            onClick={() => toggleSetting('use24Hour')}
          >
            {state.settings.use24Hour ? '24h' : '12h'}
          </button>
        </div>
      </div>

      {/* Daily Goal Stepper */}
      <div className="card card-yellow">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <span className="display" style={{ fontSize: 15.5, fontWeight: 700, color: '#78350F' }}>
            Daily Star Goal
          </span>
          <span className="chip yellow">{state.dailyGoal} stars</span>
        </div>
        <div className="row-between">
          <button className="btn btn-soft btn-sm" onClick={() => setDailyGoal(state.dailyGoal - 5)}>
            <Minus size={16} /> 5
          </button>
          <span className="display" style={{ fontSize: 17, fontWeight: 700 }}>{state.dailyGoal} / day</span>
          <button className="btn btn-soft btn-sm" onClick={() => setDailyGoal(state.dailyGoal + 5)}>
            <Plus size={16} /> 5
          </button>
        </div>
      </div>

      {/* Navigation Shortcuts */}
      <div className="grid-2">
        <button className="btn btn-primary" onClick={() => onNavigate('parent')}>
          <ShieldCheck size={18} /> Parent View
        </button>
        <button className="btn btn-amber" onClick={() => onNavigate('rewards')}>
          <Award size={18} /> Rewards
        </button>
      </div>

      {/* Danger Zone */}
      <div className="card card-pink stack" style={{ gap: 10 }}>
        <div className="display" style={{ fontSize: 14.5, fontWeight: 700, color: '#831843' }}>
          About & Data
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#BE185D' }}>
          Clockwise Kids v1.0.0 • Package ID: <code>com.clockwisekids.app</code>
        </div>
        <button
          className="btn btn-soft btn-sm"
          style={{ color: '#DB2777', borderColor: '#FBCFE8' }}
          onClick={() => setShowResetGate(true)}
        >
          <Trash2 size={16} /> Reset All Progress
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
