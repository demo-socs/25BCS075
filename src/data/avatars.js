export const AVATARS = [
  { id: 'fox', emoji: '🦊', name: 'Sunny Fox', color: '#FF9F1C' },
  { id: 'owl', emoji: '🦉', name: 'Wise Owl', color: '#7B61FF' },
  { id: 'panda', emoji: '🐼', name: 'Pip Panda', color: '#00A896' },
  { id: 'bunny', emoji: '🐰', name: 'Hop Bunny', color: '#FF6B9D' },
  { id: 'lion', emoji: '🦁', name: 'Leo Lion', color: '#FFB703' },
  { id: 'koala', emoji: '🐨', name: 'Koko Koala', color: '#4A6CF7' },
  { id: 'dino', emoji: '🦖', name: 'Ticky Dino', color: '#22C55E' },
  { id: 'cat', emoji: '🐱', name: 'Milo Cat', color: '#FF5D5D' },
];

export const LEVELS = [
  { level: 1, title: 'Time Sprout', minStars: 0, badge: '🌱' },
  { level: 2, title: 'Clock Explorer', minStars: 25, badge: '🧭' },
  { level: 3, title: 'Hour Hero', minStars: 60, badge: '🦸' },
  { level: 4, title: 'Minute Master', minStars: 110, badge: '🚀' },
  { level: 5, title: 'Time Champion', minStars: 180, badge: '🏆' },
  { level: 6, title: 'Clockwise Wizard', minStars: 260, badge: '🧙' },
];

export function getLevelInfo(stars = 0) {
  let current = LEVELS[0];
  let next = LEVELS[1] || null;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (stars >= LEVELS[i].minStars) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }
  const progressPct = next
    ? Math.min(100, Math.round(((stars - current.minStars) / (next.minStars - current.minStars)) * 100))
    : 100;
  return { current, next, progressPct };
}
