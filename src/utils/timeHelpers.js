/**
 * Pure time-math and kid-friendly wording utilities for Clockwise Kids.
 */

const NUMBER_WORDS = [
  'twelve', 'one', 'two', 'three', 'four', 'five',
  'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
];

const MINUTE_WORDS = {
  0: "o'clock",
  5: 'five',
  10: 'ten',
  15: 'quarter',
  20: 'twenty',
  25: 'twenty-five',
  30: 'half',
  35: 'twenty-five',
  40: 'twenty',
  45: 'quarter',
  50: 'ten',
  55: 'five',
};

/**
 * Normalize hour to 1..12 range.
 */
export function normalizeHour12(hour) {
  const mod = ((Math.round(hour) % 12) + 12) % 12;
  return mod === 0 ? 12 : mod;
}

/**
 * Normalize minute to 0..59 range.
 */
export function normalizeMinute(minute) {
  return ((Math.round(minute) % 60) + 60) % 60;
}

/**
 * Convert (hour12, minute, period) to 24-hour value (0..23).
 */
export function to24Hour(hour12, period = 'AM') {
  const h = normalizeHour12(hour12);
  if (period === 'AM') return h === 12 ? 0 : h;
  return h === 12 ? 12 : h + 12;
}

/**
 * Convert 24-hour value (0..23) to { hour12, period }.
 */
export function from24Hour(hour24) {
  const h = ((Math.round(hour24) % 24) + 24) % 24;
  const period = h < 12 ? 'AM' : 'PM';
  const hour12 = normalizeHour12(h);
  return { hour12, period };
}

/**
 * Format digital clock parts cleanly.
 */
export function formatDigital(hour12, minute, { use24 = false, period = 'AM' } = {}) {
  const h12 = normalizeHour12(hour12);
  const m = normalizeMinute(minute);
  const hDisplay = use24 ? String(to24Hour(h12, period)).padStart(2, '0') : String(h12);
  const mDisplay = String(m).padStart(2, '0');
  return {
    hours: hDisplay,
    minutes: mDisplay,
    period: use24 ? '' : period,
    text: use24 ? `${hDisplay}:${mDisplay}` : `${hDisplay}:${mDisplay} ${period}`,
    shortText: `${h12}:${mDisplay}`,
  };
}

/**
 * Convert time into natural spoken English for kids.
 * Example: (3, 15) -> "Quarter past three"
 * Example: (4, 45) -> "Quarter to five"
 */
export function timeToWords(hour12, minute) {
  const h = normalizeHour12(hour12);
  const nextH = normalizeHour12(h + 1);
  const m = normalizeMinute(minute);
  const hourWord = NUMBER_WORDS[h];
  const nextHourWord = NUMBER_WORDS[nextH];

  let result;
  if (m === 0) {
    result = `${hourWord} o'clock`;
  } else if (m === 15) {
    result = `quarter past ${hourWord}`;
  } else if (m === 30) {
    result = `half past ${hourWord}`;
  } else if (m === 45) {
    result = `quarter to ${nextHourWord}`;
  } else if (m in MINUTE_WORDS && m < 30) {
    result = `${MINUTE_WORDS[m]} past ${hourWord}`;
  } else if (m in MINUTE_WORDS && m > 30) {
    result = `${MINUTE_WORDS[m]} to ${nextHourWord}`;
  } else if (m < 10) {
    result = `${hourWord} oh ${m}`;
  } else {
    result = `${hourWord} ${m}`;
  }

  return result.charAt(0).toUpperCase() + result.slice(1);
}

/**
 * Determine time-of-day theme for a 24h hour.
 */
export function getDayPart(hour12, period = 'AM') {
  const h24 = to24Hour(hour12, period);
  if (h24 >= 5 && h24 < 12) return { key: 'morning', label: 'Morning', emoji: '🌅', greeting: 'Good morning' };
  if (h24 >= 12 && h24 < 17) return { key: 'afternoon', label: 'Afternoon', emoji: '☀️', greeting: 'Sunny afternoon' };
  if (h24 >= 17 && h24 < 20) return { key: 'evening', label: 'Evening', emoji: '🌇', greeting: 'Cozy evening' };
  return { key: 'night', label: 'Night', emoji: '🌙', greeting: 'Sleepy night' };
}

/**
 * Calculate SVG hand angles in degrees (0 = 12 o'clock, clockwise positive).
 */
export function getHandAngles(hour12, minute) {
  const h = normalizeHour12(hour12) % 12;
  const m = normalizeMinute(minute);
  return {
    minuteAngle: m * 6,
    hourAngle: h * 30 + m * 0.5,
  };
}

/**
 * Check if two times match on a 12-hour analog clock.
 */
export function timesMatch(a, b) {
  return normalizeHour12(a.hour) === normalizeHour12(b.hour) &&
    normalizeMinute(a.minute) === normalizeMinute(b.minute);
}

/**
 * Add minutes to a { hour, minute } object and return new { hour, minute }.
 */
export function addMinutes(hour, minute, deltaMinutes) {
  const total = normalizeHour12(hour) * 60 + normalizeMinute(minute) + deltaMinutes;
  const wrapped = ((total % 720) + 720) % 720;
  const newHour = normalizeHour12(Math.floor(wrapped / 60));
  const newMinute = wrapped % 60;
  return { hour: newHour, minute: newMinute };
}

/**
 * Generate a random clock time suited to the chosen difficulty level.
 */
export function randomTimeForDifficulty(difficulty = 'easy') {
  const hour = Math.floor(Math.random() * 12) + 1;
  let minute = 0;

  if (difficulty === 'easy') {
    const choices = [0, 30];
    minute = choices[Math.floor(Math.random() * choices.length)];
  } else if (difficulty === 'medium') {
    const choices = [0, 15, 30, 45];
    minute = choices[Math.floor(Math.random() * choices.length)];
  } else {
    minute = Math.floor(Math.random() * 12) * 5;
  }

  return { hour, minute };
}

/**
 * Generate unique distractor times for multiple-choice questions.
 */
export function buildTimeChoices(target, difficulty = 'easy', count = 4) {
  const list = [{ hour: target.hour, minute: target.minute }];
  const seen = new Set([`${normalizeHour12(target.hour)}:${normalizeMinute(target.minute)}`]);

  let guard = 0;
  while (list.length < count && guard < 80) {
    guard += 1;
    let candidate;
    if (guard < 25) {
      // Plausible nearby distractors that build real understanding
      const mode = guard % 3;
      if (mode === 0) {
        candidate = { hour: normalizeHour12(target.hour + (Math.random() < 0.5 ? 1 : -1)), minute: target.minute };
      } else if (mode === 1) {
        const shift = difficulty === 'easy' ? 30 : 15;
        candidate = { hour: target.hour, minute: normalizeMinute(target.minute + shift) };
      } else {
        candidate = randomTimeForDifficulty(difficulty);
      }
    } else {
      candidate = randomTimeForDifficulty(difficulty);
    }

    const key = `${normalizeHour12(candidate.hour)}:${normalizeMinute(candidate.minute)}`;
    if (!seen.has(key)) {
      seen.add(key);
      list.push(candidate);
    }
  }

  return shuffle(list);
}

/**
 * Fisher-Yates shuffle returning a new array.
 */
export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Convert pointer event coordinates inside an SVG clock face to clock angle (0..360).
 */
export function pointerToClockAngle(clientX, clientY, svgElement) {
  const rect = svgElement.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  let deg = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
  if (deg < 0) deg += 360;
  return deg;
}

/**
 * Get current local time in { hour, minute, period }.
 */
export function getNowTime() {
  const now = new Date();
  const { hour12, period } = from24Hour(now.getHours());
  return { hour: hour12, minute: now.getMinutes(), period };
}

/**
 * Friendly greeting based on local hour.
 */
export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 20) return 'Good evening';
  return 'Good night';
}

/**
 * Format ISO date key (YYYY-MM-DD) in local timezone for streak tracking.
 */
export function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
