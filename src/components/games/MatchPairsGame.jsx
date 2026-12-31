import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import AnalogClock from '../clock/AnalogClock';
import { useApp } from '../../context/AppContext';
import { randomTimeForDifficulty, shuffle, timeToWords } from '../../utils/timeHelpers';
import { playCorrect, playWrong, playTap } from '../../utils/sound';
import { hapticSuccess, hapticError } from '../../utils/haptics';

function buildDeck(difficulty) {
  const times = [];
  const seen = new Set();
  let guard = 0;
  while (times.length < 4 && guard < 60) {
    guard += 1;
    const t = randomTimeForDifficulty(difficulty);
    const key = `${t.hour}:${String(t.minute).padStart(2, '0')}`;
    if (!seen.has(key)) {
      seen.add(key);
      times.push({ ...t, pairId: key });
    }
  }

  const cards = [];
  times.forEach((t) => {
    cards.push({ id: `a-${t.pairId}`, pairId: t.pairId, kind: 'analog', hour: t.hour, minute: t.minute });
    cards.push({ id: `d-${t.pairId}`, pairId: t.pairId, kind: 'digital', hour: t.hour, minute: t.minute });
  });
  return shuffle(cards);
}

export default function MatchPairsGame({ difficulty = 'easy', onExit }) {
  const { state, recordGameWin } = useApp();
  const [seed, setSeed] = useState(0);
  const deck = useMemo(() => buildDeck(difficulty), [difficulty, seed]);
  const [selected, setSelected] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongIds, setWrongIds] = useState([]);
  const [moves, setMoves] = useState(0);

  const isComplete = matchedIds.length === 4;

  const handleCardTap = (card) => {
    if (matchedIds.includes(card.pairId) || wrongIds.length > 0) return;
    if (selected && selected.id === card.id) {
      setSelected(null);
      return;
    }

    playTap(state.settings.sound);
    if (!selected) {
      setSelected(card);
      return;
    }

    setMoves((m) => m + 1);
    if (selected.pairId === card.pairId && selected.kind !== card.kind) {
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      const nextMatched = [...matchedIds, card.pairId];
      setMatchedIds(nextMatched);
      setSelected(null);
      if (nextMatched.length === 4) {
        recordGameWin('match_pairs', 'Match the Pair cleared!', 10);
      }
    } else {
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
      setWrongIds([selected.id, card.id]);
      setTimeout(() => {
        setWrongIds([]);
        setSelected(null);
      }, 650);
    }
  };

  const restart = () => {
    setSelected(null);
    setMatchedIds([]);
    setWrongIds([]);
    setMoves(0);
    setSeed((s) => s + 1);
  };

  if (isComplete) {
    return (
      <div className="card animate-slide" style={{ textAlign: 'center', padding: 24 }}>
        <div style={{ fontSize: 56, marginBottom: 8 }}>🃏🌟</div>
        <h2 className="display" style={{ margin: '0 0 6px', fontSize: 24 }}>Every Pair Matched!</h2>
        <p style={{ margin: '0 0 18px', color: '#5A5F7A', fontWeight: 700 }}>
          You matched all 4 clocks in just {moves} tries!
        </p>
        <div className="grid-2">
          <button className="btn btn-soft" onClick={onExit}>More Games</button>
          <button className="btn btn-primary" onClick={restart}>
            <RotateCcw size={18} /> New Board
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack animate-slide">
      <div className="row-between">
        <span className="chip pink">Matched {matchedIds.length} / 4</span>
        <span className="chip amber">Tries: {moves}</span>
      </div>

      <div className="card">
        <p style={{ margin: '0 0 12px', textAlign: 'center', fontSize: 14, fontWeight: 700, color: '#5A5F7A' }}>
          Tap an <strong>analog clock</strong> and its matching <strong>digital card</strong>!
        </p>
        <div className="grid-2">
          {deck.map((card) => {
            const isMatched = matchedIds.includes(card.pairId);
            const isSelected = selected?.id === card.id;
            const isWrong = wrongIds.includes(card.id);
            let cls = 'match-card';
            if (isMatched) cls += ' matched';
            else if (isWrong) cls += ' wrong';
            else if (isSelected) cls += ' selected';

            return (
              <button
                key={card.id}
                className={cls}
                onClick={() => handleCardTap(card)}
                disabled={isMatched}
                aria-label={card.kind === 'analog' ? `Analog clock ${card.pairId}` : `Digital time ${card.pairId}`}
              >
                {card.kind === 'analog' ? (
                  <AnalogClock hour={card.hour} minute={card.minute} size={112} />
                ) : (
                  <div style={{ textAlign: 'center' }}>
                    <div className="display" style={{ fontSize: 28, fontWeight: 700, color: '#1F2640' }}>
                      {card.pairId}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#5A5F7A', marginTop: 4 }}>
                      {timeToWords(card.hour, card.minute)}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
