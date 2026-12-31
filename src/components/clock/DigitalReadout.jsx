import React from 'react';
import { formatDigital } from '../../utils/timeHelpers';
import { speakTime } from '../../utils/sound';

export default function DigitalReadout({
  hour = 3,
  minute = 0,
  period = 'AM',
  showPeriod = false,
  use24 = false,
  compact = false,
  speakOnTap = true,
}) {
  const parts = formatDigital(hour, minute, { use24, period });

  const handleTap = () => {
    if (!speakOnTap) return;
    speakTime(hour, minute, showPeriod ? period : null, true);
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      className={`digital-clock ${compact ? 'compact' : ''}`}
      aria-label={`${parts.text}. Tap to hear aloud.`}
      title="Tap to hear time aloud"
      style={{ cursor: speakOnTap ? 'pointer' : 'default' }}
    >
      <span className="digit-hour">{parts.hours}</span>
      <span className="digit-colon">:</span>
      <span className="digit-min">{parts.minutes}</span>
      {showPeriod && !use24 && <span className="digit-ampm">{parts.period}</span>}
    </button>
  );
}
