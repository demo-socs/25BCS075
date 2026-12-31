import React, { useState } from 'react';
import { Volume2, VolumeX, Mic, MicOff, Smartphone, Clock, ShieldCheck, Trash2, Award, Minus, Plus } from 'lucide-react';
import ScreenBanner from '../components/common/ScreenBanner';
import ChildProfileCard from '../components/common/ChildProfileCard';
import ParentGateModal from '../components/common/ParentGateModal';
import { useApp } from '../context/AppContext';
import { playCorrect, speakText } from '../utils/sound';

export default function SettingsScreen({ onNavigate }) {
  const { state, updateProfile, toggleSetting, setVolume, setDailyGoal, resetProgress } = useApp();
  const [showResetGate, setShowResetGate] = useState(false);
  const volumePct = Math.round((state.settings.volume ?? 0.8) * 100);

  return (
    <div className="stack">
      <ScreenBanner
        tone="blue"
        pose="lab"
        eyebrow="No Login Needed"
        title="Settings"
        subtitle="Edit child profile, sound & clock format"
      />

      {/* Complete Child Profile Editor (Nickname, Avatar, Age Group, Language) */}
      <ChildProfileCard
        profile={state.profile}
        soundEnabled={state.settings.sound}
        hapticsEnabled={state.settings.haptics}
        onSave={updateProfile}
      />

      {/* Sound, Vibration & Clock Mode */}
      <div className="card card-green stack" style={{ gap: 12 }}>
        <div className="display" style={{ fontSize: 16, fontWeight: 700, color: '#14532D' }}>
          Experience
        </div>

        <div className="row-between">
          <div className="row">
            {state.settings.sound ? <Volume2 size={20} color="#16A34A" /> : <VolumeX size={20} color="#9288B0" />}
            <div>
              <div className="display" style={{ fontSize: 15, fontWeight: 600 }}>Sound &amp; Chimes</div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: '#635B80' }}>Success chimes, ticks &amp; retry sounds</div>
            </div>
          </div>
          <button
            className={`toggle-chip ${state.settings.sound ? 'on teal' : ''}`}
            onClick={() => toggleSetting('sound')}
          >
            {state.settings.sound ? 'On' : 'Muted'}
          </button>
        </div>

        {/* Master Volume Slider */}
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 16,
            background: 'rgba(255,255,255,0.75)',
            border: '2px solid #BBF7D0',
          }}
        >
          <div className="row-between" style={{ marginBottom: 6 }}>
            <span className="display" style={{ fontSize: 13.5, fontWeight: 700, color: '#14532D' }}>
              Volume Level
            </span>
            <span className="chip green" style={{ padding: '2px 8px', fontSize: 11 }}>
              {volumePct}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={state.settings.sound ? (state.settings.volume ?? 0.8) : 0}
            onChange={(e) => setVolume(e.target.value)}
            aria-label="Master volume"
            style={{ width: '100%', accentColor: '#16A34A' }}
          />
          <button
            type="button"
            className="btn btn-soft btn-sm btn-block"
            style={{ marginTop: 8, minHeight: 38, fontSize: 13 }}
            onClick={() => {
              playCorrect(true);
              speakText('Hello! Voice assistance is ready to help you learn to tell time!', true);
            }}
          >
            <Volume2 size={15} /> Test Sound &amp; Voice
          </button>
        </div>

        <div className="row-between">
          <div className="row">
            {state.settings.voice !== false ? <Mic size={20} color="#0284C7" /> : <MicOff size={20} color="#9288B0" />}
            <div>
              <div className="display" style={{ fontSize: 15, fontWeight: 600 }}>Voice Assistance</div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: '#635B80' }}>Reads lessons, questions &amp; times aloud</div>
            </div>
          </div>
          <button
            className={`toggle-chip ${state.settings.voice !== false ? 'on teal' : ''}`}
            onClick={() => toggleSetting('voice')}
          >
            {state.settings.voice !== false ? 'On' : 'Off'}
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

      {/* About & Data */}
      <div className="card card-pink stack" style={{ gap: 10 }}>
        <div className="display" style={{ fontSize: 14.5, fontWeight: 700, color: '#831843' }}>
          About & Data
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#BE185D' }}>
          Clockwise Kids v1.0.0 • Saved locally • <code>com.clockwisekids.app</code>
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
