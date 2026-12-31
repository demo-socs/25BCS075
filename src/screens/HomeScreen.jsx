import React from 'react';
import { ArrowRight, Play, Compass, Sparkles, CheckCircle2 } from 'lucide-react';
import AnalogClock from '../components/clock/AnalogClock';
import ProgressBar from '../components/common/ProgressBar';
import { useApp } from '../context/AppContext';
import { LESSONS } from '../data/lessons';
import { getGreeting, getNowTime } from '../utils/timeHelpers';

export default function HomeScreen({ onOpenTab, onStartLesson, onStartGame }) {
  const { state } = useApp();
  const now = getNowTime();
  const nextLesson = LESSONS.find((l) => !state.completedLessons.includes(l.id)) || LESSONS[0];
  const dailyPct = Math.min(100, Math.round((state.dailyStarsToday / state.dailyGoal) * 100));

  return (
    <div className="stack animate-slide">
      {/* Warm Welcome Hero */}
      <div className="hero-card">
        <div className="row-between" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, opacity: 0.9, marginBottom: 4 }}>
              {getGreeting()}, {state.profile.name}!
            </div>
            <h1 className="display" style={{ margin: '0 0 8px', fontSize: 25, lineHeight: 1.15 }}>
              Ready to be a Time Hero?
            </h1>
            <button
              className="btn btn-amber btn-sm"
              onClick={() => onStartLesson(nextLesson.id)}
              style={{ marginTop: 4 }}
            >
              <Play size={15} fill="#4A2D00" />
              {state.completedLessons.length === LESSONS.length ? 'Replay Lesson 1' : `Lesson ${nextLesson.number}: ${nextLesson.title}`}
            </button>
          </div>

          <div className="animate-float" style={{ flexShrink: 0, marginLeft: 8 }}>
            <AnalogClock hour={now.hour} minute={now.minute} size={102} showSmile />
          </div>
        </div>
      </div>

      {/* Daily Goal Card */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <div className="row" style={{ gap: 8 }}>
            <span style={{ fontSize: 22 }}>🎯</span>
            <div>
              <div className="display" style={{ fontSize: 16, fontWeight: 700 }}>Today’s Star Goal</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#8C92AC' }}>
                {state.dailyStarsToday} / {state.dailyGoal} stars earned today
              </div>
            </div>
          </div>
          <span className={`chip ${dailyPct >= 100 ? 'green' : 'amber'}`}>
            {dailyPct >= 100 ? 'Done! 🎉' : `${dailyPct}%`}
          </span>
        </div>
        <ProgressBar value={state.dailyStarsToday} max={state.dailyGoal} />
      </div>

      {/* Quick Action Cards */}
      <div className="section-label" style={{ marginBottom: 2 }}>
        <span>Jump Right In</span>
        <button style={{ fontSize: 13, fontWeight: 700, color: '#4A6CF7' }} onClick={() => onOpenTab('play')}>
          All games →
        </button>
      </div>

      <div className="grid-2">
        <button
          className="card"
          onClick={() => onStartGame('set_clock')}
          style={{ textAlign: 'left', padding: 14, background: 'linear-gradient(180deg, #FFF5F5, #FFFFFF)', borderColor: '#FFD5D5' }}
        >
          <div style={{ fontSize: 30, marginBottom: 6 }}>🕰️</div>
          <div className="display" style={{ fontSize: 16, fontWeight: 700, color: '#2B2D42' }}>Set the Clock</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#8C92AC' }}>Spin hands to match!</div>
        </button>

        <button
          className="card"
          onClick={() => onStartGame('read_clock')}
          style={{ textAlign: 'left', padding: 14, background: 'linear-gradient(180deg, #ECFCFA, #FFFFFF)', borderColor: '#B8EFE7' }}
        >
          <div style={{ fontSize: 30, marginBottom: 6 }}>👀</div>
          <div className="display" style={{ fontSize: 16, fontWeight: 700, color: '#2B2D42' }}>Read the Clock</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#8C92AC' }}>Quick quiz challenge</div>
        </button>

        <button
          className="card"
          onClick={() => onOpenTab('sandbox')}
          style={{ textAlign: 'left', padding: 14, background: 'linear-gradient(180deg, #F0F3FF, #FFFFFF)', borderColor: '#CFD8FF' }}
        >
          <Compass size={28} color="#4A6CF7" style={{ marginBottom: 6 }} />
          <div className="display" style={{ fontSize: 16, fontWeight: 700, color: '#2B2D42' }}>Clock Lab</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#8C92AC' }}>Play & listen free</div>
        </button>

        <button
          className="card"
          onClick={() => onStartGame('routines')}
          style={{ textAlign: 'left', padding: 14, background: 'linear-gradient(180deg, #FFF9E6, #FFFFFF)', borderColor: '#FFE599' }}
        >
          <div style={{ fontSize: 30, marginBottom: 6 }}>🌞</div>
          <div className="display" style={{ fontSize: 16, fontWeight: 700, color: '#2B2D42' }}>Day Routines</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#8C92AC' }}>AM & PM adventures</div>
        </button>
      </div>

      {/* Learning Journey Preview */}
      <div className="section-label" style={{ marginBottom: 2 }}>
        <span className="row" style={{ gap: 6 }}>
          <Sparkles size={16} color="#FFB703" /> Learning Path
        </span>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#00A896' }}>
          {state.completedLessons.length}/{LESSONS.length} done
        </span>
      </div>

      <div className="card" style={{ padding: 12 }}>
        {LESSONS.slice(0, 3).map((lesson, idx) => {
          const done = state.completedLessons.includes(lesson.id);
          return (
            <button
              key={lesson.id}
              onClick={() => onStartLesson(lesson.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 8px',
                textAlign: 'left',
                borderBottom: idx < 2 ? '1.5px solid #F3EAD9' : 'none',
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  background: lesson.softBg,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 22,
                  flexShrink: 0,
                }}
              >
                {lesson.emoji}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="display" style={{ fontSize: 15, fontWeight: 700 }}>{lesson.title}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#8C92AC' }}>{lesson.subtitle}</div>
              </div>
              {done ? (
                <CheckCircle2 size={22} color="#22C55E" />
              ) : (
                <ArrowRight size={18} color="#8C92AC" />
              )}
            </button>
          );
        })}
        <button
          className="btn btn-soft btn-sm btn-block"
          style={{ marginTop: 10 }}
          onClick={() => onOpenTab('learn')}
        >
          View All {LESSONS.length} Lessons
        </button>
      </div>
    </div>
  );
}
