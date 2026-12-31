import React, { useEffect, useState } from 'react';

const COLORS = ['#FF5D5D', '#00A896', '#FFB703', '#4A6CF7', '#FF6B9D', '#22C55E', '#7B61FF'];

export default function ConfettiBurst({ trigger }) {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (!trigger) return;
    const generated = Array.from({ length: 28 }, (_, i) => ({
      id: `${trigger}-${i}`,
      left: Math.random() * 100,
      color: COLORS[i % COLORS.length],
      delay: Math.random() * 0.35,
      duration: 1.5 + Math.random() * 1.1,
      size: 8 + Math.random() * 7,
      round: i % 3 === 0,
    }));
    setPieces(generated);
    const timer = setTimeout(() => setPieces([]), 2800);
    return () => clearTimeout(timer);
  }, [trigger]);

  if (pieces.length === 0) return null;

  return (
    <div className="confetti-layer" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            borderRadius: p.round ? '50%' : '3px',
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
