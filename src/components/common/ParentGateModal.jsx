import React, { useMemo, useState } from 'react';

/**
 * Simple grown-up math check before resetting a child's saved progress.
 */
export default function ParentGateModal({ onConfirm, onCancel }) {
  const challenge = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 6);
    const b = 4 + Math.floor(Math.random() * 6);
    return { a, b, answer: a + b };
  }, []);

  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Number(input.trim()) === challenge.answer) {
      onConfirm();
    } else {
      setError(true);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="parent-gate-title">
      <div className="modal-card">
        <div className="chip purple" style={{ marginBottom: 10 }}>Grown-Up Check</div>
        <h3 id="parent-gate-title" className="display" style={{ margin: '0 0 8px', fontSize: 21 }}>
          Reset all progress?
        </h3>
        <p style={{ margin: '0 0 16px', color: '#5A5F7A', fontSize: 14, fontWeight: 600 }}>
          To make sure a grown-up is here, what is <strong>{challenge.a} + {challenge.b}</strong>?
        </p>
        <form onSubmit={handleSubmit} className="stack">
          <input
            type="number"
            inputMode="numeric"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError(false);
            }}
            placeholder="Enter answer"
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: 14,
              border: `2px solid ${error ? '#FF5D5D' : '#E2D3BC'}`,
              fontSize: 18,
              textAlign: 'center',
              fontFamily: 'Fredoka, sans-serif',
              outline: 'none',
            }}
          />
          {error && (
            <span style={{ color: '#D93838', fontSize: 13, fontWeight: 700 }}>
              Oops! Try that sum again.
            </span>
          )}
          <div className="grid-2">
            <button type="button" className="btn btn-soft" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Confirm Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
