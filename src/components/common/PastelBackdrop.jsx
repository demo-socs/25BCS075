import React from 'react';

/**
 * Soft floating pastel clouds, sparkles, and mini clock dots
 * adding storybook depth behind the mobile app shell on wider screens.
 */
export default function PastelBackdrop() {
  return (
    <div className="pastel-bg-decor" aria-hidden="true">
      <span className="decor-blob blob-blue" />
      <span className="decor-blob blob-purple" />
      <span className="decor-blob blob-pink" />
      <span className="decor-blob blob-yellow" />
      <span className="decor-blob blob-green" />
      <span className="decor-star s1">✦</span>
      <span className="decor-star s2">★</span>
      <span className="decor-star s3">●</span>
      <span className="decor-star s4">✦</span>
      <span className="decor-star s5">★</span>
    </div>
  );
}
