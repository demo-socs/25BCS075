import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, RotateCcw, Star } from 'lucide-react';
import AnalogClock from '../clock/AnalogClock';
import ProgressBar from '../common/ProgressBar';
import ClockMascot from '../common/ClockMascot';
import { useApp } from '../../context/AppContext';
import {
  buildTimeChoices,
  randomTimeForDifficulty,
  timeToWords,
  timesMatch,
} from '../../utils/timeHelpers';
import { playCorrect, playWrong } from '../../utils/sound';
import { hapticSuccess, hapticError } from '../../utils/haptics';

const TOTAL_ROUNDS = 5;

function makeQuestion(difficulty, prevTarget = null) {
  let target = randomTimeForDifficulty(difficulty);
  let guard = 0;
  while (prevTarget && timesMatch(target, prevTarget) && guard < 12) {
    target = randomTimeForDifficulty(difficulty);
    guard += 1;
  }
  return {
    target,
    choices: buildTimeChoices(target, difficulty, 4),
  };
}

export default function ReadClockGame({ difficulty = 'easy', onExit }) {
  const { state, recordGameWin, recordAnswer } = useApp();
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [starsEarned, setStarsEarned] = useState(0);
  const [roundResults, setRoundResults] = useState([]); // 'first' | 'retry'
  const [hadMistake, setHadMistake] = useState(false);
  const [question, setQuestion] = useState(() => makeQuestion(difficulty));
  const [pickedKey, setPickedKey] = useState(null);
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(false);

  const keyOf = (t) => `${t.hour}:${String(t.minute).padStart(2, '0')}`;
  const starsPerRound = difficulty === 'hard' ? 3 : 2;
  const targetKey = keyOf(question.target);

  const pickChoice = (choice) => {
    if (feedback === 'correct') return;
    const isRight = timesMatch(choice, question.target);
    setPickedKey(keyOf(choice));

    if (isRight) {
      recordAnswer(true);
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      const earned = hadMistake ? 1 : starsPerRound;
      setScore((s) => s + 1);
      setStarsEarned((st) => st + earned);
      setRoundResults((prev) => [...prev, hadMistake ? 'retry' : 'first']);
      setFeedback('correct');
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
      const totalReward = Math.max(starsEarned, 5);
      setDone(true);
      recordGameWin('read_clock', `Read the Clock (${score}/${TOTAL_ROUNDS})`, totalReward);
      return;
    }
    setRound((r) => r + 1);
    setQuestion((prev) => makeQuestion(difficulty, prev.target));
    setPickedKey(null);
    setFeedback(null);
    setHadMistake(false);
    setShowHint(false);
  };

  const restart = () => {
    setRound(1);
    setScore(0);
    setStarsEarned(0);
    setRoundResults([]);
    setHadMistake(false);
    setQuestion(makeQuestion(difficulty));
    setPickedKey(null);
    setFeedback(null);
    setShowHint(false);
    setDone(false);
  };

  if (done) {
    const finalStars = Math.max(starsEarned, 5);
    return (
      <div className="card card-yellow animate-slide" style={{ textAlign: 'center', padding: 26 }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
          <ClockMascot pose="trophy" size={116} className="animate-float" />
        </div>
        <div className="chip yellow" style={{ marginBottom: 10 }}>
          <Star size={14} fill="#FBBF24" color="#B45309" /> +{finalStars} Stars Earned!
        </div>
        <h2 className="display" style={{ margin: '0 0 6px', fontSize: 25, color: '#78350F' }}>
          Sharp Clock Reader!
        </h2>
        <p style={{ margin: '0 0 18px', color: '#92400E', fontWeight: 700 }}>
          You read <strong>{score}</strong> out of <strong>{TOTAL_ROUNDS}</strong> clocks accurately!
        </p>

        {/* Round Summary Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 18 }}>
          {roundResults.map((res, idx) => (
            <span
              key={idx}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: res === 'first' ? '#DCFCE7' : '#FEF9C3',
                border: `2.5px solid ${res === 'first' ? '#22C55E' : '#F59E0B'}`,
                display: 'grid',
                placeItems: 'center',
                fontSize: 15,
              }}
              title={res === 'first' ? 'First try!' : 'Got it!'}
            >
              {res === 'first' ? '⭐' : '✓'}
            </span>
          ))}
        </div>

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
      {/* Top Progress Row */}
      <div className="row-between">
        <span className="chip green">Round {round} / {TOTAL_ROUNDS}</span>
        <div className="row" style={{ gap: 6 }}>
          <span className="chip blue">Score: {score}</span>
          <span className="chip yellow">
            <Star size={13} fill="#FBBF24" color="#B45309" /> {starsEarned}
          </span>
        </div>
      </div>

      {/* Progress Bar + Round Indicator Dots */}
      <div className="stack" style={{ gap: 6 }}>
        <ProgressBar value={round} max={TOTAL_ROUNDS} height={11} />
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
          {Array.from({ length: TOTAL_ROUNDS }, (_, i) => {
            const res = roundResults[i];
            const isCurrent = i + 1 === round && !res;
            return (
              <span
                key={i}
                style={{
                  width: isCurrent ? 22 : 10,
                  height: 10,
                  borderRadius: 99,
                  background: res === 'first'
                    ? '#22C55E'
                    : res === 'retry'
                      ? '#F59E0B'
                      : isCurrent
                        ? '#7C3AED'
                        : '#E5DCF6',
                  transition: 'all 0.25s ease',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Main Question Card */}
      <div className="card" style={{ textAlign: 'center' }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#9288B0' }}>
            SELECT THE RIGHT DIGITAL TIME
          </span>
          <button
            type="button"
            className="chip yellow"
            onClick={() => setShowHint((h) => !h)}
          >
            <Lightbulb size={13} /> Hint
          </button>
        </div>

        <AnalogClock
          hour={question.target.hour}
          minute={question.target.minute}
          size={232}
          showMinuteNumbers={showHint || difficulty === 'hard'}
          highlightMinuteMarks={showHint}
          showLabels={showHint}
        />

        {showHint && (
          <div className="feedback-banner info" style={{ marginTop: 10, justifyContent: 'center', fontSize: 13 }}>
            <Lightbulb size={16} />
            Check the short <strong>pink</strong> hand for the hour and the long <strong>green</strong> hand for minutes!
          </div>
        )}

        <div className="grid-2" style={{ marginTop: 16 }}>
          {question.choices.map((c) => {
            const k = keyOf(c);
            const isPicked = pickedKey === k;
            const isCorrect = timesMatch(c, question.target);
            let cls = 'choice-btn';
            if (feedback === 'correct' && isCorrect) cls += ' correct';
            else if (isPicked && !isCorrect) cls += ' wrong';
            return (
              <button
                key={k}
                className={cls}
                onClick={() => pickChoice(c)}
                disabled={feedback === 'correct'}
              >
                <span>{k}</span>
                <span style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.72 }}>
                  {timeToWords(c.hour, c.minute)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Instant Feedback Banner */}
        {feedback === 'correct' && (
          <div className="feedback-banner correct" style={{ marginTop: 14, justifyContent: 'center' }}>
            <CheckCircle2 size={18} />
            <span>
              Yay! It is <strong>{targetKey}</strong> ({timeToWords(question.target.hour, question.target.minute)})!
              {!hadMistake ? ` +${starsPerRound} ⭐` : ' +1 ⭐'}
            </span>
          </div>
        )}

        {feedback === 'wrong' && (
          <div className="feedback-banner wrong" style={{ marginTop: 14, justifyContent: 'center', fontSize: 13.5 }}>
            Not quite! Look closely at both hands and try again!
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
