import React from 'react';
import { formatDigital } from '../../utils/timeHelpers';

export default function DigitalReadout({
  hour = 3,
  minute = 0,
  period = 'AM',
  showPeriod = false,
  use24 = false,
  compact = false,
}) {
  const parts = formatDigital(hour, minute, { use24, period });
  return (
    <div className={`digital-clock ${compact ? 'compact' : ''}`} aria-label={parts.text}>
      <span className="digit-hour">{parts.hours}</span>
      <span className="digit-colon">:</span>
      <span className="digit-min">{parts.minutes}</span>
      {showPeriod && !use24 && <span className="digit-ampm">{parts.period}</span>}
    </div>
  );
}
