import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import AnalogClock from '../clock/AnalogClock';
import ProgressBar from '../common/ProgressBar';
import { useApp } from '../../context/AppContext';
import { DAILY_ROUTINES } from '../../data/routines';
import { shuffle } from '../../utils/timeHelpers';
import { playCorrect, playWrong } from '../../utils/sound';
import { hapticSuccess, hapticError } from '../../utils/haptics';

const TOTAL_ROUNDS = 4;

export default function RoutineGame({ onExit }) {
  const { state, recordGameWin } = useApp();
  const [seed, setSeed] = useState(0);
  const deck = useMemo(() => shuffle(DAILY_ROUTINES).slice(0, TOTAL_ROUNDS), [seed]);
  const [idx, setIdx] = useState(0);
  const [pickedId, setPickedId] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [done, setDone] = useState(false);

  const current = deck[idx];

  const options = useMemo(() => {
    if (!current) return [];
    const others = shuffle(DAILY_ROUTINES.filter((r) => r.id !== current.id)).slice(0, 3);
    return shuffle([current, ...others]);
  }, [current]);

  const choose = (opt) => {
    if (answered) return;
    setPickedId(opt.id);
    if (opt.id === current.id) {
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      setAnswered(true);
    } else {
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
      setTimeout(() => setPickedId(null), 650);
    }
  };

  const next = () => {
    if (idx + 1 >= TOTAL_ROUNDS) {
      setDone(true);
      recordGameWin('routines', 'Daily Routine Builder complete!', 10);
      return;
    }
    setIdx((i) => i + 1);
    setPickedId(null);
    setAnswered(false);
  };

  const restart = () => {
    setSeed((s) => s + 1);
    setIdx(0);
    setPickedId(null);
    setAnswered(false);
    setDone(false);
  };

  if (done) {
    return (
      <div className="card animate-slide" style={{ textAlign: 'center', padding: 24 }}>
        <div style={{ fontSize: 56, marginBottom: 8 }}>🌞🌙</div>
        <h2 className="display" style={{ margin: '0 0 6px', fontSize: 24 }}>Routine Superstar!</h2>
        <p style={{ margin: '0 0 18px', color: '#5A5F7A', fontWeight: 700 }}>
          You matched every part of the day to its clock!
        </p>
        <div className="grid-2">
          <button className="btn btn-soft" onClick={onExit}>More Games</button>
          <button className="btn btn-primary" onClick={restart}>
            <RotateCcw size={18} /> Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack animate-slide">
      <div className="row-between">
        <span className="chip amber">Routine {idx + 1} / {TOTAL_ROUNDS}</span>
        <span className="chip purple">{current.period === 'AM' ? '🌅 AM Morning' : '🌇 PM Later'}</span>
      </div>
      <ProgressBar value={idx + 1} max={TOTAL_ROUNDS} color="linear-gradient(90deg, #FFB703, #FF6B9D)" height={10} />

      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, lineHeight: 1, marginBottom: 6 }}>{current.emoji}</div>
        <h3 className="display" style={{ margin: '0 0 4px', fontSize: 22 }}>{current.title}</h3>
        <p style={{ margin: '0 0 14px', fontSize: 14, fontWeight: 600, color: '#5A5F7A' }}>
          {current.prompt}
        </p>

        <div className="grid-2">
          {options.map((opt) => {
            const isCorrect = opt.id === current.id;
            const isPicked = pickedId === opt.id;
            let borderColor = '#E2D3BC';
            let bg = '#FFFFFF';
            if (answered && isCorrect) {
              borderColor = '#22C55E';
              bg = '#E6FAEE';
            } else if (isPicked && !isCorrect) {
              borderColor = '#FF5D5D';
              bg = '#FFEAEA';
            }
            return (
              <button
                key={opt.id}
                onClick={() => choose(opt)}
                disabled={answered}
                style={{
                  padding: 10,
                  borderRadius: 18,
                  border: `2.5px solid ${borderColor}`,
                  background: bg,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 4px 0 #EFE5D6',
                  transition: 'all 0.15s ease',
                }}
              >
                <AnalogClock hour={opt.hour} minute={opt.minute} size={104} />
                <span className="display" style={{ fontSize: 14, fontWeight: 700, color: '#2B2D42' }}>
                  {opt.hour}:{String(opt.minute).padStart(2, '0')} {opt.period}
                </span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="stack" style={{ marginTop: 14 }}>
            <div className="feedback-banner correct" style={{ justifyContent: 'center', fontSize: 13 }}>
              {current.tip}
            </div>
            <button className="btn btn-success btn-block" onClick={next}>
              {idx + 1 === TOTAL_ROUNDS ? 'Finish!' : 'Next Routine'} <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
