import React, { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import AnalogClock from '../clock/AnalogClock';
import DigitalReadout from '../clock/DigitalReadout';
import ProgressBar from '../common/ProgressBar';
import { useApp } from '../../context/AppContext';
import { addMinutes, randomTimeForDifficulty, shuffle, timesMatch } from '../../utils/timeHelpers';
import { playCorrect, playWrong } from '../../utils/sound';
import { hapticSuccess, hapticError } from '../../utils/haptics';

const TOTAL_ROUNDS = 4;

function makeChallenge(difficulty) {
  const start = randomTimeForDifficulty(difficulty === 'hard' ? 'medium' : 'easy');
  const jumps = difficulty === 'easy' ? [30, 60] : difficulty === 'medium' ? [15, 30, 60] : [15, 30, 45, 90];
  const delta = jumps[Math.floor(Math.random() * jumps.length)];
  const answer = addMinutes(start.hour, start.minute, delta);

  const options = [answer];
  const candidates = [
    addMinutes(answer.hour, answer.minute, 30),
    addMinutes(answer.hour, answer.minute, -15),
    addMinutes(answer.hour, answer.minute, 60),
    addMinutes(start.hour, start.minute, -delta),
  ];
  for (const c of candidates) {
    if (options.length < 4 && !options.some((o) => timesMatch(o, c))) {
      options.push(c);
    }
  }
  return { start, delta, answer, options: shuffle(options) };
}

export default function ElapsedTimeGame({ difficulty = 'easy', onExit }) {
  const { state, recordGameWin } = useApp();
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [challenge, setChallenge] = useState(() => makeChallenge(difficulty));
  const [pickedKey, setPickedKey] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [done, setDone] = useState(false);

  const fmt = (t) => `${t.hour}:${String(t.minute).padStart(2, '0')}`;
  const jumpLabel = challenge.delta === 60
    ? '1 hour'
    : challenge.delta === 90
      ? '1 hour 30 min'
      : `${challenge.delta} minutes`;

  const choose = (opt) => {
    if (answered) return;
    setPickedKey(fmt(opt));
    if (timesMatch(opt, challenge.answer)) {
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      setScore((s) => s + 1);
      setAnswered(true);
    } else {
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
      setTimeout(() => setPickedKey(null), 650);
    }
  };

  const next = () => {
    if (round >= TOTAL_ROUNDS) {
      setDone(true);
      recordGameWin('elapsed', `Time Travel (${score}/${TOTAL_ROUNDS})`, 12);
      return;
    }
    setRound((r) => r + 1);
    setChallenge(makeChallenge(difficulty));
    setPickedKey(null);
    setAnswered(false);
  };

  const restart = () => {
    setRound(1);
    setScore(0);
    setChallenge(makeChallenge(difficulty));
    setPickedKey(null);
    setAnswered(false);
    setDone(false);
  };

  if (done) {
    return (
      <div className="card animate-slide" style={{ textAlign: 'center', padding: 24 }}>
        <div style={{ fontSize: 56, marginBottom: 8 }}>🚀⏰</div>
        <h2 className="display" style={{ margin: '0 0 6px', fontSize: 24 }}>Time Traveler Pro!</h2>
        <p style={{ margin: '0 0 18px', color: '#5A5F7A', fontWeight: 700 }}>
          You jumped forward cleanly {score} out of {TOTAL_ROUNDS} times!
        </p>
        <div className="grid-2">
          <button className="btn btn-soft" onClick={onExit}>More Games</button>
          <button className="btn btn-primary" onClick={restart}>
            <RotateCcw size={18} /> Fly Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack animate-slide">
      <div className="row-between">
        <span className="chip purple">Jump {round} / {TOTAL_ROUNDS}</span>
        <span className="chip amber">+{jumpLabel}</span>
      </div>
      <ProgressBar value={round} max={TOTAL_ROUNDS} color="linear-gradient(90deg, #7B61FF, #4A6CF7)" height={10} />

      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#5A5F7A', marginBottom: 8 }}>
          Right now it is <strong style={{ color: '#4A6CF7' }}>{fmt(challenge.start)}</strong>.
          <br />
          What time will it be in <strong style={{ color: '#7B61FF' }}>{jumpLabel}</strong>?
        </div>

        <AnalogClock
          hour={answered ? challenge.answer.hour : challenge.start.hour}
          minute={answered ? challenge.answer.minute : challenge.start.minute}
          size={210}
          showMinuteNumbers
        />

        {answered && (
          <div style={{ marginTop: 10 }}>
            <DigitalReadout hour={challenge.answer.hour} minute={challenge.answer.minute} compact />
          </div>
        )}

        <div className="grid-2" style={{ marginTop: 16 }}>
          {challenge.options.map((opt) => {
            const k = fmt(opt);
            const isCorrect = timesMatch(opt, challenge.answer);
            const isPicked = pickedKey === k;
            let cls = 'choice-btn';
            if (answered && isCorrect) cls += ' correct';
            else if (isPicked && !isCorrect) cls += ' wrong';
            return (
              <button key={k} className={cls} onClick={() => choose(opt)} disabled={answered}>
                {k}
              </button>
            );
          })}
        </div>

        {answered && (
          <button className="btn btn-success btn-block" style={{ marginTop: 14 }} onClick={next}>
            {round === TOTAL_ROUNDS ? 'See Results' : 'Next Jump'} <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
