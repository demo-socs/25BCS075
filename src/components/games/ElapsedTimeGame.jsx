import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, RotateCcw, Star, Volume2 } from 'lucide-react';
import AnalogClock from '../clock/AnalogClock';
import DigitalReadout from '../clock/DigitalReadout';
import ProgressBar from '../common/ProgressBar';
import ClockMascot from '../common/ClockMascot';
import { useApp } from '../../context/AppContext';
import {
  addMinutes,
  randomTimeForDifficulty,
  shuffle,
  timeToWords,
  timesMatch,
} from '../../utils/timeHelpers';
import { playCorrect, playTap, playWrong, speakText } from '../../utils/sound';
import { hapticError, hapticSuccess } from '../../utils/haptics';

const TOTAL_ROUNDS = 5;

function fmt(t) {
  return `${t.hour}:${String(t.minute).padStart(2, '0')}`;
}

function makeChallenge(difficulty) {
  const start = randomTimeForDifficulty(difficulty === 'easy' ? 'easy' : 'medium');
  const jumps =
    difficulty === 'easy'
      ? [30, 15]
      : difficulty === 'medium'
        ? [15, 30]
        : [15, 30, 45, 60];

  const absDelta = jumps[Math.floor(Math.random() * jumps.length)];
  const direction = Math.random() < 0.5 ? 'after' : 'before';
  const signedDelta = direction === 'after' ? absDelta : -absDelta;
  const answer = addMinutes(start.hour, start.minute, signedDelta);

  const options = [answer];
  const candidates = [
    addMinutes(start.hour, start.minute, -signedDelta), // common mistake: wrong direction
    addMinutes(answer.hour, answer.minute, 15),
    addMinutes(answer.hour, answer.minute, -15),
    addMinutes(answer.hour, answer.minute, 30),
    addMinutes(answer.hour, answer.minute, 60),
  ];

  for (const c of candidates) {
    if (options.length < 4 && !options.some((o) => timesMatch(o, c))) {
      options.push(c);
    }
  }

  return {
    start,
    absDelta,
    direction,
    signedDelta,
    answer,
    options: shuffle(options),
  };
}

export default function ElapsedTimeGame({ difficulty = 'easy', onExit }) {
  const { state, recordGameWin, recordAnswer } = useApp();
  const [level, setLevel] = useState(difficulty);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [starsEarned, setStarsEarned] = useState(0);
  const [hadMistake, setHadMistake] = useState(false);
  const [challenge, setChallenge] = useState(() => makeChallenge(difficulty));
  const [pickedKey, setPickedKey] = useState(null);
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [showDemo, setShowDemo] = useState(false);
  const [done, setDone] = useState(false);

  const jumpLabel = challenge.absDelta === 60 ? '1 hour' : `${challenge.absDelta} minutes`;
  const signSymbol = challenge.direction === 'after' ? '+' : '−';
  const starsPerRound = level === 'hard' ? 3 : 2;

  const choose = (opt) => {
    if (feedback === 'correct') return;
    setPickedKey(fmt(opt));
    if (timesMatch(opt, challenge.answer)) {
      recordAnswer(true);
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      const earned = hadMistake ? 1 : starsPerRound;
      setScore((s) => s + 1);
      setStarsEarned((st) => st + earned);
      setFeedback('correct');
      setShowDemo(true);
    } else {
      recordAnswer(false);
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
      setHadMistake(true);
      setFeedback('wrong');
      setTimeout(() => setPickedKey(null), 650);
    }
  };

  const next = () => {
    if (round >= TOTAL_ROUNDS) {
      setDone(true);
      recordGameWin(
        'elapsed',
        `Before & After (${score}/${TOTAL_ROUNDS})`,
        Math.max(starsEarned, 6)
      );
      return;
    }
    setRound((r) => r + 1);
    setChallenge(makeChallenge(level));
    setPickedKey(null);
    setFeedback(null);
    setHadMistake(false);
    setShowDemo(false);
  };

  const restart = (nextLevel = level) => {
    setLevel(nextLevel);
    setRound(1);
    setScore(0);
    setStarsEarned(0);
    setHadMistake(false);
    setChallenge(makeChallenge(nextLevel));
    setPickedKey(null);
    setFeedback(null);
    setShowDemo(false);
    setDone(false);
  };

  if (done) {
    const reward = Math.max(starsEarned, 6);
    return (
      <div className="card card-yellow animate-slide" style={{ textAlign: 'center', padding: 26 }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
          <ClockMascot pose="trophy" size={116} className="animate-float" />
        </div>
        <div className="chip yellow" style={{ marginBottom: 10 }}>
          <Star size={14} fill="#FBBF24" color="#B45309" /> +{reward} Stars Earned!
        </div>
        <h2 className="display" style={{ margin: '0 0 6px', fontSize: 25, color: '#78350F' }}>
          Time Traveler Pro!
        </h2>
        <p style={{ margin: '0 0 18px', color: '#92400E', fontWeight: 700 }}>
          You solved <strong>{score}</strong> out of <strong>{TOTAL_ROUNDS}</strong> Before &amp; After questions!
        </p>
        <div className="grid-2">
          <button className="btn btn-soft" onClick={onExit}>More Games</button>
          <button className="btn btn-primary" onClick={() => restart(level)}>
            <RotateCcw size={18} /> Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack animate-slide">
      <div className="row-between">
        <span className="chip purple">Round {round} / {TOTAL_ROUNDS}</span>
        <div className="row" style={{ gap: 6 }}>
          <span className="chip blue">Score: {score}</span>
          <span className="chip yellow">
            <Star size={13} fill="#FBBF24" color="#B45309" /> {starsEarned}
          </span>
        </div>
      </div>
      <ProgressBar value={round} max={TOTAL_ROUNDS} height={11} />

      {/* Difficulty Switcher */}
      <div className="segmented" role="group" aria-label="Before and after difficulty">
        {[
          { id: 'easy', label: '🌱 Easy' },
          { id: 'medium', label: '⭐ 15 & 30m' },
          { id: 'hard', label: '🔥 Hard' },
        ].map((lvl) => (
          <button
            key={lvl.id}
            className={`segmented-btn ${level === lvl.id ? 'active' : ''}`}
            onClick={() => {
              playTap(state.settings.sound);
              restart(lvl.id);
            }}
          >
            {lvl.label}
          </button>
        ))}
      </div>

      <div className="card" style={{ textAlign: 'center', padding: 16 }}>
        <div className="row-between" style={{ marginBottom: 10 }}>
          <span className={`chip ${challenge.direction === 'after' ? 'green' : 'pink'}`}>
            {challenge.direction === 'after' ? '⏩ AFTER (+)' : '⏪ BEFORE (−)'} {jumpLabel}
          </span>
          <div className="row" style={{ gap: 6 }}>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 34, height: 34 }}
              aria-label="Read question aloud"
              onClick={() =>
                speakText(`What time is ${jumpLabel} ${challenge.direction} ${fmt(challenge.start)}?`, state.settings.sound)
              }
            >
              <Volume2 size={16} />
            </button>
            <button
              type="button"
              className="chip blue"
              onClick={() => {
                playTap(state.settings.sound);
                setShowDemo((d) => !d);
              }}
            >
              <Eye size={13} /> {showDemo ? 'Hide Demo' : 'Show Demo'}
            </button>
          </div>
        </div>

        <h3 className="display" style={{ margin: '0 0 10px', fontSize: 19, color: '#3B3355', lineHeight: 1.25 }}>
          What time is <span style={{ color: challenge.direction === 'after' ? '#16A34A' : '#DB2777' }}>{jumpLabel} {challenge.direction.toUpperCase()}</span>{' '}
          <span style={{ color: '#7C3AED' }}>{fmt(challenge.start)}</span>?
        </h3>

        {/* Visual Clock Demonstration */}
        {showDemo && feedback === 'correct' ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, margin: '8px 0 10px' }}>
            <div style={{ textAlign: 'center' }}>
              <AnalogClock hour={challenge.start.hour} minute={challenge.start.minute} size={118} showMinuteNumbers />
              <div className="display" style={{ fontSize: 13, fontWeight: 700, color: '#635B80', marginTop: 4 }}>
                Start: {fmt(challenge.start)}
              </div>
            </div>
            <div className="display" style={{ fontSize: 20, fontWeight: 700, color: '#7C3AED' }}>
              {signSymbol}{challenge.absDelta}m<br />→
            </div>
            <div style={{ textAlign: 'center' }}>
              <AnalogClock hour={challenge.answer.hour} minute={challenge.answer.minute} size={118} showMinuteNumbers highlightMinuteMarks />
              <div className="display" style={{ fontSize: 13, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
                End: {fmt(challenge.answer)}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <AnalogClock
              hour={challenge.start.hour}
              minute={challenge.start.minute}
              size={206}
              showMinuteNumbers
              highlightMinuteMarks={showDemo}
            />
            <DigitalReadout hour={challenge.start.hour} minute={challenge.start.minute} compact />
          </div>
        )}

        {showDemo && feedback !== 'correct' && (
          <div className="feedback-banner info" style={{ marginTop: 10, justifyContent: 'center', fontSize: 12.5 }}>
            Move the green minute hand {challenge.direction === 'after' ? 'FORWARD (clockwise)' : 'BACKWARD (counter-clockwise)'} by {jumpLabel}!
          </div>
        )}

        <div className="grid-2" style={{ marginTop: 14 }}>
          {challenge.options.map((opt) => {
            const k = fmt(opt);
            const isCorrect = timesMatch(opt, challenge.answer);
            const isPicked = pickedKey === k;
            let cls = 'choice-btn';
            if (feedback === 'correct' && isCorrect) cls += ' correct';
            else if (isPicked && !isCorrect) cls += ' wrong';
            return (
              <button key={k} className={cls} onClick={() => choose(opt)} disabled={feedback === 'correct'}>
                <span>{k}</span>
                <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.72 }}>
                  {timeToWords(opt.hour, opt.minute)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Instant Feedback */}
        {feedback === 'correct' && (
          <div className="feedback-banner correct" style={{ marginTop: 12, justifyContent: 'center', fontSize: 13.5 }}>
            <CheckCircle2 size={18} />
            <span>
              <strong>{fmt(challenge.start)} {signSymbol} {challenge.absDelta} min = {fmt(challenge.answer)}</strong>!
              {!hadMistake ? ` +${starsPerRound} ⭐` : ' +1 ⭐'}
            </span>
          </div>
        )}

        {feedback === 'wrong' && (
          <div className="feedback-banner wrong" style={{ marginTop: 12, justifyContent: 'center', fontSize: 13 }}>
            Oops! Count {challenge.absDelta} minutes <strong>{challenge.direction}</strong> {fmt(challenge.start)} and try again!
          </div>
        )}

        {feedback === 'correct' && (
          <button className="btn btn-success btn-block" style={{ marginTop: 14 }} onClick={next}>
            {round === TOTAL_ROUNDS ? 'See My Stars!' : 'Next Question'} <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
