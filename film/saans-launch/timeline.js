// timeline.js: the single source of truth for SAANS launch film timing.
// Picture (film.js), sound (mix.py, via events.json) and subtitles all read these numbers.
export const BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const DUR = 107;

// Voice-over start times (seconds). Durations come from voices/dur.json.
export const VO = {
  n01: 0.8, n02: 10.4, n03: 17.4, n04: 21.8, n05: 27.4, n06: 34.4,
  n07: 40.6, n08: 46.6, n09: 52.6, n10: 57.8, p01: 60.4, n11: 67.4,
  p02: 71.6, n12: 78.2, n12b: 85.4, n13: 92.6, n14: 100.2,
};

// Scene windows.
export const S = {
  num: [0, 10], one: [10, 17], count: [17, 33.0], reveal: [33.2, 40],
  phone: [40, 98.2], end: [98.2, DUR],
};

// Key moments.
export const K = {
  lock0: 1.4,          // first digit of the giant number locks
  rule: 12.0,          // IMCI rule appears on the card
  countA: 17.6, countB: 22.4,   // the compressed manual minute
  chips: 22.6, sent: 24.2,      // counted vs actual, then "sent home"
  register: 27.2, tremble: 28.8, freeze: 30.4, zeroA: 30.4, zeroB: 32.8,
  sweep: 33.2,
  place: 41.0, push: 45.0, ringA: 46.2, ringB: 52.0,
  num: 52.3, marker: 53.6, press: 55.0, speak: 57.8,
  recap: 67.0, shakeA: 68.0, shakeB: 69.4, refuse: 69.8,
  guard: 77.4, draft: 78.6, scan: 80.0, strike: 80.6, swapA: 81.6, swapB: 83.6,
  off: 92.0, cross: [92.8, 93.9, 95.0], ring: 95.3, offHead: 93.2,
  away: 98.2, word: 98.5, tag: 100.4, foot: 100.9, out: 106.2,
};

// Tally: 47 strokes counted over the compressed minute.
export const TALLY = 47;
export const tallyT = i => K.countA + (i + 0.5) * (K.countB - K.countA) / TALLY;

// Peaks of the live breathing trace (screen time) during the first capture.
export const WAVE_HZ = 0.9;
export const peaks = (a, b) => { const out = []; for (let k = Math.ceil(a * WAVE_HZ); k / WAVE_HZ < b; k++) out.push(k / WAVE_HZ + 0.25 / WAVE_HZ); return out.filter(t => t >= a && t < b); };
