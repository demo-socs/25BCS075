import React from 'react';
import ClockMascot from './ClockMascot';

export default function BadgeModal({ badge, onClose }) {
  if (!badge) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="badge-modal-title">
      <div className="modal-card">
        <div className="chip yellow" style={{ marginBottom: 8 }}>🎉 New Sticker Unlocked!</div>
        <div style={{ display: 'flex', justifyContent: 'center', margin: '2px 0 8px' }}>
          <ClockMascot pose="trophy" size={110} className="animate-float" />
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 16px',
            borderRadius: 999,
            background: badge.color,
            fontSize: 22,
            marginBottom: 10,
          }}
        >
          <span>{badge.emoji}</span>
          <span id="badge-modal-title" className="display" style={{ fontSize: 20, fontWeight: 700, color: '#3B3355' }}>
            {badge.title}
          </span>
        </div>
        <p style={{ margin: '0 0 20px', color: '#635B80', fontWeight: 700 }}>
          {badge.desc}
        </p>
        <button className="btn btn-primary btn-block" onClick={onClose}>
          Yay! Keep Playing
        </button>
      </div>
    </div>
  );
}
