import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Sun,
  Moon,
  Type,
  Sparkles,
  Globe,
  Smartphone,
  Clock,
  ShieldCheck,
  Trash2,
  Award,
  Minus,
  Plus,
} from 'lucide-react';
import ScreenBanner from '../components/common/ScreenBanner';
import ChildProfileCard from '../components/common/ChildProfileCard';
import ParentGateModal from '../components/common/ParentGateModal';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../data/profileOptions';
import { playCorrect, playTap, speakText } from '../utils/sound';

export default function SettingsScreen({ onNavigate }) {
  const {
    state,
    tr,
    updateProfile,
    toggleSetting,
    setSetting,
    setVolume,
    setDailyGoal,
    resetProgress,
  } = useApp();
  const [showResetGate, setShowResetGate] = useState(false);

  const volumePct = Math.round((state.settings.volume ?? 0.8) * 100);
  const currentTheme = state.settings.theme || 'light';
  const currentTextSize = state.settings.textSize || 'normal';
  const animationsOn = state.settings.animations !== false;

  return (
    <div className="stack">
      <ScreenBanner
        tone="blue"
        pose="lab"
        eyebrow="Saved Locally"
        title={tr('settings.title')}
        subtitle={tr('settings.subtitle')}
      />

      {/* Display & Accessibility Card: Theme, Text Size, Animations */}
      <div className="card card-purple stack" style={{ gap: 14 }}>
        <div className="display" style={{ fontSize: 16.5, fontWeight: 700 }}>
          {tr('settings.display')}
        </div>

        {/* Light / Dark Theme */}
        <div>
          <div className="row" style={{ gap: 6, marginBottom: 8, fontSize: 13, fontWeight: 800 }}>
            {currentTheme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
            <span>{tr('settings.appTheme')}</span>
          </div>
          <div className="segmented" role="group" aria-label="App theme">
            <button
              type="button"
              className={`segmented-btn ${currentTheme === 'light' ? 'active' : ''}`}
              onClick={() => {
                playTap(state.settings.sound);
                setSetting('theme', 'light');
              }}
            >
              {tr('settings.light')}
            </button>
            <button
              type="button"
              className={`segmented-btn ${currentTheme === 'dark' ? 'active' : ''}`}
              onClick={() => {
                playTap(state.settings.sound);
                setSetting('theme', 'dark');
              }}
            >
              {tr('settings.dark')}
            </button>
          </div>
        </div>

        {/* Text Size */}
        <div>
          <div className="row" style={{ gap: 6, marginBottom: 8, fontSize: 13, fontWeight: 800 }}>
            <Type size={16} />
            <span>{tr('settings.textSize')}</span>
          </div>
          <div className="segmented" role="group" aria-label="Text size">
            {[
              { id: 'normal', label: 'A Normal' },
              { id: 'large', label: 'A+ Large' },
              { id: 'xlarge', label: 'A++ XL' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`segmented-btn ${currentTextSize === opt.id ? 'active' : ''}`}
                onClick={() => {
                  playTap(state.settings.sound);
                  setSetting('textSize', opt.id);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Animation Controls */}
        <div className="row-between">
          <div className="row">
            <Sparkles size={20} color="#A78BFA" />
            <div>
              <div className="display" style={{ fontSize: 15, fontWeight: 600 }}>{tr('settings.animations')}</div>
              <div style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.8 }}>
                {tr('settings.animationsDesc')}
              </div>
            </div>
          </div>
          <button
            type="button"
            className={`toggle-chip ${animationsOn ? 'on' : ''}`}
            onClick={() => {
              playTap(state.settings.sound);
              setSetting('animations', !animationsOn);
            }}
          >
            {animationsOn ? tr('common.on') : tr('common.off')}
          </button>
        </div>
      </div>

      {/* Quick Language Selector */}
      <div className="card card-yellow stack" style={{ gap: 10 }}>
        <div className="row" style={{ gap: 7 }}>
          <Globe size={18} color="#B45309" />
          <span className="display" style={{ fontSize: 16, fontWeight: 700 }}>
            {tr('settings.language')}
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {LANGUAGES.map((lang) => {
            const active = (state.profile.language || 'en') === lang.id;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => {
                  playTap(state.settings.sound);
                  updateProfile({ language: lang.id });
                }}
                className={`toggle-chip ${active ? 'on amber' : ''}`}
              >
                <span>{lang.flag}</span>
                <span>{lang.native}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sound, Volume, Voice, Vibration & Clock Mode */}
      <div className="card card-green stack" style={{ gap: 12 }}>
        <div className="display" style={{ fontSize: 16.5, fontWeight: 700 }}>
          {tr('settings.soundVoice')}
        </div>

        <div className="row-between">
          <div className="row">
            {state.settings.sound ? <Volume2 size={20} color="#16A34A" /> : <VolumeX size={20} color="#9288B0" />}
            <div>
              <div className="display" style={{ fontSize: 15, fontWeight: 600 }}>{tr('settings.soundChimes')}</div>
              <div style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.8 }}>{tr('settings.soundChimesDesc')}</div>
            </div>
          </div>
          <button
            type="button"
            className={`toggle-chip ${state.settings.sound ? 'on teal' : ''}`}
            onClick={() => toggleSetting('sound')}
          >
            {state.settings.sound ? tr('common.on') : tr('common.muted')}
          </button>
        </div>

        <div
          style={{
            padding: '10px 12px',
            borderRadius: 16,
            background: 'rgba(255,255,255,0.2)',
            border: '2px solid rgba(74, 222, 128, 0.45)',
          }}
        >
          <div className="row-between" style={{ marginBottom: 6 }}>
            <span className="display" style={{ fontSize: 13.5, fontWeight: 700 }}>
              {tr('settings.volumeLevel')}
            </span>
            <span className="chip green" style={{ padding: '2px 8px', fontSize: 11 }}>
              {state.settings.sound ? `${volumePct}%` : tr('common.muted')}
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
            style={{ width: '100%', accentColor: '#16A34A', height: 28 }}
          />
          <button
            type="button"
            className="btn btn-soft btn-sm btn-block"
            style={{ marginTop: 6 }}
            onClick={() => {
              playCorrect(true);
              speakText('Hello! Voice assistance is ready to help you learn to tell time!', true);
            }}
          >
            <Volume2 size={16} /> {tr('settings.testSound')}
          </button>
        </div>

        <div className="row-between">
          <div className="row">
            {state.settings.voice !== false ? <Mic size={20} color="#0284C7" /> : <MicOff size={20} color="#9288B0" />}
            <div>
              <div className="display" style={{ fontSize: 15, fontWeight: 600 }}>{tr('settings.voiceAssist')}</div>
              <div style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.8 }}>{tr('settings.voiceAssistDesc')}</div>
            </div>
          </div>
          <button
            type="button"
            className={`toggle-chip ${state.settings.voice !== false ? 'on teal' : ''}`}
            onClick={() => toggleSetting('voice')}
          >
            {state.settings.voice !== false ? tr('common.on') : tr('common.off')}
          </button>
        </div>

        <div className="row-between">
          <div className="row">
            <Smartphone size={20} color="#7C3AED" />
            <div>
              <div className="display" style={{ fontSize: 15, fontWeight: 600 }}>{tr('settings.vibration')}</div>
              <div style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.8 }}>{tr('settings.vibrationDesc')}</div>
            </div>
          </div>
          <button
            type="button"
            className={`toggle-chip ${state.settings.haptics ? 'on' : ''}`}
            onClick={() => toggleSetting('haptics')}
          >
            {state.settings.haptics ? tr('common.on') : tr('common.off')}
          </button>
        </div>

        <div className="row-between">
          <div className="row">
            <Clock size={20} color="#0284C7" />
            <div>
              <div className="display" style={{ fontSize: 15, fontWeight: 600 }}>{tr('settings.clock24')}</div>
              <div style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.8 }}>{tr('settings.clock24Desc')}</div>
            </div>
          </div>
          <button
            type="button"
            className={`toggle-chip ${state.settings.use24Hour ? 'on amber' : ''}`}
            onClick={() => toggleSetting('use24Hour')}
          >
            {state.settings.use24Hour ? '24h' : '12h'}
          </button>
        </div>
      </div>

      {/* Complete Child Profile Editor */}
      <ChildProfileCard
        profile={state.profile}
        soundEnabled={state.settings.sound}
        hapticsEnabled={state.settings.haptics}
        onSave={updateProfile}
      />

      {/* Daily Goal Stepper */}
      <div className="card card-blue">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <span className="display" style={{ fontSize: 15.5, fontWeight: 700 }}>
            {tr('settings.dailyGoal')}
          </span>
          <span className="chip blue">{state.dailyGoal} {tr('home.stars')}</span>
        </div>
        <div className="row-between">
          <button type="button" className="btn btn-soft btn-sm" onClick={() => setDailyGoal(state.dailyGoal - 5)}>
            <Minus size={16} /> 5
          </button>
          <span className="display" style={{ fontSize: 17, fontWeight: 700 }}>{state.dailyGoal} / day</span>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => setDailyGoal(state.dailyGoal + 5)}>
            <Plus size={16} /> 5
          </button>
        </div>
      </div>

      {/* Navigation Shortcuts */}
      <div className="grid-2">
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('parent')}>
          <ShieldCheck size={18} /> {tr('settings.parentView')}
        </button>
        <button type="button" className="btn btn-amber" onClick={() => onNavigate('rewards')}>
          <Award size={18} /> {tr('settings.rewards')}
        </button>
      </div>

      {/* About & Reset Progress */}
      <div className="card card-pink stack" style={{ gap: 10 }}>
        <div className="display" style={{ fontSize: 14.5, fontWeight: 700 }}>
          {tr('settings.aboutData')}
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.9 }}>
          Clockwise Kids v1.0.0 • Saved locally • <code>com.clockwisekids.app</code>
        </div>
        <button
          type="button"
          className="btn btn-soft btn-sm"
          style={{ color: '#DB2777', borderColor: '#FBCFE8' }}
          onClick={() => setShowResetGate(true)}
        >
          <Trash2 size={16} /> {tr('settings.resetAll')}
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
