import React, { useState } from 'react';
import { Lightbulb, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import AnalogClock from '../clock/AnalogClock';
import DigitalReadout from '../clock/DigitalReadout';
import ProgressBar from '../common/ProgressBar';
import { useApp } from '../../context/AppContext';
import { randomTimeForDifficulty, timeToWords, timesMatch } from '../../utils/timeHelpers';
import { playCorrect, playWrong, speakText } from '../../utils/sound';
import { hapticSuccess, hapticError } from '../../utils/haptics';

const TOTAL_ROUNDS = 5;

export default function SetClockGame({ difficulty = 'easy', onExit }) {
  const { state, tr, recordGameWin, recordAnswer } = useApp();
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState(() => randomTimeForDifficulty(difficulty));
  const [current, setCurrent] = useState({ hour: 12, minute: 0 });
  const [status, setStatus] = useState('playing'); // playing | correct | wrong | done
  const [showHint, setShowHint] = useState(false);

  const snapStep = difficulty === 'easy' ? 30 : difficulty === 'medium' ? 15 : 5;

  const checkAnswer = () => {
    if (timesMatch(current, target)) {
      recordAnswer(true);
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      setScore((s) => s + 1);
      setStatus('correct');
    } else {
      recordAnswer(false);
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
      setStatus('wrong');
      setTimeout(() => setStatus('playing'), 1400);
    }
  };

  const nextRound = () => {
    if (round >= TOTAL_ROUNDS) {
      setStatus('done');
      const reward = difficulty === 'hard' ? 14 : difficulty === 'medium' ? 11 : 8;
      recordGameWin('set_clock', `Set the Clock (${score}/${TOTAL_ROUNDS})`, reward);
      return;
    }
    setRound((r) => r + 1);
    setTarget(randomTimeForDifficulty(difficulty));
    setCurrent({ hour: 12, minute: 0 });
    setShowHint(false);
    setStatus('playing');
  };

  const restart = () => {
    setRound(1);
    setScore(0);
    setTarget(randomTimeForDifficulty(difficulty));
    setCurrent({ hour: 12, minute: 0 });
    setShowHint(false);
    setStatus('playing');
  };

  if (status === 'done') {
    return (
      <div className="card animate-slide" style={{ textAlign: 'center', padding: 24 }}>
        <div style={{ fontSize: 56, marginBottom: 8 }}>🎉</div>
        <h2 className="display" style={{ margin: '0 0 6px', fontSize: 24 }}>Super Time Setter!</h2>
        <p style={{ margin: '0 0 18px', color: '#5A5F7A', fontWeight: 700 }}>
          You got {score} out of {TOTAL_ROUNDS} clocks spot-on!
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
        <span className="chip red">Round {round} / {TOTAL_ROUNDS}</span>
        <span className="chip amber">Score: {score}</span>
      </div>
      <ProgressBar value={round} max={TOTAL_ROUNDS} color="linear-gradient(90deg, #FF5D5D, #FFB703)" height={10} />

      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: '#8C92AC', marginBottom: 6 }}>
          {tr('game.setClockTo')}
        </div>
        <div style={{ marginBottom: 6 }}>
          <DigitalReadout hour={target.hour} minute={target.minute} />
        </div>
        <button
          className="chip teal"
          onClick={() => speakText(`Set the clock to ${timeToWords(target.hour, target.minute)}`, state.settings.sound)}
        >
          🔊 “{timeToWords(target.hour, target.minute)}”
        </button>

        <div style={{ margin: '14px auto 8px' }}>
          <AnalogClock
            hour={current.hour}
            minute={current.minute}
            size={260}
            interactive={status !== 'correct'}
            onChange={setCurrent}
            snapStep={snapStep}
            showMinuteNumbers={showHint || difficulty === 'hard'}
            showQuarters={showHint}
            showLabels={showHint}
            soundEnabled={state.settings.sound}
            hapticsEnabled={state.settings.haptics}
          />
        </div>

        <div style={{ fontSize: 13, fontWeight: 700, color: '#5A5F7A', marginBottom: 10 }}>
          Your clock shows: <strong style={{ color: '#4A6CF7' }}>{current.hour}:{String(current.minute).padStart(2, '0')}</strong>
        </div>

        {showHint && (
          <div className="feedback-banner info" style={{ marginBottom: 10, justifyContent: 'center', fontSize: 13 }}>
            <Lightbulb size={16} />
            Point pink hand to <strong>{target.hour}</strong> and green hand to <strong>{target.minute === 0 ? 12 : target.minute / 5}</strong>!
          </div>
        )}

        {status === 'correct' && (
          <div className="feedback-banner correct" style={{ marginBottom: 10, justifyContent: 'center' }}>
            <CheckCircle2 size={18} /> Nailed it! {timeToWords(target.hour, target.minute)}!
          </div>
        )}

        {status === 'wrong' && (
          <div className="feedback-banner wrong" style={{ marginBottom: 10, justifyContent: 'center' }}>
            Almost! Give those hands another spin!
          </div>
        )}

        {status === 'correct' ? (
          <button className="btn btn-success btn-block" onClick={nextRound}>
            {round === TOTAL_ROUNDS ? tr('game.seeResults') : tr('game.nextClock')} <ArrowRight size={18} />
          </button>
        ) : (
          <div className="row">
            <button
              className="btn btn-soft btn-sm"
              style={{ minHeight: 50, padding: '0 14px' }}
              onClick={() => setShowHint((h) => !h)}
              aria-label="Toggle hint"
            >
              <Lightbulb size={18} color="#FFB703" /> {tr('learn.hint')}
            </button>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={checkAnswer}>
              {tr('game.checkClock')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
