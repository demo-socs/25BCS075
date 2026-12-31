import React from 'react';

export default function ProgressBar({ value = 0, max = 100, color = null, height = 12 }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  return (
    <div className="progress-track" style={{ height }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div
        className="progress-fill"
        style={{
          width: `${pct}%`,
          ...(color ? { background: color } : {}),
        }}
      />
    </div>
  );
}
