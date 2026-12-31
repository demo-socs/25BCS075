import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Lightbulb, Volume2 } from 'lucide-react';
import AnalogClock from '../components/clock/AnalogClock';
import DigitalReadout from '../components/clock/DigitalReadout';
import ProgressBar from '../components/common/ProgressBar';
import ClockMascot from '../components/common/ClockMascot';
import { useApp } from '../context/AppContext';
import { LESSONS } from '../data/lessons';
import { getDayPart, timeToWords, timesMatch } from '../utils/timeHelpers';
import { playCorrect, playTap, playWrong, speakText } from '../utils/sound';
import { hapticSuccess, hapticError } from '../utils/haptics';

export default function LessonPlayerScreen({ lesson, onClose, onSelectLesson }) {
  const { state, tr, completeLesson } = useApp();
  const [stepIdx, setStepIdx] = useState(0);
  const step = lesson.steps[stepIdx];

  const lessonIdx = LESSONS.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessonIdx > 0 ? LESSONS[lessonIdx - 1] : null;
  const nextLesson = lessonIdx >= 0 && lessonIdx < LESSONS.length - 1 ? LESSONS[lessonIdx + 1] : null;
  const isAlreadyCompleted = state.completedLessons.includes(lesson.id);

  const [clockTime, setClockTime] = useState({
    hour: step.startHour ?? step.hour ?? 3,
    minute: step.startMinute ?? step.minute ?? 0,
  });
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [pickedKey, setPickedKey] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  // Reset step & finish state when switching lessons
  useEffect(() => {
    setStepIdx(0);
    setFinished(false);
  }, [lesson.id]);

  // Reset clock & feedback when changing step or lesson
  useEffect(() => {
    const s = lesson.steps[stepIdx] || lesson.steps[0];
    setClockTime({
      hour: s.startHour ?? s.hour ?? 3,
      minute: s.startMinute ?? s.minute ?? 0,
    });
    setFeedback(null);
    setPickedKey(null);
    setShowHint(false);
  }, [lesson, stepIdx]);

  const goNextStep = () => {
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
      <div className="stack animate-slide" style={{ paddingTop: 12 }}>
        <div className="card" style={{ textAlign: 'center', padding: 26 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>
            <ClockMascot pose="trophy" size={118} className="animate-float" />
          </div>
          <div className="chip yellow" style={{ marginBottom: 10 }}>+{lesson.starsReward} Stars!</div>
          <h2 className="display" style={{ margin: '0 0 8px', fontSize: 26 }}>{tr('learn.lessonComplete')}</h2>
          <p style={{ margin: '0 0 20px', color: '#635B80', fontWeight: 700 }}>
            You rocked <strong>{lesson.title}</strong>! ({state.completedLessons.length}/{LESSONS.length} lessons completed)
          </p>
          <div className="stack" style={{ gap: 10 }}>
            {nextLesson && onSelectLesson && (
              <button
                className="btn btn-success btn-block"
                onClick={() => onSelectLesson(nextLesson.id)}
              >
                {tr('learn.nextLesson')}: {nextLesson.title} <ArrowRight size={18} />
              </button>
            )}
            <div className="grid-2">
              {prevLesson && onSelectLesson ? (
                <button className="btn btn-soft btn-sm" onClick={() => onSelectLesson(prevLesson.id)}>
                  <ChevronLeft size={16} /> {tr('learn.prevLesson')}
                </button>
              ) : (
                <button className="btn btn-soft btn-sm" onClick={() => { setStepIdx(0); setFinished(false); }}>
                  {tr('learn.replayLesson')}
                </button>
              )}
              <button className="btn btn-primary btn-sm" onClick={onClose}>
                {tr('learn.allLessons')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const dayPart = step.showDaySky ? getDayPart(step.hour || 8, step.period || 'AM') : null;

  return (
    <div className="stack animate-slide">
      <div className="row-between">
        <button className="btn btn-soft btn-sm" onClick={onClose}>
          <ArrowLeft size={16} /> {tr('learn.lessons')}
        </button>
        <div className="row" style={{ gap: 6 }}>
          {isAlreadyCompleted && (
            <span className="chip green" style={{ padding: '4px 9px', fontSize: 11 }}>
              <CheckCircle2 size={13} /> Done
            </span>
          )}
          <span className="chip purple">{stepIdx + 1}/{lesson.steps.length}</span>
        </div>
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

        <h2 className="display" style={{ margin: '0 0 6px', fontSize: 22, color: dayPart?.key === 'night' ? '#FFFFFF' : '#3B3355' }}>
          {step.title}
        </h2>
        <p style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 700, color: dayPart?.key === 'night' ? '#E9D5FF' : '#635B80' }}>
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
          highlightMinuteMarks={Boolean(step.highlightMinuteMarks)}
          showQuarters={Boolean(step.showQuarters)}
          showLabels={Boolean(step.showLabels)}
          highlightHand={step.highlightHand || null}
          darkMode={dayPart?.key === 'night'}
          soundEnabled={state.settings.sound}
          hapticsEnabled={state.settings.haptics}
        />

        {/* Colorful clock illustration cards grid */}
        {step.visualGrid && step.visualGrid.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#9288B0', marginBottom: 8 }}>
              TAP A CLOCK ILLUSTRATION TO EXPLORE:
            </div>
            <div className="grid-2" style={{ gap: 10 }}>
              {step.visualGrid.map((card) => {
                const active = timesMatch(clockTime, card);
                return (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => {
                      playTap(state.settings.sound);
                      setClockTime({ hour: card.hour, minute: card.minute });
                    }}
                    style={{
                      padding: '10px 8px',
                      borderRadius: 20,
                      background: card.bg,
                      border: `3px solid ${active ? '#7C3AED' : card.border}`,
                      boxShadow: active ? '0 4px 0 #C4B5FD' : '0 3px 0 rgba(59,51,85,0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      transform: active ? 'scale(1.03)' : 'none',
                      transition: 'all 0.16s cubic-bezier(0.34,1.56,0.64,1)',
                    }}
                  >
                    <AnalogClock hour={card.hour} minute={card.minute} size={86} />
                    <span className="display" style={{ fontSize: 16, fontWeight: 700, color: '#3B3355' }}>
                      {card.label}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#635B80' }}>
                      {card.word}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Visual quick-tap examples */}
        {step.examples && step.examples.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#9288B0', marginBottom: 6 }}>
              TAP AN EXAMPLE:
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 7 }}>
              {step.examples.map((ex) => {
                const active = timesMatch(clockTime, ex);
                return (
                  <button
                    key={ex.label}
                    type="button"
                    className={`toggle-chip ${active ? 'on' : ''}`}
                    style={{ fontSize: 12.5, padding: '6px 12px' }}
                    onClick={() => {
                      playTap(state.settings.sound);
                      setClockTime({ hour: ex.hour, minute: ex.minute });
                    }}
                  >
                    {ex.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {(step.type === 'explore' || step.type === 'set') && (
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <DigitalReadout
              hour={clockTime.hour}
              minute={clockTime.minute}
              period={step.period || 'AM'}
              showPeriod={Boolean(step.period)}
              compact
            />
            <span style={{ fontSize: 13.5, fontWeight: 700, color: dayPart?.key === 'night' ? '#E9D5FF' : '#635B80' }}>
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
            <CheckCircle2 size={18} /> {tr('learn.awesomeJob')}
          </div>
        )}

        {feedback === 'wrong' && (
          <div className="feedback-banner wrong" style={{ marginTop: 12, justifyContent: 'center' }}>
            {tr('learn.goodTry')}
          </div>
        )}

        {/* Step Actions */}
        <div style={{ marginTop: 16 }}>
          {step.type === 'explore' ? (
            <button className="btn btn-primary btn-block" onClick={goNextStep}>
              {stepIdx + 1 === lesson.steps.length ? tr('learn.finishLesson') : tr('learn.gotItNext')} <ArrowRight size={18} />
            </button>
          ) : feedback === 'correct' ? (
            <button className="btn btn-success btn-block" onClick={goNextStep}>
              {stepIdx + 1 === lesson.steps.length ? tr('learn.claimStars') : tr('learn.nextStep')} <ArrowRight size={18} />
            </button>
          ) : step.type === 'set' ? (
            <div className="row">
              {step.hint && (
                <button className="btn btn-soft btn-sm" style={{ minHeight: 50 }} onClick={() => setShowHint((h) => !h)}>
                  <Lightbulb size={18} color="#F59E0B" /> {tr('learn.hint')}
                </button>
              )}
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSetCheck}>
                {tr('learn.checkAnswer')}
              </button>
            </div>
          ) : step.hint ? (
            <button className="btn btn-soft btn-sm" onClick={() => setShowHint((h) => !h)}>
              <Lightbulb size={16} color="#F59E0B" /> {tr('learn.needHint')}
            </button>
          ) : null}
        </div>
      </div>

      {/* Previous & Next Lesson Navigation Bar */}
      {onSelectLesson && (
        <div className="grid-2" style={{ gap: 10 }}>
          <button
            className="btn btn-soft btn-sm"
            disabled={!prevLesson}
            onClick={() => {
              playTap(state.settings.sound);
              onSelectLesson(prevLesson.id);
            }}
          >
            <ChevronLeft size={16} /> {tr('learn.prevLesson')}
          </button>
          <button
            className="btn btn-soft btn-sm"
            disabled={!nextLesson}
            onClick={() => {
              playTap(state.settings.sound);
              onSelectLesson(nextLesson.id);
            }}
          >
            {tr('learn.nextLesson')} <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
