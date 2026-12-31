import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, Circle, Settings, Trash2, Lock, Minus, Plus } from 'lucide-react';
import ScreenBanner from '../components/common/ScreenBanner';
import ChildProfileCard from '../components/common/ChildProfileCard';
import ProgressBar from '../components/common/ProgressBar';
import ParentGateModal from '../components/common/ParentGateModal';
import { useApp } from '../context/AppContext';
import { LESSONS } from '../data/lessons';
import { BADGES } from '../data/badges';
import { getLevelInfo } from '../data/avatars';
import { getAgeGroupInfo, getLanguageInfo } from '../data/profileOptions';

const GAME_LABELS = [
  { key: 'master_quiz', label: '10-Question Quiz', emoji: '📝' },
  { key: 'set_clock', label: 'Set the Clock', emoji: '🕰️' },
  { key: 'read_clock', label: 'Read the Clock', emoji: '👀' },
  { key: 'match_pairs', label: 'Match the Pair', emoji: '🃏' },
  { key: 'routines', label: 'Daily Routines', emoji: '🌞' },
  { key: 'order_time', label: 'Order the Times', emoji: '⏱️' },
  { key: 'duration', label: 'Elapsed Time', emoji: '⏳' },
  { key: 'elapsed', label: 'Before & After', emoji: '🚀' },
];

export default function ParentDashboardScreen({ onNavigate }) {
  const { state, updateProfile, setDailyGoal, resetProgress } = useApp();
  const [unlocked, setUnlocked] = useState(false);
  const [showResetGate, setShowResetGate] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);

  const { current } = getLevelInfo(state.stars);
  const ageInfo = getAgeGroupInfo(state.profile.ageGroup);
  const langInfo = getLanguageInfo(state.profile.language);
  const totalWins = Object.values(state.gameWins).reduce((sum, v) => sum + v, 0);
  const lessonPct = Math.round((state.completedLessons.length / LESSONS.length) * 100);

  if (!unlocked) {
    return (
      <div className="stack">
        <ScreenBanner
          tone="purple"
          pose="learn"
          eyebrow="For Grown-Ups"
          title="Parent Dashboard"
          subtitle="Track learning progress & set daily goals"
        />

        <div className="card" style={{ textAlign: 'center', padding: 24 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              background: '#F3E8FF',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 12px',
            }}
          >
            <Lock size={30} color="#7C3AED" />
          </div>
          <h2 className="display" style={{ margin: '0 0 6px', fontSize: 21 }}>Quick Grown-Up Check</h2>
          <p style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 600, color: '#635B80' }}>
            What is <strong>8 + 7</strong>?
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (Number(gateInput.trim()) === 15) {
                setUnlocked(true);
                setGateError(false);
              } else {
                setGateError(true);
              }
            }}
            className="stack"
          >
            <input
              type="number"
              inputMode="numeric"
              value={gateInput}
              onChange={(e) => {
                setGateInput(e.target.value);
                setGateError(false);
              }}
              placeholder="Enter answer"
              style={{
                padding: '13px 16px',
                borderRadius: 16,
                border: `2.5px solid ${gateError ? '#EC4899' : '#DDD6FE'}`,
                fontFamily: 'Fredoka, sans-serif',
                fontSize: 19,
                textAlign: 'center',
                outline: 'none',
              }}
            />
            {gateError && (
              <span style={{ color: '#DB2777', fontSize: 13, fontWeight: 700 }}>
                Not quite — try 8 + 7 again!
              </span>
            )}
            <button type="submit" className="btn btn-primary btn-block">
              <ShieldCheck size={19} /> Open Parent Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="stack">
      <ScreenBanner
        tone="purple"
        pose="learn"
        eyebrow={`${ageInfo.emoji} ${ageInfo.label} • ${langInfo.flag} ${langInfo.native}`}
        title="Parent Dashboard"
        subtitle={`${state.profile.name} • Lv.${current.level} ${current.title}`}
      />

      {/* Inline Child Profile Editor */}
      <ChildProfileCard
        profile={state.profile}
        soundEnabled={state.settings.sound}
        hapticsEnabled={state.settings.haptics}
        onSave={updateProfile}
      />

      {/* High-level Metrics */}
      <div className="grid-2">
        <div className="card card-yellow" style={{ padding: 14, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 28, fontWeight: 700, color: '#78350F' }}>
            {state.stars}
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#B45309' }}>Total Stars Earned</div>
        </div>
        <div className="card card-green" style={{ padding: 14, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 28, fontWeight: 700, color: '#14532D' }}>
            {lessonPct}%
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#15803D' }}>Lessons Completed</div>
        </div>
        <div className="card card-pink" style={{ padding: 14, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 28, fontWeight: 700, color: '#831843' }}>
            {totalWins}
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#BE185D' }}>Games Won</div>
        </div>
        <div className="card card-blue" style={{ padding: 14, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 28, fontWeight: 700, color: '#0C4A6E' }}>
            {state.unlockedBadges.length}/{BADGES.length}
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0284C7' }}>Badges Unlocked</div>
        </div>
      </div>

      {/* Daily Goal Control */}
      <div className="card card-blue">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span className="display" style={{ fontSize: 16, fontWeight: 700, color: '#0C4A6E' }}>
            Daily Star Goal
          </span>
          <span className="chip blue">{state.dailyStarsToday} / {state.dailyGoal} today</span>
        </div>
        <ProgressBar value={state.dailyStarsToday} max={state.dailyGoal} />
        <div className="row-between" style={{ marginTop: 12 }}>
          <button
            className="btn btn-soft btn-sm"
            onClick={() => setDailyGoal(state.dailyGoal - 5)}
            aria-label="Decrease daily goal"
          >
            <Minus size={16} /> 5
          </button>
          <span className="display" style={{ fontSize: 18, fontWeight: 700 }}>
            {state.dailyGoal} stars / day
          </span>
          <button
            className="btn btn-soft btn-sm"
            onClick={() => setDailyGoal(state.dailyGoal + 5)}
            aria-label="Increase daily goal"
          >
            <Plus size={16} /> 5
          </button>
        </div>
      </div>

      {/* Lesson Checklist */}
      <div className="section-label"><span>Lesson Mastery</span></div>
      <div className="card" style={{ padding: 12 }}>
        {LESSONS.map((lesson, idx) => {
          const done = state.completedLessons.includes(lesson.id);
          return (
            <div
              key={lesson.id}
              className="row-between"
              style={{
                padding: '10px 6px',
                borderBottom: idx < LESSONS.length - 1 ? '2px dashed #EDE6F9' : 'none',
              }}
            >
              <div className="row" style={{ gap: 10 }}>
                <span style={{ fontSize: 20 }}>{lesson.emoji}</span>
                <div>
                  <div className="display" style={{ fontSize: 14.5, fontWeight: 700 }}>{lesson.title}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: '#9288B0' }}>{lesson.subtitle}</div>
                </div>
              </div>
              {done ? (
                <CheckCircle2 size={21} color="#16A34A" />
              ) : (
                <Circle size={20} color="#DCD2F2" />
              )}
            </div>
          );
        })}
      </div>

      {/* Game Wins Breakdown */}
      <div className="section-label"><span>Practice Games Summary</span></div>
      <div className="card" style={{ padding: 12 }}>
        {GAME_LABELS.map((g, idx) => (
          <div
            key={g.key}
            className="row-between"
            style={{
              padding: '9px 6px',
              borderBottom: idx < GAME_LABELS.length - 1 ? '2px dashed #EDE6F9' : 'none',
            }}
          >
            <span className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
              {g.emoji} {g.label}
            </span>
            <span className="chip pink" style={{ padding: '3px 10px', fontSize: 12 }}>
              {state.gameWins[g.key] || 0} wins
            </span>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid-2">
        <button className="btn btn-primary" onClick={() => onNavigate('settings')}>
          <Settings size={18} /> Settings
        </button>
        <button
          className="btn btn-soft"
          style={{ color: '#DB2777', borderColor: '#FBCFE8' }}
          onClick={() => setShowResetGate(true)}
        >
          <Trash2 size={18} /> Reset Data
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
