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
    fretShow: 'scale', // fretboard tool: 'all', 'scale' or 'chord'
    metro: { bpm: 90, sig: '4/4', sub: 1, accent: true },
    rhythmId: '44',
    rhythmWork: null, // the rhythm being edited in the builder
    myRhythms: [], // rhythms saved by the user
    songKey: 'C',
    songMode: 'major',
    progress: { xp: 0, streak: 0, lastDay: null, lessons: {} },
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

  /** XP bar markup (`big` for the home screen). */
  S.xpBarHtml = function (big) {
    const { level, into, needed, pct } = S.levelInfo(S.state.progress.xp);
    return `<div class="xp${big ? ' big' : ''}" title="${into} / ${needed} XP to level ${level + 1}">
        <span class="xp-level">Lv ${level}</span>
        <span class="xp-track" role="progressbar" aria-valuemin="0" aria-valuemax="${needed}" aria-valuenow="${into}">
          <span class="xp-fill" style="width:${pct}%"></span>
        </span>
        <span class="xp-text">${into} / ${needed} XP</span>
      </div>`;
  };

  /** Listen for changes; returns an unsubscribe function. */
  S.onState = function (fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  };
})(window.Scales);
