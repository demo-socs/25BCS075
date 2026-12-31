import React, { useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import AnalogClock from '../components/clock/AnalogClock';
import DigitalReadout from '../components/clock/DigitalReadout';
import ScreenBanner from '../components/common/ScreenBanner';
import RoutineMatchGame from '../components/games/RoutineMatchGame';
import { useApp } from '../context/AppContext';
import { DAILY_ROUTINES } from '../data/routines';
import { speakText, playTap } from '../utils/sound';

export default function DailyRoutineScreen({ onBack }) {
  const { state, tr } = useApp();
  const [selectedId, setSelectedId] = useState(DAILY_ROUTINES[0].id);
  const [playingQuiz, setPlayingQuiz] = useState(false);

  if (playingQuiz) {
    return (
      <div className="stack">
        <div className="row-between">
          <button className="btn btn-soft btn-sm" onClick={() => setPlayingQuiz(false)}>
            ← My Day Timeline
          </button>
          <span className="chip yellow">Routine Quiz</span>
        </div>
        <RoutineMatchGame onExit={() => setPlayingQuiz(false)} />
      </div>
    );
  }

  const active = DAILY_ROUTINES.find((r) => r.id === selectedId) || DAILY_ROUTINES[0];

  return (
    <div className="stack">
      <ScreenBanner
        tone="yellow"
        pose={active.period === 'PM' && active.hour >= 8 ? 'sleepy' : 'happy'}
        eyebrow={tr('routine.eyebrow')}
        title={tr('routine.title')}
        subtitle={tr('routine.subtitle')}
      >
        <button
          className="btn btn-pink btn-sm"
          onClick={() => {
            playTap(state.settings.sound);
            setPlayingQuiz(true);
          }}
        >
          <Play size={15} fill="#FFFFFF" /> {tr('routine.matchBtn')}
        </button>
      </ScreenBanner>

      {/* Spotlight Card for Selected Routine */}
      <div className="card card-yellow" style={{ textAlign: 'center', padding: 18 }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span className={`chip ${active.period === 'AM' ? 'blue' : 'purple'}`}>
            {active.period === 'AM' ? '🌅 Morning (AM)' : '🌙 Afternoon / Night (PM)'}
          </span>
          <button
            className="icon-btn"
            aria-label="Read routine aloud"
            onClick={() => speakText(`${active.title}. ${active.tip}`, state.settings.sound)}
          >
            <Volume2 size={18} />
          </button>
        </div>

        <div style={{ fontSize: 40, lineHeight: 1.1 }}>{active.emoji}</div>
        <h2 className="display" style={{ margin: '4px 0 4px', fontSize: 22, color: '#78350F' }}>
          {active.title}
        </h2>
        <p style={{ margin: '0 0 12px', fontSize: 13.5, fontWeight: 700, color: '#92400E' }}>
          {active.tip}
        </p>

        <AnalogClock hour={active.hour} minute={active.minute} size={200} />

        <div style={{ marginTop: 12 }}>
          <DigitalReadout
            hour={active.hour}
            minute={active.minute}
            period={active.period}
            showPeriod
            use24={state.settings.use24Hour}
            compact
          />
        </div>
      </div>

      {/* Interactive Timeline List */}
      <div className="section-label">
        <span>{tr('routine.tapAny')}</span>
        <span className="chip yellow" style={{ padding: '4px 10px', fontSize: 11.5 }}>
          {DAILY_ROUTINES.length} moments
        </span>
      </div>

      <div className="stack" style={{ gap: 10 }}>
        {DAILY_ROUTINES.map((item) => {
          const isSelected = item.id === active.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                playTap(state.settings.sound);
                setSelectedId(item.id);
              }}
              className={`card ${isSelected ? 'card-blue' : ''}`}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 14px',
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 16,
                  background: isSelected ? '#FFFFFF' : '#FBF8FF',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 25,
                  flexShrink: 0,
                  boxShadow: '0 3px 0 rgba(59,51,85,0.06)',
                }}
              >
                {item.emoji}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="display" style={{ fontSize: 16, fontWeight: 700, color: '#3B3355' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#9288B0' }}>
                  {item.hour}:{String(item.minute).padStart(2, '0')} {item.period}
                </div>
              </div>
              <AnalogClock hour={item.hour} minute={item.minute} size={46} />
            </button>
          );
        })}
      </div>

      {onBack && (
        <button className="btn btn-soft btn-block" onClick={onBack}>
          ← Back to Previous Screen
        </button>
      )}
    </div>
  );
}
