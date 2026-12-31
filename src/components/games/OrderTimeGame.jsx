import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Star, ArrowUpDown } from 'lucide-react';
import AnalogClock from '../clock/AnalogClock';
import ProgressBar from '../common/ProgressBar';
import ClockMascot from '../common/ClockMascot';
import { useApp } from '../../context/AppContext';
import { from24Hour, shuffle } from '../../utils/timeHelpers';
import { playCorrect, playTap, playWrong } from '../../utils/sound';
import { hapticError, hapticSuccess } from '../../utils/haptics';

const TOTAL_ROUNDS = 4;

function formatSlot(item) {
  return `${item.hour}:${String(item.minute).padStart(2, '0')} ${item.period}`;
}

function generateRoundItems(mode = 'easy') {
  const count = mode === 'easy' ? 4 : 5;
  const minuteChoices = mode === 'easy' ? [0, 30] : [0, 15, 30, 45];
  const minHour = mode === 'easy' ? 7 : 0;
  const maxHour = mode === 'easy' ? 20 : 23;

  const picked = [];
  const usedTotals = new Set();

  let guard = 0;
  while (picked.length < count && guard < 120) {
    guard += 1;
    const h24 = minHour + Math.floor(Math.random() * (maxHour - minHour + 1));
    const minute = minuteChoices[Math.floor(Math.random() * minuteChoices.length)];
    const total = h24 * 60 + minute;
    if (usedTotals.has(total)) continue;
    usedTotals.add(total);
    const { hour12, period } = from24Hour(h24);
    picked.push({
      id: `${total}`,
      total,
      h24,
      hour: hour12,
      minute,
      period,
    });
  }

  const sorted = [...picked].sort((a, b) => a.total - b.total);
  let scrambled = shuffle(picked);
  // Guarantee it starts scrambled
  if (scrambled.every((item, i) => item.id === sorted[i].id) && scrambled.length > 1) {
    [scrambled[0], scrambled[1]] = [scrambled[1], scrambled[0]];
  }
  return { sorted, scrambled };
}

function buildExplanation(sorted) {
  const list = sorted.map((t) => formatSlot(t)).join(' → ');
  const hasAM = sorted.some((t) => t.period === 'AM');
  const hasPM = sorted.some((t) => t.period === 'PM');
  if (hasAM && hasPM) {
    return `AM times come before PM times! In order: ${list}.`;
  }
  return `Start with the smallest hour and minute first: ${list}.`;
}

export default function OrderTimeGame({ difficulty = 'easy', onExit }) {
  const { state, tr, recordGameWin, recordAnswer } = useApp();
  const [mode, setMode] = useState(difficulty === 'hard' ? 'hard' : 'easy');
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [seed, setSeed] = useState(0);
  const [done, setDone] = useState(false);

  const roundData = useMemo(() => generateRoundItems(mode), [mode, round, seed]);
  const [items, setItems] = useState(() => roundData.scrambled);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);
  const [status, setStatus] = useState('playing'); // playing | correct | wrong
  const [checkedCorrectIds, setCheckedCorrectIds] = useState([]);

  // Sync items whenever roundData updates
  React.useEffect(() => {
    setItems(roundData.scrambled);
    setSelectedIdx(null);
    setDragIdx(null);
    setStatus('playing');
    setCheckedCorrectIds([]);
  }, [roundData]);

  const swapPositions = (from, to) => {
    if (from === to || from == null || to == null || status === 'correct') return;
    playTap(state.settings.sound);
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
    setCheckedCorrectIds([]);
    if (status === 'wrong') setStatus('playing');
  };

  const handleTapCard = (idx) => {
    if (status === 'correct') return;
    if (selectedIdx === null) {
      playTap(state.settings.sound);
      setSelectedIdx(idx);
    } else if (selectedIdx === idx) {
      setSelectedIdx(null);
    } else {
      swapPositions(selectedIdx, idx);
      setSelectedIdx(null);
    }
  };

  const checkOrder = () => {
    const rightIds = items
      .filter((item, idx) => item.id === roundData.sorted[idx].id)
      .map((item) => item.id);
    setCheckedCorrectIds(rightIds);

    if (rightIds.length === items.length) {
      recordAnswer(true);
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      setScore((s) => s + 10);
      setStatus('correct');
    } else {
      recordAnswer(false);
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
      setStatus('wrong');
    }
  };

  const nextRound = () => {
    if (round >= TOTAL_ROUNDS) {
      const reward = mode === 'hard' ? 16 : 12;
      setDone(true);
      recordGameWin('order_time', `Order the Times (${score}/${TOTAL_ROUNDS * 10} pts)`, reward);
      return;
    }
    setRound((r) => r + 1);
  };

  const restart = (newMode = mode) => {
    setMode(newMode);
    setRound(1);
    setScore(0);
    setDone(false);
    setSeed((s) => s + 1);
  };

  if (done) {
    const reward = mode === 'hard' ? 16 : 12;
    return (
      <div className="card card-yellow animate-slide" style={{ textAlign: 'center', padding: 26 }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
          <ClockMascot pose="trophy" size={116} className="animate-float" />
        </div>
        <div className="chip yellow" style={{ marginBottom: 10 }}>
          <Star size={14} fill="#FBBF24" color="#B45309" /> +{reward} Stars Earned!
        </div>
        <h2 className="display" style={{ margin: '0 0 6px', fontSize: 25, color: '#78350F' }}>
          Timeline Champion!
        </h2>
        <p style={{ margin: '0 0 18px', color: '#92400E', fontWeight: 700 }}>
          You ordered all {TOTAL_ROUNDS} rounds and scored <strong>{score} pts</strong>!
        </p>
        <div className="grid-2">
          <button className="btn btn-soft" onClick={onExit}>More Games</button>
          <button className="btn btn-primary" onClick={() => restart(mode)}>
            <RotateCcw size={18} /> Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack animate-slide">
      {/* Round & Score Header */}
      <div className="row-between">
        <span className="chip blue">Round {round} / {TOTAL_ROUNDS}</span>
        <span className="chip yellow">Score: {score} pts</span>
      </div>
      <ProgressBar value={round} max={TOTAL_ROUNDS} height={11} />

      {/* Easy / Difficult Inline Switcher */}
      <div className="segmented" role="group" aria-label="Order game level">
        <button
          className={`segmented-btn ${mode === 'easy' ? 'active' : ''}`}
          onClick={() => restart('easy')}
        >
          🌱 Easy (4 times)
        </button>
        <button
          className={`segmented-btn ${mode === 'hard' ? 'active' : ''}`}
          onClick={() => restart('hard')}
        >
          🔥 Difficult (5 times)
        </button>
      </div>

      {/* Interactive Reorderable List */}
      <div className="card" style={{ padding: 14 }}>
        <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 800, color: '#635B80', marginBottom: 10 }}>
          <ArrowUpDown size={14} style={{ verticalAlign: -2, marginRight: 4 }} />
          Arrange from <strong>EARLIEST</strong> (top) to <strong>LATEST</strong> (bottom)!
        </div>

        <div className="stack" style={{ gap: 9 }}>
          {items.map((item, idx) => {
            const isSelected = selectedIdx === idx;
            const isRightSlot = checkedCorrectIds.includes(item.id);
            const isWrongSlot = status === 'wrong' && !isRightSlot;

            return (
              <button
                key={item.id}
                type="button"
                draggable={status !== 'correct'}
                onDragStart={() => {
                  setDragIdx(idx);
                  setSelectedIdx(idx);
                }}
                onDragOver={(e) => {
                  if (status !== 'correct') e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIdx !== null) {
                    swapPositions(dragIdx, idx);
                  }
                  setDragIdx(null);
                  setSelectedIdx(null);
                }}
                onDragEnd={() => setDragIdx(null)}
                onClick={() => handleTapCard(idx)}
                disabled={status === 'correct'}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '9px 12px',
                  borderRadius: 20,
                  background: isRightSlot && status !== 'playing'
                    ? '#DCFCE7'
                    : isWrongSlot
                      ? '#FCE7F3'
                      : isSelected
                        ? '#E0F2FE'
                        : '#FCF9FF',
                  border: `2.5px solid ${
                    isRightSlot && status !== 'playing'
                      ? '#22C55E'
                      : isWrongSlot
                        ? '#EC4899'
                        : isSelected
                          ? '#0EA5E9'
                          : '#DDD6FE'
                  }`,
                  boxShadow: isSelected ? '0 4px 0 #7DD3FC' : '0 3px 0 #EDE6F9',
                  transform: isSelected ? 'scale(1.02)' : 'none',
                  cursor: status === 'correct' ? 'default' : 'grab',
                  transition: 'all 0.16s ease',
                }}
              >
                <span
                  className="display"
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: isRightSlot && status !== 'playing' ? '#22C55E' : '#7C3AED',
                    color: '#FFFFFF',
                    fontSize: 14,
                    fontWeight: 700,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {idx + 1}
                </span>

                <AnalogClock hour={item.hour} minute={item.minute} size={46} />

                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div className="display" style={{ fontSize: 17, fontWeight: 700, color: '#3B3355' }}>
                    {formatSlot(item)}
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#9288B0' }}>
                    {item.period === 'AM' ? '🌅 Morning (AM)' : '🌇 Afternoon / Night (PM)'}
                  </div>
                </div>

                <span style={{ fontSize: 12, fontWeight: 800, color: isSelected ? '#0284C7' : '#A78BFA' }}>
                  {status === 'correct' ? '✅' : isSelected ? 'Tap target' : '⋮⋮'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Feedback & Explanation */}
        {status === 'correct' && (
          <div className="feedback-banner correct" style={{ marginTop: 14, flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 4 }}>
            <div className="row" style={{ gap: 6 }}>
              <CheckCircle2 size={18} /> Perfect Order! +10 pts
            </div>
            <span style={{ fontSize: 12.5, fontWeight: 700 }}>
              {buildExplanation(roundData.sorted)}
            </span>
          </div>
        )}

        {status === 'wrong' && (
          <div className="feedback-banner wrong" style={{ marginTop: 14, flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 4 }}>
            <div>{checkedCorrectIds.length} of {items.length} are in the right spot!</div>
            <span style={{ fontSize: 12, fontWeight: 700 }}>
              Hint: Put AM times before PM times, then compare the hour. Tap two cards to swap!
            </span>
          </div>
        )}

        <div style={{ marginTop: 14 }}>
          {status === 'correct' ? (
            <button className="btn btn-success btn-block" onClick={nextRound}>
              {round === TOTAL_ROUNDS ? 'See My Stars!' : 'Next Round'} <ArrowRight size={18} />
            </button>
          ) : (
            <button className="btn btn-primary btn-block" onClick={checkOrder}>
              {tr('game.checkOrder')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
