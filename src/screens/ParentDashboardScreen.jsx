import React, { useMemo, useState } from 'react';
import { ShieldCheck, CheckCircle2, Circle, Settings, Trash2, Lock, Minus, Plus, Award, FileText } from 'lucide-react';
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
  { key: 'master_quiz', label: '10-Q Quiz', emoji: '📝', color: '#FBBF24' },
  { key: 'set_clock', label: 'Set Clock', emoji: '🕰️', color: '#F472B6' },
  { key: 'read_clock', label: 'Read Clock', emoji: '👀', color: '#34D399' },
  { key: 'match_pairs', label: 'Match Pair', emoji: '🃏', color: '#38BDF8' },
  { key: 'routines', label: 'Routines', emoji: '🌞', color: '#FB923C' },
  { key: 'order_time', label: 'Order Time', emoji: '⏱️', color: '#60A5FA' },
  { key: 'duration', label: 'Elapsed', emoji: '⏳', color: '#4ADE80' },
  { key: 'elapsed', label: 'Before/Aft', emoji: '🚀', color: '#A78BFA' },
];

function AccuracyDonut({ correct, incorrect, accuracy }) {
  const total = correct + incorrect;
  const r = 46;
  const circumference = 2 * Math.PI * r;
  const correctLen = total > 0 ? (correct / total) * circumference : 0;
  const incorrectLen = total > 0 ? (incorrect / total) * circumference : 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, justifyContent: 'center' }}>
      <div style={{ position: 'relative', width: 120, height: 120, flexShrink: 0 }}>
        <svg viewBox="0 0 120 120" width={120} height={120}>
          <circle cx="60" cy="60" r={r} fill="none" stroke="#EDE6F9" strokeWidth="14" />
          {total > 0 && (
            <>
              <circle
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke="#22C55E"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${correctLen} ${circumference}`}
                transform="rotate(-90 60 60)"
              />
              {incorrect > 0 && (
                <circle
                  cx="60"
                  cy="60"
                  r={r}
                  fill="none"
                  stroke="#EC4899"
                  strokeWidth="14"
                  strokeDasharray={`${incorrectLen} ${circumference}`}
                  strokeDashoffset={-correctLen}
                  transform="rotate(-90 60 60)"
                />
              )}
            </>
          )}
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span className="display" style={{ fontSize: 22, fontWeight: 700, color: '#3B3355', lineHeight: 1 }}>
            {accuracy}%
          </span>
          <span style={{ fontSize: 10.5, fontWeight: 800, color: '#9288B0', marginTop: 2 }}>
            ACCURACY
          </span>
        </div>
      </div>

      <div className="stack" style={{ gap: 8, textAlign: 'left', flex: 1 }}>
        <div className="row" style={{ gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#7C3AED', flexShrink: 0 }} />
          <div>
            <div className="display" style={{ fontSize: 15, fontWeight: 700 }}>{total} Attempted</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#9288B0' }}>Questions answered</div>
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#22C55E', flexShrink: 0 }} />
          <div>
            <div className="display" style={{ fontSize: 15, fontWeight: 700, color: '#15803D' }}>{correct} Correct</div>
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#EC4899', flexShrink: 0 }} />
          <div>
            <div className="display" style={{ fontSize: 15, fontWeight: 700, color: '#BE185D' }}>{incorrect} Incorrect</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ParentDashboardScreen({ onNavigate }) {
  const { state, updateProfile, setDailyGoal, resetProgress } = useApp();
  const [unlocked, setUnlocked] = useState(false);
  const [showResetGate, setShowResetGate] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);

  const verification = useMemo(() => {
    const a = 5 + Math.floor(Math.random() * 6);
    const b = 4 + Math.floor(Math.random() * 6);
    return { a, b, answer: a + b };
  }, []);

  const { current } = getLevelInfo(state.stars);
  const ageInfo = getAgeGroupInfo(state.profile.ageGroup);
  const langInfo = getLanguageInfo(state.profile.language);
  const totalWins = Object.values(state.gameWins).reduce((sum, v) => sum + v, 0);
  const lessonPct = Math.round((state.completedLessons.length / LESSONS.length) * 100);
  const maxGameWins = Math.max(1, ...Object.values(state.gameWins || {}));

  const attempted = state.stats?.attemptedQuestions || 0;
  const correct = state.stats?.correctAnswers || 0;
  const incorrect = state.stats?.incorrectAnswers || 0;
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

  if (!unlocked) {
    return (
      <div className="stack">
        <ScreenBanner
          tone="purple"
          pose="learn"
          eyebrow="For Grown-Ups"
          title="Parent Dashboard"
          subtitle="Track learning progress, charts & goals"
        />

        <div className="card" style={{ textAlign: 'center', padding: 24 }}>
          <div
            style={{
              width: 66,
              height: 66,
              borderRadius: 22,
              background: '#F3E8FF',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 12px',
            }}
          >
            <Lock size={30} color="#7C3AED" />
          </div>
          <h2 className="display" style={{ margin: '0 0 6px', fontSize: 21 }}>Parent Verification</h2>
          <p style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 700, color: '#635B80' }}>
            Please solve to unlock: <strong>{verification.a} + {verification.b} = ?</strong>
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (Number(gateInput.trim()) === verification.answer) {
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
                Not quite — try {verification.a} + {verification.b} again!
              </span>
            )}
            <button type="submit" className="btn btn-primary btn-block">
              <ShieldCheck size={19} /> Unlock Parent Dashboard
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

      {/* Key Metrics Grid */}
      <div className="grid-2">
        <div className="card card-yellow" style={{ padding: 14, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 28, fontWeight: 700, color: '#78350F' }}>
            {state.stars}
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#B45309' }}>Earned Stars ⭐</div>
        </div>
        <div className="card card-green" style={{ padding: 14, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 28, fontWeight: 700, color: '#14532D' }}>
            {state.completedLessons.length}/{LESSONS.length}
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#15803D' }}>Lessons ({lessonPct}%)</div>
        </div>
        <div className="card card-pink" style={{ padding: 14, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 28, fontWeight: 700, color: '#831843' }}>
            {accuracy}%
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#BE185D' }}>Quiz Accuracy</div>
        </div>
        <div className="card card-blue" style={{ padding: 14, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 28, fontWeight: 700, color: '#0C4A6E' }}>
            {state.unlockedBadges.length}/{BADGES.length}
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0284C7' }}>Achievements 🏆</div>
        </div>
      </div>

      {/* Colorful Donut Chart: Answer Accuracy */}
      <div className="card" style={{ padding: 16 }}>
        <div className="row-between" style={{ marginBottom: 12 }}>
          <span className="display" style={{ fontSize: 16, fontWeight: 700, color: '#3B3355' }}>
            Answer Accuracy Chart
          </span>
          <span className="chip green" style={{ padding: '3px 10px', fontSize: 11.5 }}>
            Saved locally
          </span>
        </div>
        <AccuracyDonut correct={correct} incorrect={incorrect} accuracy={accuracy} />
        {attempted === 0 && (
          <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 700, color: '#9288B0', marginTop: 10 }}>
            Complete quizzes or games to populate live answer statistics!
          </div>
        )}
      </div>

      {/* Colorful Bar Chart: Activity Wins */}
      <div className="card card-blue" style={{ padding: 16 }}>
        <div className="row-between" style={{ marginBottom: 10 }}>
          <span className="display" style={{ fontSize: 16, fontWeight: 700, color: '#0C4A6E' }}>
            Games &amp; Quizzes Chart
          </span>
          <span className="chip blue" style={{ padding: '3px 10px', fontSize: 11.5 }}>
            {totalWins} wins
          </span>
        </div>

        <div className="stack" style={{ gap: 9 }}>
          {GAME_LABELS.map((g) => {
            const count = state.gameWins[g.key] || 0;
            const widthPct = count > 0 ? Math.max(8, Math.round((count / maxGameWins) * 100)) : 0;
            return (
              <div key={g.key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 92, fontSize: 12, fontWeight: 700, color: '#3B3355', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {g.emoji} {g.label}
                </span>
                <div style={{ flex: 1, height: 14, borderRadius: 99, background: 'rgba(255,255,255,0.85)', overflow: 'hidden', border: '1.5px solid #E0E7FF' }}>
                  <div
                    style={{
                      width: `${widthPct}%`,
                      height: '100%',
                      borderRadius: 99,
                      background: g.color,
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
                <span className="display" style={{ width: 22, textAlign: 'right', fontSize: 12.5, fontWeight: 700, color: '#0C4A6E' }}>
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Goal Control */}
      <div className="card card-yellow">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span className="display" style={{ fontSize: 16, fontWeight: 700, color: '#78350F' }}>
            Daily Star Goal
          </span>
          <span className="chip yellow">{state.dailyStarsToday} / {state.dailyGoal} today</span>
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

      {/* Lesson Mastery Checklist */}
      <div className="section-label">
        <span>Lesson Progress</span>
        <span className="chip green">{lessonPct}%</span>
      </div>
      <div className="card" style={{ padding: 12 }}>
        <div style={{ marginBottom: 10 }}>
          <ProgressBar value={state.completedLessons.length} max={LESSONS.length} />
        </div>
        {LESSONS.map((lesson, idx) => {
          const done = state.completedLessons.includes(lesson.id);
          return (
            <div
              key={lesson.id}
              className="row-between"
              style={{
                padding: '9px 6px',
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

      {/* Unlocked Achievements Snapshot */}
      <div className="section-label">
        <span>Achievements</span>
        <button
          style={{ fontSize: 12.5, fontWeight: 700, color: '#7C3AED' }}
          onClick={() => onNavigate('rewards')}
        >
          View All →
        </button>
      </div>
      <div className="card" style={{ padding: 12 }}>
        {state.unlockedBadges.length === 0 ? (
          <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 700, color: '#9288B0', padding: 10 }}>
            <Award size={20} style={{ verticalAlign: -4, marginRight: 6 }} />
            No badges unlocked yet — earn your first star to unlock Time Beginner!
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {BADGES.filter((b) => state.unlockedBadges.includes(b.id)).map((badge) => (
              <span
                key={badge.id}
                className="chip"
                style={{ background: badge.color, color: '#3B3355', border: '1.5px solid #FFFFFF' }}
              >
                {badge.emoji} {badge.title}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Detailed Printable Learning Reports Button */}
      <button
        type="button"
        className="btn btn-blue btn-block"
        onClick={() => onNavigate('reports')}
      >
        <FileText size={19} /> View Detailed Report &amp; Export PDF
      </button>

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
