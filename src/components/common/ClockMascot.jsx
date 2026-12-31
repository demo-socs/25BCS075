import React from 'react';

/**
 * Cute cartoon clock mascot ("Ticky") with expressive poses for every screen!
 * Poses: 'happy' | 'learn' | 'play' | 'lab' | 'trophy' | 'sleepy'
 */
const BODY_THEMES = {
  happy: { rim: '#7DD3FC', rimDark: '#38BDF8', bell: '#FDE047', bellDark: '#F59E0B', foot: '#F472B6', hand: '#A78BFA' },
  learn: { rim: '#C4B5FD', rimDark: '#8B5CF6', bell: '#FBCFE8', bellDark: '#EC4899', foot: '#38BDF8', hand: '#34D399' },
  play: { rim: '#F9A8D4', rimDark: '#EC4899', bell: '#FDE68A', bellDark: '#F59E0B', foot: '#A78BFA', hand: '#38BDF8' },
  lab: { rim: '#86EFAC', rimDark: '#22C55E', bell: '#BAE6FD', bellDark: '#0EA5E9', foot: '#FBBF24', hand: '#C084FC' },
  trophy: { rim: '#FDE68A', rimDark: '#F59E0B', bell: '#F9A8D4', bellDark: '#EC4899', foot: '#38BDF8', hand: '#4ADE80' },
  sleepy: { rim: '#A5B4FC', rimDark: '#6366F1', bell: '#DDD6FE', bellDark: '#8B5CF6', foot: '#F9A8D4', hand: '#FDE047' },
};

export default function ClockMascot({ pose = 'happy', size = 96, className = '' }) {
  const t = BODY_THEMES[pose] || BODY_THEMES.happy;
  const uid = `mascot-${pose}-${size}`;

  return (
    <svg
      viewBox="0 0 180 180"
      width={size}
      height={size}
      className={`clock-mascot ${className}`}
      aria-hidden="true"
      style={{ overflow: 'visible', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={`${uid}-rim`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={t.rim} />
          <stop offset="100%" stopColor={t.rimDark} />
        </linearGradient>
        <linearGradient id={`${uid}-bell`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={t.bell} />
          <stop offset="100%" stopColor={t.bellDark} />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="90" cy="162" rx="46" ry="8" fill="rgba(76, 61, 112, 0.14)" />

      {/* Cute little sneakers */}
      <g>
        <ellipse cx="64" cy="154" rx="16" ry="9" fill={t.foot} stroke="#FFFFFF" strokeWidth="3" />
        <ellipse cx="116" cy="154" rx="16" ry="9" fill={t.foot} stroke="#FFFFFF" strokeWidth="3" />
        <rect x="64" y="138" width="10" height="14" rx="5" fill={t.rimDark} />
        <rect x="106" y="138" width="10" height="14" rx="5" fill={t.rimDark} />
      </g>

      {/* Little cartoon arms */}
      {pose === 'play' || pose === 'trophy' ? (
        <g>
          <path d="M 38 96 Q 16 74 26 52" fill="none" stroke={t.rimDark} strokeWidth="9" strokeLinecap="round" />
          <circle cx="26" cy="50" r="8" fill="#FFFFFF" stroke={t.rimDark} strokeWidth="3" />
          <path d="M 142 96 Q 164 74 154 52" fill="none" stroke={t.rimDark} strokeWidth="9" strokeLinecap="round" />
          <circle cx="154" cy="50" r="8" fill="#FFFFFF" stroke={t.rimDark} strokeWidth="3" />
        </g>
      ) : (
        <g>
          <path d="M 38 100 Q 18 96 18 76" fill="none" stroke={t.rimDark} strokeWidth="9" strokeLinecap="round" className="mascot-wave" />
          <circle cx="18" cy="74" r="8" fill="#FFFFFF" stroke={t.rimDark} strokeWidth="3" className="mascot-wave" />
          <path d="M 142 102 Q 160 112 156 128" fill="none" stroke={t.rimDark} strokeWidth="9" strokeLinecap="round" />
          <circle cx="156" cy="128" r="8" fill="#FFFFFF" stroke={t.rimDark} strokeWidth="3" />
        </g>
      )}

      {/* Top handle loop */}
      <path d="M 72 34 C 72 18 108 18 108 34" fill="none" stroke={t.bellDark} strokeWidth="7" strokeLinecap="round" />

      {/* Twin cartoon alarm bells */}
      <g transform="rotate(-26 48 42)">
        <path d="M 28 46 A 20 18 0 0 1 68 46 Z" fill={`url(#${uid}-bell)`} stroke="#FFFFFF" strokeWidth="3" />
        <rect x="44" y="45" width="8" height="12" rx="4" fill={t.bellDark} />
      </g>
      <g transform="rotate(26 132 42)">
        <path d="M 112 46 A 20 18 0 0 1 152 46 Z" fill={`url(#${uid}-bell)`} stroke="#FFFFFF" strokeWidth="3" />
        <rect x="128" y="45" width="8" height="12" rx="4" fill={t.bellDark} />
      </g>

      {/* Main chunky round clock body */}
      <circle cx="90" cy="94" r="56" fill={`url(#${uid}-rim)`} stroke="#FFFFFF" strokeWidth="4" />
      <circle cx="90" cy="94" r="45" fill="#FFFDF9" />

      {/* Glossy highlight arc */}
      <path d="M 55 72 A 40 40 0 0 1 88 53" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.9" />

      {/* Clock tick dots */}
      <circle cx="90" cy="56" r="3.5" fill={t.rimDark} />
      <circle cx="128" cy="94" r="3.5" fill={t.rimDark} />
      <circle cx="90" cy="132" r="3.5" fill={t.rimDark} />
      <circle cx="52" cy="94" r="3.5" fill={t.rimDark} />

      {/* Subtle cute hands in top-corner style (hair/crown vibe!) */}
      <line x1="90" y1="68" x2="76" y2="60" stroke="#F472B6" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
      <line x1="90" y1="68" x2="108" y2="58" stroke="#34D399" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
      <circle cx="90" cy="68" r="4.5" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="1.8" />

      {/* Rosy pastel cheeks */}
      <ellipse cx="64" cy="108" rx="9" ry="5.5" fill="#FBCFE8" opacity="0.9" />
      <ellipse cx="116" cy="108" rx="9" ry="5.5" fill="#FBCFE8" opacity="0.9" />

      {/* Expressive eyes */}
      {pose === 'sleepy' ? (
        <g stroke="#3B3355" strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M 65 94 Q 73 101 81 94" />
          <path d="M 99 94 Q 107 101 115 94" />
        </g>
      ) : (
        <g>
          <circle cx="73" cy="93" r="8.5" fill="#3B3355" />
          <circle cx="76" cy="90" r="3.2" fill="#FFFFFF" />
          <circle cx="70" cy="96" r="1.4" fill="#FFFFFF" />

          <circle cx="107" cy="93" r="8.5" fill="#3B3355" />
          <circle cx="110" cy="90" r="3.2" fill="#FFFFFF" />
          <circle cx="104" cy="96" r="1.4" fill="#FFFFFF" />
        </g>
      )}

      {/* Happy mouth */}
      {pose === 'play' || pose === 'trophy' ? (
        <g>
          <path d="M 76 108 Q 90 128 104 108 Z" fill="#F472B6" stroke="#3B3355" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M 81 117 Q 90 123 99 117" fill="none" stroke="#FBCFE8" strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : pose === 'sleepy' ? (
        <circle cx="90" cy="113" r="4.5" fill="#F9A8D4" stroke="#3B3355" strokeWidth="2" />
      ) : (
        <path d="M 77 110 Q 90 122 103 110" fill="none" stroke="#3B3355" strokeWidth="3.5" strokeLinecap="round" />
      )}

      {/* Pose-specific adorable accessories */}
      {pose === 'learn' && (
        <g>
          {/* Round pastel glasses */}
          <circle cx="73" cy="93" r="12.5" fill="rgba(196,181,253,0.18)" stroke="#7C3AED" strokeWidth="3" />
          <circle cx="107" cy="93" r="12.5" fill="rgba(196,181,253,0.18)" stroke="#7C3AED" strokeWidth="3" />
          <line x1="85.5" y1="93" x2="94.5" y2="93" stroke="#7C3AED" strokeWidth="3" />
        </g>
      )}

      {pose === 'lab' && (
        <g>
          {/* Cute mint goggles */}
          <rect x="57" y="80" width="66" height="25" rx="12.5" fill="rgba(134,239,172,0.16)" stroke="#059669" strokeWidth="3.5" />
          <line x1="90" y1="80" x2="90" y2="105" stroke="#059669" strokeWidth="3" />
          {/* Floating lab bubbles */}
          <circle cx="152" cy="40" r="8" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="2" className="mascot-sparkle" />
          <circle cx="164" cy="24" r="5" fill="#FBCFE8" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="28" cy="30" r="6" fill="#BBF7D0" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      )}

      {(pose === 'happy' || pose === 'play') && (
        <g className="mascot-sparkle">
          <path d="M 154 28 L 157 36 L 165 39 L 157 42 L 154 50 L 151 42 L 143 39 L 151 36 Z" fill="#FDE047" stroke="#F59E0B" strokeWidth="1.5" />
          <path d="M 24 34 L 26 40 L 32 42 L 26 44 L 24 50 L 22 44 L 16 42 L 22 40 Z" fill="#F9A8D4" stroke="#EC4899" strokeWidth="1.2" />
        </g>
      )}

      {pose === 'trophy' && (
        <g>
          {/* Golden floating star crown */}
          <path d="M 90 4 L 94 14 L 105 15 L 96 22 L 99 33 L 90 27 L 81 33 L 84 22 L 75 15 L 86 14 Z" fill="#FDE047" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="22" cy="42" r="5" fill="#FDE047" />
          <circle cx="158" cy="42" r="5" fill="#F9A8D4" />
          <circle cx="144" cy="22" r="4" fill="#86EFAC" />
        </g>
      )}

      {pose === 'sleepy' && (
        <g fill="#7C3AED" fontFamily="Fredoka, sans-serif" fontWeight="700">
          <text x="142" y="40" fontSize="16">Z</text>
          <text x="156" y="26" fontSize="12" fill="#EC4899">z</text>
        </g>
      )}
    </svg>
  );
}
