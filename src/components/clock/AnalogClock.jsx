import React, { useEffect, useRef, useState } from 'react';
import { getHandAngles, normalizeHour12, normalizeMinute, pointerToClockAngle } from '../../utils/timeHelpers';
import { playTick } from '../../utils/sound';
import { hapticLight } from '../../utils/haptics';

/**
 * Interactive, touch-friendly SVG Analog Clock designed specifically for kids.
 * Supports:
 *  - Smooth pointer dragging of BOTH hour (red) and minute (teal) hands
 *  - Automatic hour carry-over when spinning the minute hand past 12
 *  - Optional minute numbers (05, 10, 15...), quarter pie shading, and hand labels
 *  - Compact read-only mode for quiz/matching cards
 */
export default function AnalogClock({
  hour = 3,
  minute = 0,
  size = 260,
  interactive = false,
  onChange = null,
  onPeriodFlip = null,
  snapStep = 5,
  showMinuteNumbers = false,
  highlightMinuteMarks = false,
  showQuarters = false,
  showLabels = false,
  showSmile = false,
  darkMode = false,
  soundEnabled = true,
  hapticsEnabled = true,
  highlightHand = null, // 'hour' | 'minute' | null
}) {
  const svgRef = useRef(null);
  const draggingRef = useRef(null);
  const lastMinuteRef = useRef(minute);
  const lastHourRef = useRef(hour);
  const [activeHand, setActiveHand] = useState(null);

  // Keep refs in sync with external prop updates (Random, Reset, Time Jump)
  useEffect(() => {
    if (!draggingRef.current) {
      lastMinuteRef.current = minute;
      lastHourRef.current = hour;
    }
  }, [hour, minute]);

  const center = 150;
  const faceRadius = 118;
  const { hourAngle, minuteAngle } = getHandAngles(hour, minute);

  const updateFromPointer = (clientX, clientY, handType) => {
    if (!svgRef.current || !onChange) return;
    const deg = pointerToClockAngle(clientX, clientY, svgRef.current);

    if (handType === 'minute') {
      const rawMinute = (deg / 360) * 60;
      const snapped = snapStep > 1
        ? normalizeMinute(Math.round(rawMinute / snapStep) * snapStep)
        : normalizeMinute(Math.round(rawMinute));

      // Detect crossing 12 o'clock to naturally increment/decrement the hour & AM/PM
      const prevH = lastHourRef.current;
      const prevM = lastMinuteRef.current;
      let nextHour = prevH;
      if (prevM >= 45 && snapped <= 15) {
        nextHour = normalizeHour12(nextHour + 1);
        if (onPeriodFlip && prevH === 11 && nextHour === 12) onPeriodFlip();
      } else if (prevM <= 15 && snapped >= 45) {
        nextHour = normalizeHour12(nextHour - 1);
        if (onPeriodFlip && prevH === 12 && nextHour === 11) onPeriodFlip();
      }

      if (snapped !== prevM || nextHour !== prevH) {
        lastMinuteRef.current = snapped;
        lastHourRef.current = nextHour;
        playTick(soundEnabled);
        hapticLight(hapticsEnabled);
        onChange({ hour: nextHour, minute: snapped });
      }
    } else if (handType === 'hour') {
      const prevH = lastHourRef.current;
      const rawHour = Math.round(deg / 30);
      const nextHour = normalizeHour12(rawHour === 0 ? 12 : rawHour);
      if (nextHour !== prevH) {
        if (
          onPeriodFlip &&
          ((prevH === 11 && nextHour === 12) || (prevH === 12 && nextHour === 11))
        ) {
          onPeriodFlip();
        }
        lastHourRef.current = nextHour;
        playTick(soundEnabled);
        hapticLight(hapticsEnabled);
        onChange({ hour: nextHour, minute: lastMinuteRef.current });
      }
    }
  };

  const handlePointerDown = (handType) => (e) => {
    if (!interactive || !onChange) return;
    e.stopPropagation();
    e.preventDefault();
    draggingRef.current = handType;
    lastMinuteRef.current = minute;
    lastHourRef.current = hour;
    setActiveHand(handType);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Fallback for older browsers
    }
    updateFromPointer(e.clientX, e.clientY, handType);
  };

  const handleFacePointerDown = (e) => {
    if (!interactive || !onChange || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    const scale = rect.width / 300;
    // Inner ring drags hour hand, outer ring drags minute hand
    const chosen = dist < 56 * scale ? 'hour' : 'minute';
    handlePointerDown(chosen)(e);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    e.preventDefault();
    updateFromPointer(e.clientX, e.clientY, draggingRef.current);
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
    setActiveHand(null);
  };

  const rimColor = darkMode ? '#A78BFA' : '#FDE047';
  const rimBottom = darkMode ? '#6D28D9' : '#F59E0B';
  const faceFill = darkMode ? '#2E2556' : '#FFFDF9';
  const numColor = darkMode ? '#F5F3FF' : '#3B3355';
  const tickColor = darkMode ? '#8B7CC8' : '#DDD6FE';

  const numbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const minuteTicks = Array.from({ length: 60 }, (_, i) => i);

  // Hand endpoints in unrotated coordinate space, rotated around (150, 150)
  const hourTipY = center - 64;
  const minTipY = center - 94;

  // Compute label coordinates so badges stay upright
  const labelPos = (angleDeg, radius) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: center + Math.cos(rad) * radius,
      y: center + Math.sin(rad) * radius,
    };
  };

  const hourLabel = labelPos(hourAngle, 42);
  const minLabel = labelPos(minuteAngle, 76);

  return (
    <div className="clock-wrapper" style={{ maxWidth: size }}>
      <svg
        ref={svgRef}
        viewBox="0 0 300 300"
        width={size}
        height={size}
        className="clock-svg"
        style={{ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}
        role="img"
        aria-label={`Analog clock showing ${normalizeHour12(hour)}:${String(normalizeMinute(minute)).padStart(2, '0')}`}
        onPointerDown={handleFacePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <defs>
          <linearGradient id={`rimGrad-${size}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={rimColor} />
            <stop offset="100%" stopColor={rimBottom} />
          </linearGradient>
        </defs>

        {/* Outer tactile ring */}
        <circle cx={center} cy={center} r="134" fill={`url(#rimGrad-${size})`} />
        <circle cx={center} cy={center} r={faceRadius} fill={faceFill} stroke={darkMode ? '#404D8C' : '#FFF1DC'} strokeWidth="4" />

        {/* Quarter pie slices teaching visual */}
        {showQuarters && (
          <g opacity={darkMode ? 0.25 : 0.42}>
            <path d={`M ${center} ${center} L ${center} ${center - faceRadius} A ${faceRadius} ${faceRadius} 0 0 1 ${center + faceRadius} ${center} Z`} fill="#A8F0E5" />
            <path d={`M ${center} ${center} L ${center + faceRadius} ${center} A ${faceRadius} ${faceRadius} 0 0 1 ${center} ${center + faceRadius} Z`} fill="#FFE49E" />
            <path d={`M ${center} ${center} L ${center} ${center + faceRadius} A ${faceRadius} ${faceRadius} 0 0 1 ${center - faceRadius} ${center} Z`} fill="#FFD4E3" />
            <path d={`M ${center} ${center} L ${center - faceRadius} ${center} A ${faceRadius} ${faceRadius} 0 0 1 ${center} ${center - faceRadius} Z`} fill="#D5DFFF" />
          </g>
        )}

        {/* Friendly subtle smile in Clock Lab / Hero */}
        {showSmile && (
          <g opacity="0.65">
            <circle cx="116" cy="176" r="9" fill="#FFD6E0" />
            <circle cx="184" cy="176" r="9" fill="#FFD6E0" />
            <path d="M 128 184 Q 150 202 172 184" fill="none" stroke="#FFB703" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {/* Minute ticks */}
        {minuteTicks.map((m) => {
          const isHour = m % 5 === 0;
          const isActiveTick = highlightMinuteMarks && m === normalizeMinute(minute);
          const angle = m * 6;
          return (
            <line
              key={m}
              x1={center}
              y1={center - (isActiveTick ? 114 : isHour ? 111 : 109)}
              x2={center}
              y2={center - (isActiveTick ? 97 : isHour ? 102 : highlightMinuteMarks ? 103 : 105)}
              stroke={
                isActiveTick
                  ? '#10B981'
                  : isHour
                    ? (darkMode ? '#9BA7E0' : '#4A6CF7')
                    : highlightMinuteMarks
                      ? '#34D399'
                      : tickColor
              }
              strokeWidth={isActiveTick ? 5 : isHour ? 3.5 : highlightMinuteMarks ? 2.4 : 1.8}
              strokeLinecap="round"
              transform={`rotate(${angle} ${center} ${center})`}
            />
          );
        })}

        {/* Hour numbers (1-12) */}
        {numbers.map((n, idx) => {
          const rad = ((idx * 30 - 90) * Math.PI) / 180;
          const r = 84;
          const x = center + Math.cos(rad) * r;
          const y = center + Math.sin(rad) * r;
          const isCardinal = n % 3 === 0;
          return (
            <text
              key={n}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fill={isCardinal ? (darkMode ? '#FFD166' : '#4A6CF7') : numColor}
              fontFamily="Fredoka, ui-rounded, sans-serif"
              fontSize={isCardinal ? '22' : '19'}
              fontWeight="700"
            >
              {n}
            </text>
          );
        })}

        {/* Outer minute helper badges (00, 05, 10...55) */}
        {showMinuteNumbers && numbers.map((_, idx) => {
          const mVal = idx * 5;
          const isCurrent = normalizeMinute(minute) === mVal;
          const rad = ((idx * 30 - 90) * Math.PI) / 180;
          const r = 142;
          const x = center + Math.cos(rad) * r;
          const y = center + Math.sin(rad) * r;
          return (
            <g key={`min-${mVal}`}>
              <circle
                cx={x}
                cy={y}
                r={isCurrent ? '12.5' : '10.5'}
                fill={isCurrent ? '#10B981' : darkMode ? '#00A896' : '#E0F7F4'}
                stroke={isCurrent ? '#FFFFFF' : '#00A896'}
                strokeWidth={isCurrent ? '2.5' : '1.5'}
              />
              <text
                x={x}
                y={y + 0.5}
                textAnchor="middle"
                dominantBaseline="central"
                fill={isCurrent || darkMode ? '#FFFFFF' : '#007A6D'}
                fontFamily="Fredoka, ui-rounded, sans-serif"
                fontSize={isCurrent ? '10.5' : '9.5'}
                fontWeight="700"
              >
                {mVal === 0 ? '00' : String(mVal).padStart(2, '0')}
              </text>
            </g>
          );
        })}

        {/* HOUR hand (short & coral red) */}
        <g
          transform={`rotate(${hourAngle} ${center} ${center})`}
          className={interactive ? 'clock-hand-handle' : ''}
          onPointerDown={handlePointerDown('hour')}
        >
          {/* Fat invisible hit target for easy little-finger dragging */}
          {interactive && (
            <line x1={center} y1={center} x2={center} y2={hourTipY - 12} stroke="transparent" strokeWidth="32" strokeLinecap="round" />
          )}
          <line
            x1={center}
            y1={center + 14}
            x2={center}
            y2={hourTipY}
            stroke={highlightHand === 'minute' ? '#FBCFE8' : '#EC4899'}
            strokeWidth={activeHand === 'hour' ? '14' : '12'}
            strokeLinecap="round"
          />
          <polygon
            points={`${center},${hourTipY - 10} ${center - 9},${hourTipY + 6} ${center + 9},${hourTipY + 6}`}
            fill={highlightHand === 'minute' ? '#FBCFE8' : '#EC4899'}
          />
          {interactive && (
            <circle
              cx={center}
              cy={hourTipY - 2}
              r={activeHand === 'hour' ? 11 : 8}
              fill="#EC4899"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              opacity={activeHand === 'hour' ? 0.95 : 0.45}
            />
          )}
        </g>

        {/* MINUTE hand (long & ocean teal) */}
        <g
          transform={`rotate(${minuteAngle} ${center} ${center})`}
          className={interactive ? 'clock-hand-handle' : ''}
          onPointerDown={handlePointerDown('minute')}
        >
          {interactive && (
            <line x1={center} y1={center} x2={center} y2={minTipY - 16} stroke="transparent" strokeWidth="30" strokeLinecap="round" />
          )}
          <line
            x1={center}
            y1={center + 16}
            x2={center}
            y2={minTipY}
            stroke={highlightHand === 'hour' ? '#A7F3D0' : '#10B981'}
            strokeWidth={activeHand === 'minute' ? '10.5' : '8.5'}
            strokeLinecap="round"
          />
          <polygon
            points={`${center},${minTipY - 10} ${center - 7.5},${minTipY + 5} ${center + 7.5},${minTipY + 5}`}
            fill={highlightHand === 'hour' ? '#A7F3D0' : '#10B981'}
          />
          {interactive && (
            <circle
              cx={center}
              cy={minTipY - 2}
              r={activeHand === 'minute' ? 11 : 8}
              fill="#10B981"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              opacity={activeHand === 'minute' ? 0.95 : 0.5}
            />
          )}
        </g>

        {/* Center cap */}
        <circle cx={center} cy={center} r="11" fill="#FFB703" stroke="#FFFFFF" strokeWidth="4" />

        {/* Optional floating teaching labels */}
        {showLabels && (
          <g pointerEvents="none">
            <rect x={hourLabel.x - 21} y={hourLabel.y - 10} width="42" height="20" rx="10" fill="#EC4899" stroke="#FFFFFF" strokeWidth="2" />
            <text x={hourLabel.x} y={hourLabel.y + 0.5} textAnchor="middle" dominantBaseline="central" fill="#FFFFFF" fontFamily="Fredoka, sans-serif" fontSize="9.5" fontWeight="700">
              HOUR
            </text>
            <rect x={minLabel.x - 20} y={minLabel.y - 10} width="40" height="20" rx="10" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
            <text x={minLabel.x} y={minLabel.y + 0.5} textAnchor="middle" dominantBaseline="central" fill="#FFFFFF" fontFamily="Fredoka, sans-serif" fontSize="9.5" fontWeight="700">
              MIN
            </text>
          </g>
        )}
      </svg>

      {interactive && (
        <div style={{ marginTop: 8, fontSize: 12.5, fontWeight: 700, color: darkMode ? '#E9D5FF' : '#635B80' }}>
          👆 Drag the <span style={{ color: '#DB2777' }}>pink</span> or <span style={{ color: '#059669' }}>green</span> hand!
        </div>
      )}
    </div>
  );
}
