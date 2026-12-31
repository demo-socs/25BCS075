import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, RotateCcw, Star, Volume2 } from 'lucide-react';
import AnalogClock from '../clock/AnalogClock';
import ProgressBar from '../common/ProgressBar';
import ClockMascot from '../common/ClockMascot';
import { useApp } from '../../context/AppContext';
import { from24Hour, shuffle } from '../../utils/timeHelpers';
import { playCorrect, playTap, playWrong, speakText } from '../../utils/sound';
import { hapticError, hapticSuccess } from '../../utils/haptics';

const TOTAL_ROUNDS = 5;

const ACTIVITIES = [
  { id: 'playing', label: 'playing at the park', verb: 'Played', emoji: '⚽', bg: '#FCE7F3', border: '#F9A8D4' },
  { id: 'studying', label: 'studying math', verb: 'Studied', emoji: '📚', bg: '#E0F2FE', border: '#7DD3FC' },
  { id: 'reading', label: 'reading a storybook', verb: 'Read', emoji: '📖', bg: '#F3E8FF', border: '#C4B5FD' },
  { id: 'drawing', label: 'painting & drawing', verb: 'Painted', emoji: '🎨', bg: '#FEF9C3', border: '#FCD34D' },
  { id: 'baking', label: 'baking cookies', verb: 'Baked', emoji: '🍪', bg: '#DCFCE7', border: '#86EFAC' },
];

function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} minutes`;
  if (m === 0) return h === 1 ? '1 hour' : `${h} hours`;
  return `${h} hr ${m} min`;
}

function fmtTime(t) {
  return `${t.hour}:${String(t.minute).padStart(2, '0')} ${t.period}`;
}

function makeQuestion(difficulty = 'easy') {
  const activity = ACTIVITIES[Math.floor(Math.random() * ACTIVITIES.length)];
  const startMinutesPool = difficulty === 'easy' ? [0, 30] : [0, 15, 30, 45];
  const durationPool =
    difficulty === 'easy'
      ? [30, 60, 90]
      : difficulty === 'medium'
        ? [15, 30, 45, 60, 75, 90]
        : [15, 20, 35, 45, 60, 75, 90, 105, 120];

  const startH24 = 8 + Math.floor(Math.random() * 10); // 8:00 AM .. 5:45 PM
  const startMin = startMinutesPool[Math.floor(Math.random() * startMinutesPool.length)];
  const duration = durationPool[Math.floor(Math.random() * durationPool.length)];

  const startTotal = startH24 * 60 + startMin;
  const endTotal = startTotal + duration;
  const endH24 = Math.floor(endTotal / 60) % 24;
  const endMin = endTotal % 60;

  const s12 = from24Hour(startH24);
  const e12 = from24Hour(endH24);

  const start = { hour: s12.hour12, minute: startMin, period: s12.period, total: startTotal };
  const end = { hour: e12.hour12, minute: endMin, period: e12.period, total: endTotal };

  // Build 4 unique duration choices
  const choices = [duration];
  const distractorPool = [15, 20, 30, 45, 60, 75, 90, 105, 120, 150];
  const offsets = shuffle([-30, -15, 15, 30, 45]);
  for (const off of offsets) {
    const cand = duration + off;
    if (choices.length < 4 && cand >= 15 && !choices.includes(cand)) {
      choices.push(cand);
    }
  }
  for (const cand of shuffle(distractorPool)) {
    if (choices.length < 4 && !choices.includes(cand)) {
      choices.push(cand);
    }
  }

  // Build accurate step-by-step explanation
  const steps = [];
  if (duration < 60) {
    steps.push(`Start at ${fmtTime(start)}.`);
    steps.push(`Count forward from ${startMin === 0 ? ':00' : `:${String(startMin).padStart(2, '0')}`} to ${fmtTime(end)}.`);
    steps.push(`Total time passed = ${formatDuration(duration)}.`);
  } else {
    const fullHrs = Math.floor(duration / 60);
    const remMins = duration % 60;
    const afterHours = from24Hour((startH24 + fullHrs) % 24);
    steps.push(`Start at ${fmtTime(start)}.`);
    steps.push(`Add ${fullHrs} ${fullHrs === 1 ? 'hour' : 'hours'} → ${afterHours.hour12}:${String(startMin).padStart(2, '0')} ${afterHours.period}.`);
    if (remMins > 0) {
      steps.push(`Add ${remMins} more minutes → ${fmtTime(end)}.`);
    }
    steps.push(`Total time passed = ${formatDuration(duration)}!`);
  }

  return {
    activity,
    start,
    end,
    duration,
    choices: shuffle(choices),
    steps,
  };
}

export default function DurationChallengeGame({ difficulty = 'easy', onExit }) {
  const { state, recordGameWin, recordAnswer } = useApp();
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [starsEarned, setStarsEarned] = useState(0);
  const [hadMistake, setHadMistake] = useState(false);
  const [question, setQuestion] = useState(() => makeQuestion(difficulty));
  const [picked, setPicked] = useState(null);
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [showSteps, setShowSteps] = useState(false);
  const [done, setDone] = useState(false);

  const starsPerRound = difficulty === 'hard' ? 3 : 2;

  const choose = (mins) => {
    if (feedback === 'correct') return;
    setPicked(mins);
    if (mins === question.duration) {
      recordAnswer(true);
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      const earned = hadMistake ? 1 : starsPerRound;
      setScore((s) => s + 1);
      setStarsEarned((st) => st + earned);
      setFeedback('correct');
      setShowSteps(true);
    } else {
      recordAnswer(false);
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
      setHadMistake(true);
      setFeedback('wrong');
      setTimeout(() => setPicked(null), 650);
    }
  };

  const next = () => {
    if (round >= TOTAL_ROUNDS) {
      setDone(true);
      recordGameWin('duration', `Elapsed Time (${score}/${TOTAL_ROUNDS})`, Math.max(starsEarned, 6));
      return;
    }
    setRound((r) => r + 1);
    setQuestion(makeQuestion(difficulty));
    setPicked(null);
    setFeedback(null);
    setHadMistake(false);
    setShowSteps(false);
  };

  const restart = () => {
    setRound(1);
    setScore(0);
    setStarsEarned(0);
    setHadMistake(false);
    setQuestion(makeQuestion(difficulty));
    setPicked(null);
    setFeedback(null);
    setShowSteps(false);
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
          Duration Detective!
        </h2>
        <p style={{ margin: '0 0 18px', color: '#92400E', fontWeight: 700 }}>
          You solved <strong>{score}</strong> out of <strong>{TOTAL_ROUNDS}</strong> elapsed time challenges!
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
        <span className="chip green">Round {round} / {TOTAL_ROUNDS}</span>
        <div className="row" style={{ gap: 6 }}>
          <span className="chip blue">Score: {score}</span>
          <span className="chip yellow">
            <Star size={13} fill="#FBBF24" color="#B45309" /> {starsEarned}
          </span>
        </div>
      </div>
      <ProgressBar value={round} max={TOTAL_ROUNDS} height={11} />

      <div className="card" style={{ textAlign: 'center', padding: 16 }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span
            className="chip"
            style={{ background: question.activity.bg, color: '#3B3355', border: `1.5px solid ${question.activity.border}` }}
          >
            {question.activity.emoji} Activity Time
          </span>
          <div className="row" style={{ gap: 6 }}>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 34, height: 34 }}
              aria-label="Read question aloud"
              onClick={() =>
                speakText(
                  `You started ${question.activity.label} at ${fmtTime(question.start)} and finished at ${fmtTime(question.end)}. How long did it take?`,
                  state.settings.sound
                )
              }
            >
              <Volume2 size={16} />
            </button>
            <button
              type="button"
              className="chip yellow"
              onClick={() => {
                playTap(state.settings.sound);
                setShowSteps((s) => !s);
              }}
            >
              <Lightbulb size={13} /> {showSteps ? 'Hide Steps' : 'Step Hint'}
            </button>
          </div>
        </div>

        <h3 className="display" style={{ margin: '0 0 12px', fontSize: 18, color: '#3B3355', lineHeight: 1.3 }}>
          You started <strong>{question.activity.label}</strong> at{' '}
          <span style={{ color: '#7C3AED' }}>{fmtTime(question.start)}</span> and finished at{' '}
          <span style={{ color: '#16A34A' }}>{fmtTime(question.end)}</span>.<br />
          How long did it take?
        </h3>

        {/* Side-by-side Visual Clock Demonstration */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            padding: '12px 8px',
            borderRadius: 22,
            background: question.activity.bg,
            border: `2px solid ${question.activity.border}`,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <AnalogClock hour={question.start.hour} minute={question.start.minute} size={114} showMinuteNumbers />
            <div className="display" style={{ fontSize: 12.5, fontWeight: 700, color: '#7C3AED', marginTop: 4 }}>
              Start<br />{fmtTime(question.start)}
            </div>
          </div>

          <div className="display" style={{ fontSize: 22, fontWeight: 700, color: '#3B3355' }}>
            {question.activity.emoji}<br />→
          </div>

          <div style={{ textAlign: 'center' }}>
            <AnalogClock hour={question.end.hour} minute={question.end.minute} size={114} showMinuteNumbers highlightMinuteMarks={feedback === 'correct'} />
            <div className="display" style={{ fontSize: 12.5, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
              End<br />{fmtTime(question.end)}
            </div>
          </div>
        </div>

        {/* Step-by-Step Explanation Card */}
        {showSteps && (
          <div
            style={{
              marginTop: 12,
              padding: '11px 14px',
              borderRadius: 18,
              background: '#F0F9FF',
              border: '2px solid #BAE6FD',
              textAlign: 'left',
            }}
          >
            <div className="display" style={{ fontSize: 12.5, fontWeight: 700, color: '#0284C7', marginBottom: 4 }}>
              STEP-BY-STEP:
            </div>
            {question.steps.map((line, i) => (
              <div key={i} style={{ fontSize: 12.5, fontWeight: 700, color: '#0C4A6E', marginTop: 2 }}>
                {i + 1}. {line}
              </div>
            ))}
          </div>
        )}

        {/* Multiple-Choice Duration Buttons */}
        <div className="grid-2" style={{ marginTop: 14 }}>
          {question.choices.map((mins) => {
            const isCorrect = mins === question.duration;
            const isPicked = picked === mins;
            let cls = 'choice-btn';
            if (feedback === 'correct' && isCorrect) cls += ' correct';
            else if (isPicked && !isCorrect) cls += ' wrong';
            return (
              <button
                key={mins}
                className={cls}
                onClick={() => choose(mins)}
                disabled={feedback === 'correct'}
                style={{ fontSize: 16 }}
              >
                {formatDuration(mins)}
              </button>
            );
          })}
        </div>

        {feedback === 'correct' && (
          <div className="feedback-banner correct" style={{ marginTop: 12, justifyContent: 'center', fontSize: 13.5 }}>
            <CheckCircle2 size={18} />
            <span>
              {question.activity.verb} for <strong>{formatDuration(question.duration)}</strong>!
              {!hadMistake ? ` +${starsPerRound} ⭐` : ' +1 ⭐'}
            </span>
          </div>
        )}

        {feedback === 'wrong' && (
          <div className="feedback-banner wrong" style={{ marginTop: 12, justifyContent: 'center', fontSize: 13 }}>
            Not quite! Tap <strong>Step Hint</strong> above to count forward carefully.
          </div>
        )}

        {feedback === 'correct' && (
          <button className="btn btn-success btn-block" style={{ marginTop: 14 }} onClick={next}>
            {round === TOTAL_ROUNDS ? 'See My Stars!' : 'Next Activity'} <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
