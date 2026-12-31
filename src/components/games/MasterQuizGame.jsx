import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Star, Volume2, XCircle } from 'lucide-react';
import AnalogClock from '../clock/AnalogClock';
import ProgressBar from '../common/ProgressBar';
import ClockMascot from '../common/ClockMascot';
import { useApp } from '../../context/AppContext';
import { playCorrect, playTap, playWrong, speakText } from '../../utils/sound';
import { hapticError, hapticSuccess } from '../../utils/haptics';

const QUESTIONS = [
  {
    id: 'q1-numbers',
    topic: 'Clock Numbers',
    emoji: '🔢',
    question: 'Which big number sits at the very bottom of a clock face?',
    clock: { hour: 6, minute: 0 },
    options: ['3', '6', '9', '12'],
    correctIndex: 1,
    explanation: '12 is at the top, 3 is on the right, 9 is on the left, and 6 sits straight at the bottom!',
  },
  {
    id: 'q2-hour-hand',
    topic: 'Hour Hand',
    emoji: '🩷',
    question: 'Which job does the SHORT pink hand do on our clock?',
    clock: { hour: 4, minute: 0, highlightHand: 'hour', showLabels: true },
    options: [
      'Counts the seconds',
      'Shows the hour',
      'Counts the minutes',
      'Shows the day of the week',
    ],
    correctIndex: 1,
    explanation: 'The short pink hand is the Hour Hand — it slowly points to the current hour!',
  },
  {
    id: 'q3-minute-hand',
    topic: 'Minute Hand',
    emoji: '💚',
    question: 'When the long green minute hand makes ONE full circle, how many minutes passed?',
    clock: { hour: 12, minute: 0, highlightHand: 'minute', showMinuteNumbers: true },
    options: ['12 minutes', '30 minutes', '60 minutes', '100 minutes'],
    correctIndex: 2,
    explanation: 'There are 60 minutes in 1 full hour — counting by 5s all the way around gives 60!',
  },
  {
    id: 'q4-full-hour',
    topic: 'Full Hours',
    emoji: '☀️',
    question: 'What full-hour time is shown on this clock?',
    clock: { hour: 3, minute: 0 },
    options: ['12:03', '3:00', '3:30', '6:00'],
    correctIndex: 1,
    explanation: 'The long green hand points straight UP to 12 (:00), and the short pink hand points to 3 → 3:00!',
  },
  {
    id: 'q5-half-hour',
    topic: 'Half Hours',
    emoji: '🌗',
    question: 'The pink hand is between 4 and 5, and the green hand points down to 6. What time is it?',
    clock: { hour: 4, minute: 30, showMinuteNumbers: true },
    options: ['4:00', '4:15', '4:30', '5:30'],
    correctIndex: 2,
    explanation: 'Halfway down on 6 means 30 minutes past. Since the pink hand passed 4, it is 4:30!',
  },
  {
    id: 'q6-minutes-5',
    topic: '5-Min Intervals',
    emoji: '✋',
    question: 'What time does this clock show?',
    clock: { hour: 2, minute: 5, showMinuteNumbers: true, highlightMinuteMarks: true },
    options: ['2:01', '2:05', '2:15', '1:10'],
    correctIndex: 1,
    explanation: 'Each big number adds 5 minutes. Pointing to 1 means :05, so it is 2:05!',
  },
  {
    id: 'q7-quarter-hour',
    topic: 'Quarter Hours',
    emoji: '🍕',
    question: 'Another way to say 2:15 is…',
    clock: { hour: 2, minute: 15, showQuarters: true, showMinuteNumbers: true },
    options: ['Half past two', 'Quarter past two', 'Quarter to two', 'Two o’clock'],
    correctIndex: 1,
    explanation: '15 minutes is one quarter of an hour, so 2:15 is called “quarter past two”!',
  },
  {
    id: 'q8-minutes-20',
    topic: '10-Min Intervals',
    emoji: '🎯',
    question: 'Skip-count by 5s to the green hand on 4. What time is it?',
    clock: { hour: 4, minute: 20, showMinuteNumbers: true, highlightMinuteMarks: true },
    options: ['4:04', '4:15', '4:20', '4:25'],
    correctIndex: 2,
    explanation: '5, 10, 15, 20! Four jumps of 5 minutes makes 4:20.',
  },
  {
    id: 'q9-routine',
    topic: 'Daily Routines',
    emoji: '🌅',
    question: 'When do most kids eat breakfast in the morning?',
    clock: { hour: 8, minute: 0 },
    options: ['8:00 AM', '8:00 PM', '12:00 AM', '9:00 PM'],
    correctIndex: 0,
    explanation: 'AM is morning (midnight to noon), so morning breakfast is at 8:00 AM!',
  },
  {
    id: 'q10-elapsed',
    topic: 'Elapsed Time',
    emoji: '⏳',
    question: 'You started reading at 3:00 PM and finished at 3:30 PM. How long did you read?',
    clock: { hour: 3, minute: 30, showMinuteNumbers: true },
    options: ['15 minutes', '20 minutes', '30 minutes', '1 hour'],
    correctIndex: 2,
    explanation: 'From 3:00 PM to 3:30 PM is exactly half an hour — 30 minutes!',
  },
];

export default function MasterQuizGame({ onExit }) {
  const { state, tr, recordGameWin, recordAnswer } = useApp();
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]); // { id, topic, emoji, correct }
  const [done, setDone] = useState(false);

  const q = QUESTIONS[idx];
  const score = answers.filter((a) => a.correct).length;
  const pct = Math.round((score / QUESTIONS.length) * 100);

  const handleAnswer = (optIdx) => {
    if (selected !== null) return;
    setSelected(optIdx);
    const isCorrect = optIdx === q.correctIndex;

    if (isCorrect) {
      recordAnswer(true);
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
    } else {
      recordAnswer(false);
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
    }

    setAnswers((prev) => [
      ...prev,
      { id: q.id, topic: q.topic, emoji: q.emoji, correct: isCorrect },
    ]);
  };

  const handleNext = () => {
    playTap(state.settings.sound);
    if (idx + 1 >= QUESTIONS.length) {
      const starsReward = Math.max(8, score * 2);
      setDone(true);
      recordGameWin('master_quiz', `Time Quiz (${score}/10 — ${pct}%)`, starsReward);
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
    }
  };

  const handleRetry = () => {
    playTap(state.settings.sound);
    setIdx(0);
    setSelected(null);
    setAnswers([]);
    setDone(false);
  };

  if (done) {
    const starsReward = Math.max(8, score * 2);
    const headline =
      score === 10
        ? 'Perfect 10/10! Genius!'
        : score >= 8
          ? 'Awesome Time Master!'
          : score >= 5
            ? 'Great Progress!'
            : 'Nice Try — Keep Practicing!';

    return (
      <div className="stack animate-slide">
        <div className="card card-yellow" style={{ textAlign: 'center', padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
            <ClockMascot pose={score >= 7 ? 'trophy' : 'happy'} size={116} className="animate-float" />
          </div>
          <div className="chip yellow" style={{ marginBottom: 8 }}>
            <Star size={14} fill="#FBBF24" color="#B45309" /> +{starsReward} Stars Earned!
          </div>
          <h2 className="display" style={{ margin: '0 0 4px', fontSize: 24, color: '#78350F' }}>
            {headline}
          </h2>
          <div className="display" style={{ fontSize: 38, fontWeight: 700, color: '#7C3AED', margin: '6px 0' }}>
            {score} / {QUESTIONS.length} ({pct}%)
          </div>
          <ProgressBar value={score} max={QUESTIONS.length} height={14} />

          {/* Topic Breakdown */}
          <div style={{ marginTop: 16, textAlign: 'left' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#78350F', marginBottom: 8 }}>
              TOPIC BREAKDOWN:
            </div>
            <div className="grid-2" style={{ gap: 7 }}>
              {answers.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 9px',
                    borderRadius: 14,
                    background: item.correct ? '#DCFCE7' : '#FCE7F3',
                    border: `2px solid ${item.correct ? '#86EFAC' : '#F9A8D4'}`,
                    fontSize: 12,
                    fontWeight: 700,
                    color: item.correct ? '#14532D' : '#831843',
                  }}
                >
                  <span>{item.correct ? '✅' : '❌'}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.topic}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid-2" style={{ marginTop: 18 }}>
            <button className="btn btn-soft" onClick={onExit}>
              {tr('game.allGames')}
            </button>
            <button className="btn btn-primary" onClick={handleRetry}>
              <RotateCcw size={18} /> {tr('game.retryQuiz')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isAnswered = selected !== null;
  const isRight = selected === q.correctIndex;

  return (
    <div className="stack animate-slide">
      {/* Header & Progress Bar */}
      <div className="row-between">
        <span className="chip purple">Question {idx + 1} / {QUESTIONS.length}</span>
        <span className="chip yellow">Score: {score}</span>
      </div>
      <ProgressBar value={idx + 1} max={QUESTIONS.length} height={11} />

      {/* Question Card */}
      <div className="card" style={{ textAlign: 'center', padding: 18 }}>
        <div className="row-between" style={{ marginBottom: 10 }}>
          <span className="chip blue">
            {q.emoji} {q.topic}
          </span>
          <button
            type="button"
            className="icon-btn"
            aria-label="Read question aloud"
            onClick={() => speakText(q.question, state.settings.sound)}
          >
            <Volume2 size={17} />
          </button>
        </div>

        <h3 className="display" style={{ margin: '0 0 12px', fontSize: 19, color: '#3B3355', lineHeight: 1.28 }}>
          {q.question}
        </h3>

        <div style={{ marginBottom: 14 }}>
          <AnalogClock
            hour={q.clock.hour}
            minute={q.clock.minute}
            size={196}
            showLabels={Boolean(q.clock.showLabels)}
            showMinuteNumbers={Boolean(q.clock.showMinuteNumbers)}
            highlightMinuteMarks={Boolean(q.clock.highlightMinuteMarks)}
            showQuarters={Boolean(q.clock.showQuarters)}
            highlightHand={q.clock.highlightHand || null}
          />
        </div>

        {/* 4 Multiple-Choice Options */}
        <div className="stack" style={{ gap: 9 }}>
          {q.options.map((opt, optIdx) => {
            const isCorrectOpt = optIdx === q.correctIndex;
            const isPicked = selected === optIdx;
            let cls = 'choice-btn';
            if (isAnswered && isCorrectOpt) cls += ' correct';
            else if (isAnswered && isPicked && !isCorrectOpt) cls += ' wrong';
            return (
              <button
                key={opt}
                type="button"
                className={cls}
                style={{ minHeight: 54, fontSize: 16, flexDirection: 'row', gap: 8 }}
                onClick={() => handleAnswer(optIdx)}
                disabled={isAnswered}
              >
                {isAnswered && isCorrectOpt && <CheckCircle2 size={18} />}
                {isAnswered && isPicked && !isCorrectOpt && <XCircle size={18} />}
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Explanation Banner */}
        {isAnswered && (
          <div
            className={`feedback-banner ${isRight ? 'correct' : 'info'}`}
            style={{ marginTop: 14, flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 3 }}
          >
            <strong>{isRight ? tr('game.correctPraise') : tr('game.wrongRetry')}</strong>
            <span style={{ fontSize: 13 }}>{q.explanation}</span>
          </div>
        )}

        {isAnswered && (
          <button className="btn btn-success btn-block" style={{ marginTop: 14 }} onClick={handleNext}>
            {idx + 1 === QUESTIONS.length ? tr('game.seeResults') : tr('game.nextQuestion')} <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
