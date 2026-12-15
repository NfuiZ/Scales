// Sounds and helpers for the rhythm builder. A rhythm is a bar of `beats` beats and up
// to 4 rings. Each ring is one sound with its own number of steps, spread
// evenly around the bar, so two rings with 3 and 2 steps make a 3:2 polyrhythm.
window.Scales = window.Scales || {};

(function (S) {
  'use strict';

  S.SOUNDS = [
    { id: 'kick', name: 'Kick drum', cls: 'deg-5' },
    { id: 'snare', name: 'Snare', cls: 'deg-3' },
    { id: 'hat', name: 'Hi-hat', cls: 'deg-2' },
    { id: 'clave', name: 'Clave', cls: 'deg-1' },
    { id: 'tom', name: 'Tom', cls: 'deg-6' },
    { id: 'cowbell', name: 'Cowbell', cls: 'deg-7' },
    { id: 'shaker', name: 'Shaker', cls: 'deg-4' },
  ];
  S.soundById = (id) => S.SOUNDS.find((s) => s.id === id) || S.SOUNDS[0];

  /** The rhythm the builder starts with: an empty bar of 4 beats. */
  S.newRhythm = () => ({
    beats: 4,
    bpm: 100,
    rings: [
      { sound: 'kick', steps: 4, hits: [], accents: [] },
      { sound: 'snare', steps: 4, hits: [], accents: [] },
      { sound: 'hat', steps: 8, hits: [], accents: [] },
    ],
  });

  /** A deep copy. */
  S.copyRhythm = (r) => JSON.parse(JSON.stringify(r));

  /**
   * Counting syllables ("1 e & a", "1 trip let"…) when one ring splits every
   * beat evenly into 2, 3 or 4; otherwise just the beat numbers.
   */
  S.countLabels = function (r) {
    const SYLL = { 2: ['&'], 3: ['trip', 'let'], 4: ['e', '&', 'a'] };
    const grid = Math.max(...r.rings.map((g) => (g.steps % r.beats === 0 && SYLL[g.steps / r.beats] ? g.steps : 0)), 0);
    const sub = grid ? grid / r.beats : 1;
    const out = [];
    for (let i = 0; i < r.beats * sub; i++) {
      const beat = i % sub === 0;
      out.push({ frac: i / (r.beats * sub), text: beat ? String(i / sub + 1) : SYLL[sub][(i % sub) - 1], beat });
    }
    return out;
  };
})(window.Scales);
