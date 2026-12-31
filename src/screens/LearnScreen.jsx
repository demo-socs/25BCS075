import React from 'react';
import { CheckCircle2, Play, Clock, Star } from 'lucide-react';
import ProgressBar from '../components/common/ProgressBar';
import { useApp } from '../context/AppContext';
import { LESSONS } from '../data/lessons';

export default function LearnScreen({ onStartLesson }) {
  const { state } = useApp();
  const completedCount = state.completedLessons.length;

  return (
    <div className="stack animate-slide">
      <div>
        <h1 className="screen-heading">Time Adventures</h1>
        <p className="screen-sub" style={{ marginBottom: 12 }}>
          Step-by-step guided lessons with hands you can spin!
        </p>
      </div>

      <div className="card">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span className="display" style={{ fontSize: 15, fontWeight: 700 }}>
            Chapter Progress
          </span>
          <span className="chip teal">
            {completedCount} of {LESSONS.length} complete
          </span>
        </div>
        <ProgressBar value={completedCount} max={LESSONS.length} />
      </div>

      <div className="stack">
        {LESSONS.map((lesson) => {
          const done = state.completedLessons.includes(lesson.id);
          return (
            <button
              key={lesson.id}
              onClick={() => onStartLesson(lesson.id)}
              className="card"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                textAlign: 'left',
                borderColor: done ? '#B5EED0' : '#EFE5D6',
                background: done ? 'linear-gradient(180deg, #F4FFF8, #FFFFFF)' : '#FFFFFF',
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 18,
                  background: lesson.softBg,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 30,
                  flexShrink: 0,
                  position: 'relative',
                }}
              >
                {lesson.emoji}
                <span
                  className="display"
                  style={{
                    position: 'absolute',
                    top: -6,
                    left: -6,
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: lesson.color,
                    color: '#FFFFFF',
                    fontSize: 11,
                    fontWeight: 700,
                    display: 'grid',
                    placeItems: 'center',
                    border: '2px solid #FFFFFF',
                  }}
                >
                  {lesson.number}
                </span>
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="display" style={{ fontSize: 17, fontWeight: 700, color: '#2B2D42' }}>
                  {lesson.title}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#5A5F7A', marginBottom: 6 }}>
                  {lesson.subtitle}
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 800, color: '#8C92AC' }}>
                    <Clock size={12} /> {lesson.minutes} min
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 800, color: '#D48800' }}>
                    <Star size={12} fill="#FFB703" color="#D48800" /> +{lesson.starsReward}
                  </span>
                </div>
              </div>

              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 14,
                  background: done ? '#E6FAEE' : '#EBEEFF',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                {done ? (
                  <CheckCircle2 size={22} color="#22C55E" />
                ) : (
                  <Play size={18} color="#4A6CF7" fill="#4A6CF7" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
