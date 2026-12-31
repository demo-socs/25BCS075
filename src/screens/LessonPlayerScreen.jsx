import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lightbulb, Volume2 } from 'lucide-react';
import AnalogClock from '../components/clock/AnalogClock';
import DigitalReadout from '../components/clock/DigitalReadout';
import ProgressBar from '../components/common/ProgressBar';
import ClockMascot from '../components/common/ClockMascot';
import { useApp } from '../context/AppContext';
import { getDayPart, timeToWords, timesMatch } from '../utils/timeHelpers';
import { playCorrect, playWrong, speakText } from '../utils/sound';
import { hapticSuccess, hapticError } from '../utils/haptics';

export default function LessonPlayerScreen({ lesson, onClose }) {
  const { state, completeLesson } = useApp();
  const [stepIdx, setStepIdx] = useState(0);
  const step = lesson.steps[stepIdx];

  const [clockTime, setClockTime] = useState({
    hour: step.startHour ?? step.hour ?? 3,
    minute: step.startMinute ?? step.minute ?? 0,
  });
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [pickedKey, setPickedKey] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const s = lesson.steps[stepIdx];
    setClockTime({
      hour: s.startHour ?? s.hour ?? 3,
      minute: s.startMinute ?? s.minute ?? 0,
    });
    setFeedback(null);
    setPickedKey(null);
    setShowHint(false);
  }, [lesson, stepIdx]);

  const goNext = () => {
    if (stepIdx + 1 >= lesson.steps.length) {
      completeLesson(lesson.id, lesson.title, lesson.starsReward);
      setFinished(true);
    } else {
      setStepIdx((i) => i + 1);
    }
  };

  const handleSetCheck = () => {
    const target = { hour: step.targetHour, minute: step.targetMinute };
    if (timesMatch(clockTime, target)) {
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      setFeedback('correct');
    } else {
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
      setFeedback('wrong');
    }
  };

  const handleTimeChoice = (choice) => {
    if (feedback === 'correct') return;
    const key = `${choice.hour}:${choice.minute}`;
    setPickedKey(key);
    if (timesMatch(choice, { hour: step.hour, minute: step.minute })) {
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      setFeedback('correct');
    } else {
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
      setFeedback('wrong');
      setTimeout(() => setPickedKey(null), 650);
    }
  };

  const handleTextChoice = (choice) => {
    if (feedback === 'correct') return;
    setPickedKey(choice.value);
    if (choice.value === step.correctValue) {
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      setFeedback('correct');
    } else {
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
      setFeedback('wrong');
      setTimeout(() => setPickedKey(null), 650);
    }
  };

  if (finished) {
    return (
      <div className="stack animate-slide" style={{ paddingTop: 18 }}>
        <div className="card" style={{ textAlign: 'center', padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>
            <ClockMascot pose="trophy" size={118} className="animate-float" />
          </div>
          <div className="chip yellow" style={{ marginBottom: 10 }}>+{lesson.starsReward} Stars!</div>
          <h2 className="display" style={{ margin: '0 0 8px', fontSize: 26 }}>Lesson Complete!</h2>
          <p style={{ margin: '0 0 22px', color: '#5A5F7A', fontWeight: 700 }}>
            You rocked <strong>{lesson.title}</strong>! Your clock skills just leveled up.
          </p>
          <button className="btn btn-primary btn-block" onClick={onClose}>
            Back to Adventures
          </button>
        </div>
      </div>
    );
  }

  const dayPart = step.showDaySky ? getDayPart(step.hour || 8, step.period || 'AM') : null;

  return (
    <div className="stack animate-slide">
      <div className="row-between">
        <button className="btn btn-soft btn-sm" onClick={onClose}>
          <ArrowLeft size={16} /> Back
        </button>
        <span className="display" style={{ fontSize: 14, fontWeight: 700, color: '#5A5F7A' }}>
          {lesson.emoji} {lesson.title}
        </span>
        <span className="chip">{stepIdx + 1}/{lesson.steps.length}</span>
      </div>

      <ProgressBar value={stepIdx + 1} max={lesson.steps.length} color={lesson.color} height={10} />

      <div className={`card ${dayPart ? `sky-panel ${dayPart.key}` : ''}`} style={{ textAlign: 'center' }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span className="chip" style={{ background: lesson.softBg, color: lesson.color }}>
            {step.badge}
          </span>
          <button
            className="icon-btn"
            aria-label="Read aloud"
            onClick={() => speakText(`${step.title}. ${step.text}`, state.settings.sound)}
          >
            <Volume2 size={17} />
          </button>
        </div>

        <h2 className="display" style={{ margin: '0 0 6px', fontSize: 22, color: dayPart?.key === 'night' ? '#FFFFFF' : '#2B2D42' }}>
          {step.title}
        </h2>
        <p style={{ margin: '0 0 14px', fontSize: 14, fontWeight: 600, color: dayPart?.key === 'night' ? '#DCE3FF' : '#5A5F7A' }}>
          {step.text}
        </p>

        {dayPart && (
          <div style={{ marginBottom: 10, fontSize: 14, fontWeight: 800 }}>
            {dayPart.emoji} {dayPart.label} ({step.period})
          </div>
        )}

        <AnalogClock
          hour={clockTime.hour}
          minute={clockTime.minute}
          size={240}
          interactive={step.type === 'set' || Boolean(step.interactive)}
          onChange={setClockTime}
          snapStep={step.snapStep || 5}
          showMinuteNumbers={Boolean(step.showMinuteNumbers)}
          showQuarters={Boolean(step.showQuarters)}
          showLabels={Boolean(step.showLabels)}
          darkMode={dayPart?.key === 'night'}
          soundEnabled={state.settings.sound}
          hapticsEnabled={state.settings.haptics}
        />

        {(step.type === 'explore' || step.type === 'set') && (
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <DigitalReadout
              hour={clockTime.hour}
              minute={clockTime.minute}
              period={step.period || 'AM'}
              showPeriod={Boolean(step.period)}
              compact
            />
            <span style={{ fontSize: 13, fontWeight: 700, color: dayPart?.key === 'night' ? '#DCE3FF' : '#5A5F7A' }}>
              “{timeToWords(clockTime.hour, clockTime.minute)}”
            </span>
          </div>
        )}

        {/* Quiz choices (times) */}
        {step.type === 'quiz' && step.choices && (
          <div className="grid-2" style={{ marginTop: 16 }}>
            {step.choices.map((c) => {
              const k = `${c.hour}:${c.minute}`;
              const isCorrect = timesMatch(c, { hour: step.hour, minute: step.minute });
              let cls = 'choice-btn';
              if (feedback === 'correct' && isCorrect) cls += ' correct';
              else if (pickedKey === k && !isCorrect) cls += ' wrong';
              return (
                <button key={k} className={cls} onClick={() => handleTimeChoice(c)} disabled={feedback === 'correct'}>
                  <span>{c.hour}:{String(c.minute).padStart(2, '0')}</span>
                  <span style={{ fontSize: 11, opacity: 0.72 }}>{timeToWords(c.hour, c.minute)}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Quiz choices (text) */}
        {step.type === 'quiz' && step.textChoices && (
          <div className="stack" style={{ marginTop: 16 }}>
            {step.textChoices.map((c) => {
              const isCorrect = c.value === step.correctValue;
              let cls = 'choice-btn';
              if (feedback === 'correct' && isCorrect) cls += ' correct';
              else if (pickedKey === c.value && !isCorrect) cls += ' wrong';
              return (
                <button key={c.value} className={cls} onClick={() => handleTextChoice(c)} disabled={feedback === 'correct'}>
                  <span>{c.label}</span>
                  {c.sub && <span style={{ fontSize: 12, opacity: 0.75 }}>{c.sub}</span>}
                </button>
              );
            })}
          </div>
        )}

        {showHint && step.hint && (
          <div className="feedback-banner info" style={{ marginTop: 12, justifyContent: 'center', fontSize: 13 }}>
            <Lightbulb size={16} /> {step.hint}
          </div>
        )}

        {feedback === 'correct' && (
          <div className="feedback-banner correct" style={{ marginTop: 12, justifyContent: 'center' }}>
            <CheckCircle2 size={18} /> Awesome job! You got it!
          </div>
        )}

        {feedback === 'wrong' && (
          <div className="feedback-banner wrong" style={{ marginTop: 12, justifyContent: 'center' }}>
            Good try! Check the hint and try again.
          </div>
        )}

        {/* Actions */}
        <div style={{ marginTop: 16 }}>
          {step.type === 'explore' ? (
            <button className="btn btn-primary btn-block" onClick={goNext}>
              {stepIdx + 1 === lesson.steps.length ? 'Finish Lesson' : 'Got It! Next'} <ArrowRight size={18} />
            </button>
          ) : feedback === 'correct' ? (
            <button className="btn btn-success btn-block" onClick={goNext}>
              {stepIdx + 1 === lesson.steps.length ? 'Claim Stars!' : 'Next Step'} <ArrowRight size={18} />
            </button>
          ) : step.type === 'set' ? (
            <div className="row">
              {step.hint && (
                <button className="btn btn-soft btn-sm" style={{ minHeight: 50 }} onClick={() => setShowHint((h) => !h)}>
                  <Lightbulb size={18} color="#FFB703" /> Hint
                </button>
              )}
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSetCheck}>
                Check Answer
              </button>
            </div>
          ) : step.hint ? (
            <button className="btn btn-soft btn-sm" onClick={() => setShowHint((h) => !h)}>
              <Lightbulb size={16} color="#FFB703" /> Need a Hint?
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
