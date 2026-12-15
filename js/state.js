// App state (selections, settings, progress), saved in the browser's local storage.
window.Scales = window.Scales || {};

(function (S) {
  'use strict';

  const KEY = 'scales.state.v1';
  const DEFAULTS = {
    root: 'C',
    scaleId: 'major',
    chordId: 'maj',
    naming: 'letters', // 'letters' (C D E) or 'solfege' (Do Ré Mi)
    fretLabels: 'notes', // 'notes' or 'intervals'
    rhythmWork: null, // the rhythm being edited in the builder
    progress: { xp: 0, combo: 0, lessons: {} }, // combo: right answers in a row
  };

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      return { ...DEFAULTS, ...saved, progress: { ...DEFAULTS.progress, ...(saved.progress || {}) } };
    } catch (e) {
      return { ...DEFAULTS };
    }
  }

  const state = load();
  const listeners = new Set();

  S.state = state;

  /** Change settings, save them, and notify listeners. */
  S.setState = function (patch) {
    Object.assign(state, patch);
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
    listeners.forEach((fn) => fn(patch));
  };

  /** Flame for right answers in a row: none below 5, white from 5, orange from 10, red from 20. */
  S.flameColor = (n) => (n >= 20 ? 'red' : n >= 10 ? 'orange' : n >= 5 ? 'white' : null);
  S.FLAME_PATH = 'M0,-14 C3,-8 10,-4 9,4 C8.5,10 4.5,13 0,13 C-4.5,13 -8.5,10 -9,4 C-9.5,-1 -6,-4 -4,-8 C-3,-4 -1.5,-2 0,-2 C1.5,-5 1,-10 0,-14 Z';

  /**
   * Level from total XP. Level 1 needs 100 XP, and each level needs 50 XP more
   * than the one before (100, 150, 200…).
   * Returns { level, into (XP inside this level), needed (XP for this level), pct }.
   */
  S.levelInfo = function (xp) {
    let level = 1;
    let needed = 100;
    let rest = Math.max(0, xp);
    while (rest >= needed) {
      rest -= needed;
      level++;
      needed += 50;
    }
    return { level, into: rest, needed, pct: Math.round((rest / needed) * 100) };
  };

  /** Listen for changes; returns an unsubscribe function. */
  S.onState = function (fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  };
})(window.Scales);
