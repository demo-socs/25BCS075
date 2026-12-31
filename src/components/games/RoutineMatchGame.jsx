import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Star } from 'lucide-react';
import AnalogClock from '../clock/AnalogClock';
import ProgressBar from '../common/ProgressBar';
import ClockMascot from '../common/ClockMascot';
import { useApp } from '../../context/AppContext';
import { DAILY_ROUTINES } from '../../data/routines';
import { shuffle } from '../../utils/timeHelpers';
import { playCorrect, playTap, playWrong } from '../../utils/sound';
import { hapticError, hapticSuccess } from '../../utils/haptics';

/**
 * Interactive Daily Routine Matching Game.
 * Supports BOTH drag-and-drop AND tap-to-match for effortless mobile/Android play.
 */
export default function RoutineMatchGame({ onExit }) {
  const { state, recordGameWin, recordAnswer } = useApp();
  const [seed, setSeed] = useState(0);

  const activities = useMemo(() => [...DAILY_ROUTINES], []);
  const timeSlots = useMemo(() => shuffle(DAILY_ROUTINES), [seed]);

  const [selectedActivityId, setSelectedActivityId] = useState(null);
  const [draggedId, setDraggedId] = useState(null);
  const [hoveredSlotId, setHoveredSlotId] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongPair, setWrongPair] = useState(null); // { activityId, slotId }
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState(null); // { type, text }

  const total = DAILY_ROUTINES.length;
  const isComplete = matchedIds.length === total;

  const tryMatch = (activityId, slotId) => {
    if (!activityId || !slotId) return;
    if (matchedIds.includes(activityId) || matchedIds.includes(slotId)) return;

    setAttempts((a) => a + 1);
    const activity = DAILY_ROUTINES.find((r) => r.id === activityId);

    if (activityId === slotId) {
      recordAnswer(true);
      playCorrect(state.settings.sound);
      hapticSuccess(state.settings.haptics);
      const nextMatched = [...matchedIds, activityId];
      setMatchedIds(nextMatched);
      setScore((s) => s + 10);
      setSelectedActivityId(null);
      setDraggedId(null);
      setHoveredSlotId(null);
      setFeedback({
        type: 'correct',
        text: `Yay! ${activity.title} is at ${activity.hour}:00 ${activity.period}! +10 pts`,
      });

      if (nextMatched.length === total) {
        const starReward = attempts <= total + 2 ? 15 : 10;
        recordGameWin('routines', 'Matched all 7 Daily Routines!', starReward);
      }
    } else {
      recordAnswer(false);
      playWrong(state.settings.sound);
      hapticError(state.settings.haptics);
      setWrongPair({ activityId, slotId });
      setFeedback({
        type: 'wrong',
        text: `Oops! Try a different time for ${activity?.title || 'that activity'}.`,
      });
      setTimeout(() => {
        setWrongPair(null);
      }, 650);
    }
  };

  const restart = () => {
    setSeed((s) => s + 1);
    setSelectedActivityId(null);
    setDraggedId(null);
    setHoveredSlotId(null);
    setMatchedIds([]);
    setWrongPair(null);
    setScore(0);
    setAttempts(0);
    setFeedback(null);
  };

  if (isComplete) {
    const reward = attempts <= total + 2 ? 15 : 10;
    return (
      <div className="card card-yellow animate-slide" style={{ textAlign: 'center', padding: 26 }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
          <ClockMascot pose="trophy" size={118} className="animate-float" />
        </div>
        <div className="chip yellow" style={{ marginBottom: 10 }}>
          <Star size={14} fill="#FBBF24" color="#B45309" /> +{reward} Stars Earned!
        </div>
        <h2 className="display" style={{ margin: '0 0 6px', fontSize: 25, color: '#78350F' }}>
          All 7 Routines Matched!
        </h2>
        <p style={{ margin: '0 0 18px', color: '#92400E', fontWeight: 700 }}>
          Score: <strong>{score} pts</strong> in <strong>{attempts}</strong> tries!
        </p>
        <div className="grid-2">
          {onExit && (
            <button className="btn btn-soft" onClick={onExit}>
              Back
            </button>
          )}
          <button className="btn btn-primary" onClick={restart} style={!onExit ? { gridColumn: '1 / -1' } : undefined}>
            <RotateCcw size={18} /> Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack animate-slide">
      {/* Live Score & Progress */}
      <div className="row-between">
        <span className="chip green">Matched {matchedIds.length} / {total}</span>
        <div className="row" style={{ gap: 6 }}>
          <span className="chip yellow">Score: {score}</span>
          <span className="chip blue">Tries: {attempts}</span>
        </div>
      </div>
      <ProgressBar value={matchedIds.length} max={total} height={11} />

      <div className="card" style={{ padding: 14 }}>
        <div style={{ textAlign: 'center', fontSize: 12.5, fontWeight: 800, color: '#635B80', marginBottom: 10 }}>
          Tap or drag each activity to its matching clock!
        </div>

        {feedback && (
          <div
            className={`feedback-banner ${feedback.type}`}
            style={{ marginBottom: 10, justifyContent: 'center', fontSize: 13 }}
          >
            {feedback.type === 'correct' && <CheckCircle2 size={17} />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Two-column Match Board: Activities (left) <-> Times (right) */}
        <div className="grid-2" style={{ gap: 10, alignItems: 'start' }}>
          {/* Left: Illustrated Activities */}
          <div className="stack" style={{ gap: 8 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#7C3AED', textAlign: 'center' }}>
              ACTIVITIES
            </div>
            {activities.map((act) => {
              const isMatched = matchedIds.includes(act.id);
              const isSelected = selectedActivityId === act.id || draggedId === act.id;
              const isWrong = wrongPair?.activityId === act.id;
              return (
                <button
                  key={act.id}
                  type="button"
                  draggable={!isMatched}
                  onDragStart={(e) => {
                    if (isMatched) return;
                    setDraggedId(act.id);
                    setSelectedActivityId(act.id);
                    try {
                      e.dataTransfer.setData('text/plain', act.id);
                    } catch {
                      // fallback relies on state
                    }
                  }}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setHoveredSlotId(null);
                  }}
                  onClick={() => {
                    if (isMatched) return;
                    playTap(state.settings.sound);
                    setSelectedActivityId((prev) => (prev === act.id ? null : act.id));
                  }}
                  disabled={isMatched}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '9px 10px',
                    borderRadius: 18,
                    textAlign: 'left',
                    minHeight: 62,
                    background: isMatched ? '#DCFCE7' : isWrong ? '#FCE7F3' : act.bg,
                    border: `2.5px solid ${
                      isMatched
                        ? '#22C55E'
                        : isWrong
                          ? '#EC4899'
                          : isSelected
                            ? '#7C3AED'
                            : act.border
                    }`,
                    boxShadow: isMatched
                      ? 'none'
                      : isSelected
                        ? '0 4px 0 #C4B5FD'
                        : '0 3px 0 rgba(59,51,85,0.08)',
                    opacity: isMatched ? 0.85 : 1,
                    transform: isSelected ? 'scale(1.03)' : 'none',
                    cursor: isMatched ? 'default' : 'grab',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span style={{ fontSize: 26, flexShrink: 0 }}>{act.emoji}</span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="display" style={{ fontSize: 13.5, fontWeight: 700, color: '#3B3355', lineHeight: 1.1 }}>
                      {act.title}
                    </div>
                    {isMatched && (
                      <div style={{ fontSize: 10.5, fontWeight: 800, color: '#15803D' }}>
                        ✓ {act.hour}:00 {act.period}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Time & Clock Drop Slots */}
          <div className="stack" style={{ gap: 8 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#0284C7', textAlign: 'center' }}>
              TIMES
            </div>
            {timeSlots.map((slot) => {
              const isMatched = matchedIds.includes(slot.id);
              const isHovered = hoveredSlotId === slot.id;
              const isWrong = wrongPair?.slotId === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onDragOver={(e) => {
                    if (isMatched) return;
                    e.preventDefault();
                    setHoveredSlotId(slot.id);
                  }}
                  onDragLeave={() => {
                    if (hoveredSlotId === slot.id) setHoveredSlotId(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (isMatched) return;
                    let dropped = draggedId;
                    try {
                      dropped = e.dataTransfer.getData('text/plain') || draggedId;
                    } catch {
                      // fallback to state
                    }
                    tryMatch(dropped, slot.id);
                  }}
                  onClick={() => {
                    if (isMatched || !selectedActivityId) return;
                    tryMatch(selectedActivityId, slot.id);
                  }}
                  disabled={isMatched}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 9px',
                    borderRadius: 18,
                    minHeight: 62,
                    background: isMatched
                      ? '#DCFCE7'
                      : isWrong
                        ? '#FCE7F3'
                        : isHovered
                          ? '#E0F2FE'
                          : '#FFFFFF',
                    border: `2.5px ${isMatched ? 'solid #22C55E' : isWrong ? 'solid #EC4899' : isHovered ? 'dashed #0EA5E9' : 'dashed #C4B5FD'}`,
                    boxShadow: isMatched ? 'none' : '0 3px 0 #EDE6F9',
                    opacity: isMatched ? 0.85 : 1,
                    transform: isHovered ? 'scale(1.03)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <AnalogClock hour={slot.hour} minute={slot.minute} size={44} />
                  <div style={{ textAlign: 'left', flex: 1, minWidth: 0 }}>
                    <div className="display" style={{ fontSize: 14, fontWeight: 700, color: '#3B3355' }}>
                      {slot.hour}:00 {slot.period}
                    </div>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: isMatched ? '#15803D' : '#9288B0' }}>
                      {isMatched ? `${slot.emoji} ${slot.title}` : selectedActivityId ? 'Tap to match!' : 'Drop here'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
