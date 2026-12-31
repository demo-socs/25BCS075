import React from 'react';
import ClockMascot from './ClockMascot';

/**
 * Reusable pastel banner header card with our cartoon clock mascot
 * to maintain a joyful, consistent look across every screen.
 */
export default function ScreenBanner({
  tone = 'blue', // 'blue' | 'purple' | 'pink' | 'green' | 'yellow'
  pose = 'happy',
  eyebrow,
  title,
  subtitle,
  children,
}) {
  return (
    <div className={`screen-banner tone-${tone}`}>
      <div className="screen-banner-copy">
        {eyebrow && <span className="banner-eyebrow">{eyebrow}</span>}
        <h1 className="screen-banner-title">{title}</h1>
        {subtitle && <p className="screen-banner-sub">{subtitle}</p>}
        {children && <div style={{ marginTop: 10 }}>{children}</div>}
      </div>
      <div className="animate-float screen-banner-mascot">
        <ClockMascot pose={pose} size={92} />
      </div>
    </div>
  );
}
