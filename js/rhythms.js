// Rhythms for the rhythm builder. A rhythm is a bar of `beats` beats and up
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

  const all = (n) => Array.from({ length: n }, (_, i) => i);
  const ring = (sound, steps, hits, accents = []) => ({ sound, steps, hits, accents });

  S.RHYTHMS = [
    // ---- Time signatures
    {
      id: '44', name: '4/4', group: 'Time signatures', beats: 4, bpm: 90,
      rings: [ring('clave', 4, all(4), [0])],
      desc: 'The most common time signature: 4 beats in each bar. Beat 1 is the strongest.',
    },
    {
      id: '34', name: '3/4 · Waltz', group: 'Time signatures', beats: 3, bpm: 120,
      rings: [ring('kick', 3, [0], [0]), ring('snare', 3, [1, 2])],
      desc: '3 beats per bar: strong, weak, weak ("oom-pah-pah"). The rhythm of the waltz.',
    },
    {
      id: '68', name: '6/8', group: 'Time signatures', beats: 6, bpm: 180,
      rings: [ring('kick', 6, [0], [0]), ring('snare', 6, [3]), ring('hat', 6, all(6), [0, 3])],
      desc: '6 eighth notes in 2 groups of 3: ONE two three FOUR five six. It feels like 2 big, rolling beats.',
    },
    {
      id: '54', name: '5/4', group: 'Time signatures', beats: 5, bpm: 140,
      rings: [ring('kick', 5, [0, 3], [0]), ring('hat', 5, all(5), [0, 3])],
      desc: '5 beats per bar, usually felt as 3 + 2. Unusual and restless.',
    },
    {
      id: '78', name: '7/8', group: 'Time signatures', beats: 7, bpm: 200,
      rings: [ring('kick', 7, [0], [0]), ring('clave', 7, all(7), [0, 2, 4])],
      desc: '7 eighth notes grouped 2 + 2 + 3 (see the accents). Common in Balkan music and progressive rock.',
    },
    // ---- Grooves
    {
      id: 'rock', name: 'Rock beat', group: 'Grooves', beats: 4, bpm: 100,
      rings: [ring('kick', 8, [0, 4], [0]), ring('snare', 8, [2, 6], [2, 6]), ring('hat', 8, all(8))],
      desc: 'Kick on 1 and 3, snare on 2 and 4 (the "backbeat"), hi-hat on every eighth note.',
    },
    {
      id: 'shuffle', name: 'Shuffle', group: 'Grooves', beats: 4, bpm: 90,
      rings: [ring('kick', 12, [0, 6], [0]), ring('snare', 12, [3, 9], [3, 9]), ring('hat', 12, [0, 2, 3, 5, 6, 8, 9, 11])],
      desc: 'Each beat is split in 3 and you play the 1st and 3rd part: long-short, long-short. The blues and swing feel.',
    },
    // ---- World rhythms
    {
      id: 'tresillo', name: 'Tresillo', group: 'World rhythms', beats: 4, bpm: 100,
      rings: [ring('kick', 4, [0, 2]), ring('clave', 8, [0, 3, 6], [0])],
      desc: '3 + 3 + 2: the basic Afro-Cuban rhythm cell, heard in Latin music, reggaeton and pop.',
    },
    {
      id: 'son', name: 'Son clave 3-2', group: 'World rhythms', beats: 4, bpm: 100,
      rings: [ring('hat', 4, all(4)), ring('clave', 16, [0, 3, 6, 10, 12], [0])],
      desc: 'The key pattern of Cuban son and salsa: 3 hits in the first half of the bar, 2 in the second.',
    },
    {
      id: 'bossa', name: 'Bossa nova', group: 'World rhythms', beats: 4, bpm: 120,
      rings: [ring('kick', 16, [0, 3, 4, 7, 8, 11, 12, 15], [0, 8]), ring('clave', 16, [0, 3, 6, 10, 13], [0])],
      desc: 'Brazilian groove: a steady "dum, da-dum" bass and a syncopated rim click.',
    },
    {
      id: 'bell', name: '6/8 bell', group: 'World rhythms', beats: 4, bpm: 100,
      rings: [ring('kick', 4, all(4), [0]), ring('cowbell', 12, [0, 2, 4, 5, 7, 9, 11], [0])],
      desc: 'The West African standard bell pattern: 7 hits over 12 steps, against 4 steady beats. It can be felt in 4 or in 6 (2 against 3).',
    },
    // ---- Polyrhythms
    {
      id: 'p32', name: '3 against 2', group: 'Polyrhythms', beats: 2, bpm: 70,
      rings: [ring('clave', 3, all(3), [0]), ring('kick', 2, all(2), [0])],
      desc: 'Two even pulses at once: 3 hits and 2 hits in the same time. They only meet on beat 1. Say "nice cup of tea" to feel it.',
    },
    {
      id: 'p43', name: '4 against 3', group: 'Polyrhythms', beats: 3, bpm: 80,
      rings: [ring('clave', 4, all(4), [0]), ring('kick', 3, all(3), [0])],
      desc: '4 even hits against 3. Count the 3 beats and listen to the 4 notes sliding against them ("pass the golden butter").',
    },
    {
      id: 'p54', name: '5 against 4', group: 'Polyrhythms', beats: 4, bpm: 70,
      rings: [ring('cowbell', 5, all(5), [0]), ring('kick', 4, all(4), [0])],
      desc: '5 even hits against 4 beats. Harder to feel: focus on the 4 beats first, then let the 5 float over them.',
    },
    {
      id: 'p3_2_4', name: '3 : 2 : 4', group: 'Polyrhythms', beats: 2, bpm: 60,
      rings: [ring('clave', 3, all(3), [0]), ring('hat', 4, all(4)), ring('kick', 2, all(2), [0])],
      desc: 'Three pulses together: 2 beats, split in 3 on top and in 4 in the middle. All three meet only on beat 1.',
    },
    // ---- Blank
    {
      id: 'empty', name: 'Empty', group: 'Start from', beats: 4, bpm: 100,
      rings: [ring('kick', 4, []), ring('snare', 4, []), ring('hat', 8, [])],
      desc: 'An empty bar to build your own rhythm. Click the dots on the clock.',
    },
  ];

  /** A deep copy, so edits never change the presets. */
  S.copyRhythm = (r) => JSON.parse(JSON.stringify(r));
  S.rhythmById = (id) => S.RHYTHMS.find((r) => r.id === id) || S.RHYTHMS[0];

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
