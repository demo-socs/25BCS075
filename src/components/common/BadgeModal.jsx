import React from 'react';

export default function BadgeModal({ badge, onClose }) {
  if (!badge) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="badge-modal-title">
      <div className="modal-card">
        <div className="chip amber" style={{ marginBottom: 12 }}>🎉 New Sticker Unlocked!</div>
        <div
          className="animate-float"
          style={{
            width: 96,
            height: 96,
            borderRadius: '50%',
            background: badge.color,
            display: 'grid',
            placeItems: 'center',
            fontSize: 48,
            margin: '8px auto 16px',
            boxShadow: '0 8px 20px rgba(43,45,66,0.1)',
          }}
        >
          {badge.emoji}
        </div>
        <h2 id="badge-modal-title" className="display" style={{ margin: '0 0 6px', fontSize: 24 }}>
          {badge.title}
        </h2>
        <p style={{ margin: '0 0 20px', color: '#5A5F7A', fontWeight: 600 }}>
          {badge.desc}
        </p>
        <button className="btn btn-primary btn-block" onClick={onClose}>
          Awesome! Keep Going
        </button>
      </div>
    </div>
  );
}
