import React, { useMemo } from 'react';
import { Printer, CheckCircle2, Circle, TrendingUp, Calendar, Award } from 'lucide-react';
import ProgressBar from '../components/common/ProgressBar';
import { useApp } from '../context/AppContext';
import { LESSONS } from '../data/lessons';
import { BADGES } from '../data/badges';
import { getLevelInfo } from '../data/avatars';
import { getAgeGroupInfo, getLanguageInfo } from '../data/profileOptions';

function getLast7Days(weeklyActivity = {}) {
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${day}`;
    const label = d.toLocaleDateString([], { weekday: 'short' });
    const entry = weeklyActivity[key] || { stars: 0, lessons: 0, games: 0, attempted: 0, correct: 0 };
    days.push({ key, label, ...entry });
  }
  return days;
}

export default function LearningReportScreen() {
  const { state } = useApp();

  const { current } = getLevelInfo(state.stars);
  const ageInfo = getAgeGroupInfo(state.profile.ageGroup);
  const langInfo = getLanguageInfo(state.profile.language);

  const attempted = state.stats?.attemptedQuestions || 0;
  const correct = state.stats?.correctAnswers || 0;
  const incorrect = state.stats?.incorrectAnswers || 0;
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const totalWins = Object.values(state.gameWins || {}).reduce((sum, v) => sum + v, 0);
  const lessonPct = Math.round((state.completedLessons.length / LESSONS.length) * 100);

  const hasLesson = (id) => state.completedLessons.includes(id);

  // Topic-wise progress computed strictly from real saved data
  const topics = useMemo(() => {
    const gw = state.gameWins || {};
    const calcPct = (doneParts, totalParts) =>
      Math.min(100, Math.round((doneParts / totalParts) * 100));

    return [
      {
        id: 'full-hours',
        title: 'Full Hours (O’Clock)',
        emoji: '☀️',
        color: '#F59E0B',
        pct: calcPct((hasLesson('full-hours') ? 1 : 0) + Math.min(1, gw.set_clock || 0), 2),
        detail: `${hasLesson('full-hours') ? 'Lesson done' : 'Lesson pending'} • ${gw.set_clock || 0} Set Clock wins`,
      },
      {
        id: 'half-hours',
        title: 'Half Hours (:30)',
        emoji: '🌗',
        color: '#0EA5E9',
        pct: calcPct((hasLesson('half-hours') ? 1 : 0) + Math.min(1, gw.set_clock || 0), 2),
        detail: `${hasLesson('half-hours') ? 'Lesson done' : 'Lesson pending'} • ${gw.set_clock || 0} Set Clock wins`,
      },
      {
        id: 'minutes',
        title: 'Minutes (5m, 10m & Exact)',
        emoji: '✋',
        color: '#7C3AED',
        pct: calcPct((hasLesson('reading-minutes') ? 1 : 0) + (hasLesson('exact-minutes') ? 1 : 0), 2),
        detail: `${(hasLesson('reading-minutes') ? 1 : 0) + (hasLesson('exact-minutes') ? 1 : 0)} / 2 minute lessons completed`,
      },
      {
        id: 'clock-reading',
        title: 'Clock Reading',
        emoji: '👀',
        color: '#10B981',
        pct: calcPct(
          (hasLesson('clock-numbers') ? 1 : 0) +
            (hasLesson('hour-hand') ? 1 : 0) +
            (hasLesson('minute-hand') ? 1 : 0) +
            Math.min(1, (gw.read_clock || 0) + (gw.master_quiz || 0)),
          4
        ),
        detail: `${(gw.read_clock || 0) + (gw.master_quiz || 0)} reading & quiz wins`,
      },
      {
        id: 'daily-routines',
        title: 'Daily Routines & Ordering',
        emoji: '🌞',
        color: '#EC4899',
        pct: calcPct(Math.min(2, (gw.routines || 0) + (gw.order_time || 0)), 2),
        detail: `${gw.routines || 0} routine • ${gw.order_time || 0} order wins`,
      },
      {
        id: 'elapsed-time',
        title: 'Elapsed & Before/After',
        emoji: '⏳',
        color: '#6366F1',
        pct: calcPct(Math.min(2, (gw.duration || 0) + (gw.elapsed || 0)), 2),
        detail: `${gw.duration || 0} elapsed • ${gw.elapsed || 0} before/after wins`,
      },
    ];
  }, [state.completedLessons, state.gameWins]);

  const weeklyDays = useMemo(() => getLast7Days(state.weeklyActivity), [state.weeklyActivity]);
  const maxDailyStars = Math.max(5, ...weeklyDays.map((d) => d.stars));
  const weeklyStars = weeklyDays.reduce((s, d) => s + d.stars, 0);
  const weeklyLessons = weeklyDays.reduce((s, d) => s + d.lessons, 0);
  const weeklyGames = weeklyDays.reduce((s, d) => s + d.games, 0);

  const generatedAt = new Date().toLocaleDateString([], {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="stack print-report-root">
      {/* Header Banner */}
      <div className="card card-blue" style={{ padding: 18 }}>
        <div className="row-between" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div>
            <span className="chip blue" style={{ marginBottom: 6 }}>
              Clockwise Kids • Learning Report
            </span>
            <h1 className="display" style={{ margin: '0 0 4px', fontSize: 22, color: '#0C4A6E' }}>
              {state.profile.name}’s Progress Report
            </h1>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0284C7' }}>
              {ageInfo.emoji} {ageInfo.label} • {langInfo.flag} {langInfo.label} • Lv.{current.level} {current.title}
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#635B80', marginTop: 4 }}>
              Generated on {generatedAt} • Saved locally
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm no-print"
            onClick={handlePrint}
            style={{ flexShrink: 0 }}
          >
            <Printer size={16} /> Print / PDF
          </button>
        </div>
      </div>

      {/* Overall Summary KPIs */}
      <div className="grid-2">
        <div className="card card-yellow" style={{ padding: 13, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 24, fontWeight: 700, color: '#78350F' }}>
            {state.stars}
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#B45309' }}>Total Stars Earned</div>
        </div>
        <div className="card card-green" style={{ padding: 13, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 24, fontWeight: 700, color: '#14532D' }}>
            {accuracy}%
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#15803D' }}>
            Accuracy ({correct}/{attempted})
          </div>
        </div>
        <div className="card card-purple" style={{ padding: 13, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 24, fontWeight: 700, color: '#4C1D95' }}>
            {state.completedLessons.length}/{LESSONS.length}
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#7C3AED' }}>
            Lessons Completed ({lessonPct}%)
          </div>
        </div>
        <div className="card card-pink" style={{ padding: 13, textAlign: 'center' }}>
          <div className="display" style={{ fontSize: 24, fontWeight: 700, color: '#831843' }}>
            {totalWins}
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#BE185D' }}>
            Games Won • {incorrect} Missed
          </div>
        </div>
      </div>

      {/* Topic-Wise Progress */}
      <div className="card" style={{ padding: 16 }}>
        <div className="row" style={{ gap: 8, marginBottom: 12 }}>
          <TrendingUp size={19} color="#7C3AED" />
          <span className="display" style={{ fontSize: 16.5, fontWeight: 700, color: '#3B3355' }}>
            Topic-Wise Progress
          </span>
        </div>

        <div className="stack" style={{ gap: 12 }}>
          {topics.map((topic) => (
            <div key={topic.id}>
              <div className="row-between" style={{ marginBottom: 4 }}>
                <span className="display" style={{ fontSize: 14, fontWeight: 700, color: '#3B3355' }}>
                  {topic.emoji} {topic.title}
                </span>
                <span className="display" style={{ fontSize: 13, fontWeight: 700, color: topic.color }}>
                  {topic.pct}%
                </span>
              </div>
              <ProgressBar value={topic.pct} max={100} height={11} color={topic.color} />
              <div style={{ fontSize: 11, fontWeight: 700, color: '#9288B0', marginTop: 3 }}>
                {topic.detail}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Activity Chart */}
      <div className="card card-blue" style={{ padding: 16 }}>
        <div className="row-between" style={{ marginBottom: 10 }}>
          <div className="row" style={{ gap: 7 }}>
            <Calendar size={18} color="#0284C7" />
            <span className="display" style={{ fontSize: 16, fontWeight: 700, color: '#0C4A6E' }}>
              Last 7 Days Activity
            </span>
          </div>
          <span className="chip blue" style={{ padding: '3px 9px', fontSize: 11 }}>
            {weeklyStars} ⭐ this week
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 6,
            alignItems: 'end',
            height: 120,
            padding: '10px 6px 4px',
            borderRadius: 18,
            background: 'rgba(255,255,255,0.8)',
            border: '1.5px solid #BAE6FD',
          }}
        >
          {weeklyDays.map((day) => {
            const barH = day.stars > 0 ? Math.max(14, Math.round((day.stars / maxDailyStars) * 76)) : 6;
            return (
              <div
                key={day.key}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}
              >
                <span style={{ fontSize: 10, fontWeight: 800, color: '#0284C7', marginBottom: 3 }}>
                  {day.stars > 0 ? day.stars : ''}
                </span>
                <div
                  style={{
                    width: '72%',
                    height: barH,
                    borderRadius: '8px 8px 4px 4px',
                    background: day.stars > 0 ? 'linear-gradient(180deg, #38BDF8, #7C3AED)' : '#E2E8F0',
                    transition: 'height 0.35s ease',
                  }}
                />
                <span style={{ fontSize: 10.5, fontWeight: 700, color: '#635B80', marginTop: 4 }}>
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="row-between" style={{ marginTop: 10, fontSize: 12, fontWeight: 700, color: '#0C4A6E' }}>
          <span>Lessons: {weeklyLessons}</span>
          <span>Games: {weeklyGames}</span>
          <span>Streak: {state.streak} day{state.streak === 1 ? '' : 's'}</span>
        </div>
      </div>

      {/* Completed Lessons List */}
      <div className="card" style={{ padding: 16 }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span className="display" style={{ fontSize: 16, fontWeight: 700, color: '#3B3355' }}>
            Completed Lessons
          </span>
          <span className="chip green" style={{ padding: '3px 9px', fontSize: 11 }}>
            {state.completedLessons.length}/{LESSONS.length}
          </span>
        </div>
        {LESSONS.map((lesson, idx) => {
          const done = hasLesson(lesson.id);
          return (
            <div
              key={lesson.id}
              className="row-between"
              style={{
                padding: '8px 4px',
                borderBottom: idx < LESSONS.length - 1 ? '1.5px dashed #EDE6F9' : 'none',
              }}
            >
              <span className="display" style={{ fontSize: 13.5, fontWeight: 600 }}>
                {lesson.emoji} {lesson.title}
              </span>
              {done ? (
                <span className="row" style={{ gap: 4, fontSize: 12, fontWeight: 800, color: '#16A34A' }}>
                  <CheckCircle2 size={16} /> Completed
                </span>
              ) : (
                <span className="row" style={{ gap: 4, fontSize: 12, fontWeight: 700, color: '#9288B0' }}>
                  <Circle size={15} /> Pending
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Unlocked Achievements */}
      <div className="card card-yellow" style={{ padding: 14 }}>
        <div className="row" style={{ gap: 6, marginBottom: 8 }}>
          <Award size={18} color="#B45309" />
          <span className="display" style={{ fontSize: 15.5, fontWeight: 700, color: '#78350F' }}>
            Achievements Unlocked ({state.unlockedBadges.length}/{BADGES.length})
          </span>
        </div>
        {state.unlockedBadges.length === 0 ? (
          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#92400E' }}>
            Keep learning to unlock your first badge!
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {BADGES.filter((b) => state.unlockedBadges.includes(b.id)).map((badge) => (
              <span key={badge.id} className="chip" style={{ background: '#FFFFFF', color: '#3B3355', fontSize: 12 }}>
                {badge.emoji} {badge.title}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Print / Export PDF Action */}
      <button type="button" className="btn btn-primary btn-block no-print" onClick={handlePrint}>
        <Printer size={18} /> Print / Save Report as PDF
      </button>
    </div>
  );
}
