import React from 'react';
import { CheckCircle2, Play, Clock, Star } from 'lucide-react';
import ProgressBar from '../components/common/ProgressBar';
import ScreenBanner from '../components/common/ScreenBanner';
import { useApp } from '../context/AppContext';
import { LESSONS } from '../data/lessons';

const CARD_TONES = ['card-pink', 'card-yellow', 'card-green', 'card-blue', 'card-purple', 'card-pink'];

export default function LearnScreen({ onStartLesson }) {
  const { state, tr } = useApp();
  const completedCount = state.completedLessons.length;

  return (
    <div className="stack animate-slide">
      <ScreenBanner
        tone="purple"
        pose="learn"
        eyebrow={tr('learn.eyebrow')}
        title={tr('learn.title')}
        subtitle={tr('learn.subtitle')}
      />

      <div className="card card-purple" style={{ padding: 14 }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span className="display" style={{ fontSize: 15.5, fontWeight: 700, color: '#4C1D95' }}>
            {tr('learn.chapterProgress')}
          </span>
          <span className="chip green">
            {completedCount} / {LESSONS.length} {tr('home.done')}
          </span>
        </div>
        <ProgressBar value={completedCount} max={LESSONS.length} />
      </div>

      <div className="stack">
        {LESSONS.map((lesson, idx) => {
          const done = state.completedLessons.includes(lesson.id);
          return (
            <button
              key={lesson.id}
              onClick={() => onStartLesson(lesson.id)}
              className={`card ${done ? 'card-green' : CARD_TONES[idx % CARD_TONES.length]}`}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  width: 62,
                  height: 62,
                  borderRadius: 20,
                  background: '#FFFFFF',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 32,
                  flexShrink: 0,
                  position: 'relative',
                  boxShadow: '0 4px 0 rgba(59,51,85,0.08)',
                }}
              >
                {lesson.emoji}
                <span
                  className="display"
                  style={{
                    position: 'absolute',
                    top: -7,
                    left: -7,
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: lesson.color,
                    color: '#FFFFFF',
                    fontSize: 12,
                    fontWeight: 700,
                    display: 'grid',
                    placeItems: 'center',
                    border: '2.5px solid #FFFFFF',
                  }}
                >
                  {lesson.number}
                </span>
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="display" style={{ fontSize: 18, fontWeight: 700, color: '#3B3355' }}>
                  {lesson.title}
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#635B80', marginBottom: 6 }}>
                  {lesson.subtitle}
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <span className="chip blue" style={{ padding: '3px 9px', fontSize: 11 }}>
                    <Clock size={12} /> {lesson.minutes} min
                  </span>
                  <span className="chip yellow" style={{ padding: '3px 9px', fontSize: 11 }}>
                    <Star size={12} fill="#FBBF24" color="#B45309" /> +{lesson.starsReward}
                  </span>
                </div>
              </div>

              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 16,
                  background: done ? '#BBF7D0' : '#FFFFFF',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  boxShadow: '0 3px 0 rgba(59,51,85,0.08)',
                }}
              >
                {done ? (
                  <CheckCircle2 size={24} color="#16A34A" />
                ) : (
                  <Play size={19} color="#7C3AED" fill="#7C3AED" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
