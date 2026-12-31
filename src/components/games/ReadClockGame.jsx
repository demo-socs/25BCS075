import React, { useState } from 'react';
import { ArrowRight, RotateCcw, Lightbulb } from 'lucide-react';
import AnalogClock from '../clock/AnalogClock';
import ProgressBar from '../common/ProgressBar';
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

function makeQuestion(difficulty) {
  const target = randomTimeForDifficulty(difficulty);
  return {
    target,
    choices: buildTimeChoices(target, difficulty, 4),
  };
}

export default function ReadClockGame({ difficulty = 'easy', onExit }) {
  const { state, recordGameWin } = useApp();
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [question, setQuestion] = useState(() => makeQuestion(difficulty));
  const [pickedKey, setPickedKey] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(false);

  const keyOf = (t) => `${t.hour}:${String(t.minute).padStart(2, '0')}`;

  const pickChoice = (choice) => {
    if (answered) return;
    const isRight = timesMatch(choice, question.target);
    setPickedKey(keyOf(choice));
    if (isRight) {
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
      const reward = difficulty === 'hard' ? 14 : difficulty === 'medium' ? 11 : 8;
      recordGameWin('read_clock', `Read the Clock (${score}/${TOTAL_ROUNDS})`, reward);
      return;
    }
    setRound((r) => r + 1);
    setQuestion(makeQuestion(difficulty));
    setPickedKey(null);
    setAnswered(false);
    setShowHint(false);
  };

  const restart = () => {
    setRound(1);
    setScore(0);
    setQuestion(makeQuestion(difficulty));
    setPickedKey(null);
    setAnswered(false);
    setShowHint(false);
    setDone(false);
  };

  if (done) {
    return (
      <div className="card animate-slide" style={{ textAlign: 'center', padding: 24 }}>
        <div style={{ fontSize: 56, marginBottom: 8 }}>👀✨</div>
        <h2 className="display" style={{ margin: '0 0 6px', fontSize: 24 }}>Sharp Clock Reader!</h2>
        <p style={{ margin: '0 0 18px', color: '#5A5F7A', fontWeight: 700 }}>
          You read {score} out of {TOTAL_ROUNDS} clocks correctly!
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
        <span className="chip teal">Round {round} / {TOTAL_ROUNDS}</span>
        <span className="chip amber">Score: {score}</span>
      </div>
      <ProgressBar value={round} max={TOTAL_ROUNDS} color="linear-gradient(90deg, #00A896, #4A6CF7)" height={10} />

      <div className="card" style={{ textAlign: 'center' }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#8C92AC' }}>WHAT TIME IS IT?</span>
          <button className="chip amber" onClick={() => setShowHint((h) => !h)}>
            <Lightbulb size={13} /> Hint
          </button>
        </div>

        <AnalogClock
          hour={question.target.hour}
          minute={question.target.minute}
          size={230}
          showMinuteNumbers={showHint || difficulty === 'hard'}
          showLabels={showHint}
        />

        <div className="grid-2" style={{ marginTop: 16 }}>
          {question.choices.map((c) => {
            const k = keyOf(c);
            const isPicked = pickedKey === k;
            const isCorrect = timesMatch(c, question.target);
            let cls = 'choice-btn';
            if (answered && isCorrect) cls += ' correct';
            else if (isPicked && !isCorrect) cls += ' wrong';
            return (
              <button key={k} className={cls} onClick={() => pickChoice(c)} disabled={answered}>
                <span>{k}</span>
                <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.72 }}>
                  {timeToWords(c.hour, c.minute)}
                </span>
              </button>
            );
          })}
        </div>

        {answered && (
          <button className="btn btn-success btn-block" style={{ marginTop: 14 }} onClick={next}>
            {round === TOTAL_ROUNDS ? 'See Results' : 'Next Question'} <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
