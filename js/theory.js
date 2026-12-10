// Music theory engine: notes, intervals, scales, modes and chords.
// Notes are spelled properly (letter + accidental), so D Dorian gives
// D E F G A B C and F# major gives F# G# A# B C# D# E#.
window.Scales = window.Scales || {};

(function (S) {
  'use strict';

  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const SOLFEGE = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const NATURAL_PC = [0, 2, 4, 5, 7, 9, 11]; // pitch class of each natural letter = major scale steps
  const ACC_SYMBOLS = { '-2': '𝄫', '-1': '♭', '0': '', '1': '♯', '2': '𝄪' };

  const mod = (n, m) => ((n % m) + m) % m;

  // ---- Notes -------------------------------------------------------------

  /** Parse "C", "F#", "Bb", "Eb" into { letter: 0-6, acc: -2..2 }. */
  function parseNote(str) {
    const letter = LETTERS.indexOf(str[0].toUpperCase());
    let acc = 0;
    for (const ch of str.slice(1)) {
      if (ch === '#' || ch === '♯') acc++;
      else if (ch === 'b' || ch === '♭') acc--;
    }
    return { letter, acc };
  }

  /** "F#" style string (ASCII) for storage. */
  function noteKey(n) {
    return LETTERS[n.letter] + (n.acc > 0 ? '#'.repeat(n.acc) : 'b'.repeat(-n.acc));
  }

  const notePc = (n) => mod(NATURAL_PC[n.letter] + n.acc, 12);

  function accSymbol(acc) {
    if (ACC_SYMBOLS[acc] !== undefined) return ACC_SYMBOLS[acc];
    return acc > 0 ? '♯'.repeat(acc) : '♭'.repeat(-acc);
  }

  /** Display name, with letters (C D E) or solfège (Do Ré Mi). */
  function noteName(n, naming) {
    const base = naming === 'solfege' ? SOLFEGE[n.letter] : LETTERS[n.letter];
    return base + accSymbol(n.acc);
  }

  const SHARP_SPELLING = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]];
  const FLAT_SPELLING = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];

  /** Generic spelling of a pitch class (used for notes outside a scale). */
  function pcNote(pc, preferFlats) {
    const [letter, acc] = (preferFlats ? FLAT_SPELLING : SHARP_SPELLING)[mod(pc, 12)];
    return { letter, acc };
  }

  /** Keys spelled with flats: any flat root, plus F. */
  const prefersFlats = (root) => root.acc < 0 || (root.letter === 3 && root.acc === 0);

  // ---- Intervals ---------------------------------------------------------

  const INTERVAL_FULL_NAMES = {
    '1': 'Root', 'b2': 'Minor 2nd', '2': 'Major 2nd', '#2': 'Augmented 2nd', 'b3': 'Minor 3rd', '3': 'Major 3rd',
    '4': 'Perfect 4th', '#4': 'Augmented 4th', 'b5': 'Diminished 5th', '5': 'Perfect 5th', '#5': 'Augmented 5th',
    'b6': 'Minor 6th', '6': 'Major 6th', 'bb7': 'Diminished 7th', 'b7': 'Minor 7th', '7': 'Major 7th',
    'b9': 'Minor 9th', '9': 'Major 9th', '#9': 'Augmented 9th', '11': 'Perfect 11th', '#11': 'Augmented 11th',
    'b13': 'Minor 13th', '13': 'Major 13th',
  };

  /** Parse an interval name like "b3", "#4", "9" relative to the major scale. */
  function parseInterval(name) {
    const m = /^(bb|b|##|#)?(\d+)$/.exec(name);
    if (!m) throw new Error('Unknown interval: ' + name);
    const acc = { bb: -2, b: -1, '#': 1, '##': 2 }[m[1]] || 0;
    const num = parseInt(m[2], 10);
    const degree = (num - 1) % 7;
    return {
      name,
      num,
      degree,
      acc,
      semitones: NATURAL_PC[degree] + 12 * Math.floor((num - 1) / 7) + acc,
      fullName: INTERVAL_FULL_NAMES[name] || name,
    };
  }

  /** "b3" -> "♭3" */
  const intervalLabel = (name) =>
    name.replace('bb', '𝄫').replace('b', '♭').replace('##', '𝄪').replace('#', '♯');

  /** Colour role of an interval: root, or its relation to the major scale. */
  function intervalRole(iv) {
    if (iv.num === 1) return 'root';
    if (iv.acc < 0) return 'flat';
    if (iv.acc > 0) return 'sharp';
    return 'natural';
  }

  /** Spell the note at `interval` above `root`. */
  function transpose(root, iv) {
    const letter = (root.letter + iv.degree) % 7;
    const pc = mod(notePc(root) + iv.semitones, 12);
    const acc = mod(pc - NATURAL_PC[letter] + 6, 12) - 6;
    return { letter, acc };
  }

  const DISTANCE_NAMES = ['unison', 'm2', 'M2', 'm3', 'M3', 'P4', 'tritone', 'P5', 'm6', 'M6', 'm7', 'M7'];

  // ---- Scales and chords -------------------------------------------------

  const SCALES = [
    { id: 'major', name: 'Major (Ionian)', short: 'Major', group: 'Modes of the major scale', mode: 0, intervals: ['1', '2', '3', '4', '5', '6', '7'],
      mood: 'Bright and stable. The reference that every other scale is compared to.' },
    { id: 'dorian', name: 'Dorian', group: 'Modes of the major scale', mode: 1, intervals: ['1', '2', 'b3', '4', '5', '6', 'b7'],
      mood: 'Minor, but with a bright major 6th. Soulful: funk, jazz, rock.' },
    { id: 'phrygian', name: 'Phrygian', group: 'Modes of the major scale', mode: 2, intervals: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'],
      mood: 'Dark minor with a ♭2. Spanish / flamenco and metal flavour.' },
    { id: 'lydian', name: 'Lydian', group: 'Modes of the major scale', mode: 3, intervals: ['1', '2', '3', '#4', '5', '6', '7'],
      mood: 'Major with a raised 4th. Dreamy and floating, common in film music.' },
    { id: 'mixolydian', name: 'Mixolydian', group: 'Modes of the major scale', mode: 4, intervals: ['1', '2', '3', '4', '5', '6', 'b7'],
      mood: 'Major with a ♭7. Bluesy rock and folk sound.' },
    { id: 'aeolian', name: 'Natural minor (Aeolian)', short: 'Natural minor', group: 'Modes of the major scale', mode: 5, intervals: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
      mood: 'The natural minor scale. Sad, serious, emotional.' },
    { id: 'locrian', name: 'Locrian', group: 'Modes of the major scale', mode: 6, intervals: ['1', 'b2', 'b3', '4', 'b5', 'b6', 'b7'],
      mood: 'Unstable ♭2 and ♭5. Very tense, rarely used as a home key.' },
    { id: 'harmonic-minor', name: 'Harmonic minor', group: 'Minor scales', intervals: ['1', '2', 'b3', '4', '5', 'b6', '7'],
      mood: 'Natural minor with a major 7th. Exotic; classical and neoclassical metal.' },
    { id: 'melodic-minor', name: 'Melodic minor', group: 'Minor scales', intervals: ['1', '2', 'b3', '4', '5', '6', '7'],
      mood: 'Minor with a major 6th and 7th (the jazz "ascending" form).' },
    { id: 'major-pentatonic', name: 'Major pentatonic', group: 'Pentatonic & blues', intervals: ['1', '2', '3', '5', '6'],
      mood: '5 notes and no half steps. Country, pop; easy to improvise with.' },
    { id: 'minor-pentatonic', name: 'Minor pentatonic', group: 'Pentatonic & blues', intervals: ['1', 'b3', '4', '5', 'b7'],
      mood: 'The most used scale for rock and blues guitar solos.' },
    { id: 'blues', name: 'Blues', group: 'Pentatonic & blues', intervals: ['1', 'b3', '4', 'b5', '5', 'b7'],
      mood: 'Minor pentatonic plus the ♭5 "blue note".' },
  ];

  const MODE_NAMES = ['Ionian', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Aeolian', 'Locrian'];

  const CHORDS = [
    { id: 'maj', name: 'Major', symbol: '', group: 'Triads', intervals: ['1', '3', '5'], mood: 'Stable and bright.' },
    { id: 'min', name: 'Minor', symbol: 'm', group: 'Triads', intervals: ['1', 'b3', '5'], mood: 'Stable and sad.' },
    { id: 'dim', name: 'Diminished', symbol: 'dim', group: 'Triads', intervals: ['1', 'b3', 'b5'], mood: 'Tense and unstable; wants to resolve.' },
    { id: 'aug', name: 'Augmented', symbol: 'aug', group: 'Triads', intervals: ['1', '3', '#5'], mood: 'Strange and suspenseful.' },
    { id: 'sus2', name: 'Suspended 2nd', symbol: 'sus2', group: 'Triads', intervals: ['1', '2', '5'], mood: 'Open and airy: no 3rd, so neither major nor minor.' },
    { id: 'sus4', name: 'Suspended 4th', symbol: 'sus4', group: 'Triads', intervals: ['1', '4', '5'], mood: 'Unresolved; often resolves to the major chord.' },
    { id: 'maj7', name: 'Major 7th', symbol: 'maj7', group: '7th chords', intervals: ['1', '3', '5', '7'], mood: 'Soft, jazzy, dreamy.' },
    { id: 'dom7', name: 'Dominant 7th', symbol: '7', group: '7th chords', intervals: ['1', '3', '5', 'b7'], mood: 'Bluesy, with tension that pulls to the next chord.' },
    { id: 'min7', name: 'Minor 7th', symbol: 'm7', group: '7th chords', intervals: ['1', 'b3', '5', 'b7'], mood: 'Smooth, mellow minor.' },
    { id: 'm7b5', name: 'Half-diminished', symbol: 'm7♭5', group: '7th chords', intervals: ['1', 'b3', 'b5', 'b7'], mood: 'Dark and tense; common in minor keys.' },
    { id: 'dim7', name: 'Diminished 7th', symbol: 'dim7', group: '7th chords', intervals: ['1', 'b3', 'b5', 'bb7'], mood: 'Very tense; made only of minor 3rds.' },
    { id: 'mmaj7', name: 'Minor-major 7th', symbol: 'm(maj7)', group: '7th chords', intervals: ['1', 'b3', '5', '7'], mood: 'Mysterious, film-noir sound.' },
    { id: 'maj6', name: 'Major 6th', symbol: '6', group: 'Extended chords', intervals: ['1', '3', '5', '6'], mood: 'Sweet, vintage sound.' },
    { id: 'min6', name: 'Minor 6th', symbol: 'm6', group: 'Extended chords', intervals: ['1', 'b3', '5', '6'], mood: 'Minor with a bittersweet colour.' },
    { id: 'add9', name: 'Add 9', symbol: 'add9', group: 'Extended chords', intervals: ['1', '3', '5', '9'], mood: 'Major with sparkle.' },
    { id: 'dom9', name: 'Dominant 9th', symbol: '9', group: 'Extended chords', intervals: ['1', '3', '5', 'b7', '9'], mood: 'Funky and rich.' },
    { id: 'maj9', name: 'Major 9th', symbol: 'maj9', group: 'Extended chords', intervals: ['1', '3', '5', '7', '9'], mood: 'Lush and jazzy.' },
    { id: 'min9', name: 'Minor 9th', symbol: 'm9', group: 'Extended chords', intervals: ['1', 'b3', '5', 'b7', '9'], mood: 'Deep, smooth minor.' },
  ];

  /**
   * Build a note set (scale or chord) on a root.
   * Returns the spelled notes plus a 12-position view for the circle,
   * where position 0 (top of the circle) is the root.
   */
  function buildSet(rootKey, intervalNames) {
    const root = parseNote(rootKey);
    const rootPc = notePc(root);
    const flats = prefersFlats(root);
    const notes = intervalNames.map((name) => {
      const iv = parseInterval(name);
      const note = transpose(root, iv);
      return {
        interval: iv, note, pc: notePc(note), position: mod(iv.semitones, 12), role: intervalRole(iv),
        degree: iv.degree + 1, // 1-7: the colour of the note (9 counts as 2, 11 as 4, 13 as 6)
        color: 'deg-' + (iv.degree + 1),
      };
    });
    const positions = [];
    for (let pos = 0; pos < 12; pos++) {
      const member = notes.find((n) => n.position === pos);
      positions.push(member
        ? { pos, active: true, ...member }
        : { pos, active: false, note: pcNote(rootPc + pos, flats), pc: mod(rootPc + pos, 12), role: 'off', color: 'deg-off' });
    }
    return { root, rootPc, notes, positions };
  }

  /** Whole / half step pattern between consecutive notes, e.g. W W H W W W H. */
  function stepPattern(set) {
    const pos = [...new Set(set.notes.map((n) => n.position))].sort((a, b) => a - b);
    pos.push(12);
    const names = { 1: 'H', 2: 'W', 3: 'W+H', 4: '2W' };
    const steps = [];
    for (let i = 1; i < pos.length; i++) steps.push(names[pos[i] - pos[i - 1]] || pos[i] - pos[i - 1] + ' st');
    return steps;
  }

  /** For a mode: the major key that has the same notes (D Dorian -> C major). */
  function parentMajor(rootKey, modeIndex) {
    const root = parseNote(rootKey);
    const letter = mod(root.letter - modeIndex, 7);
    const pc = mod(notePc(root) - NATURAL_PC[modeIndex], 12);
    return { letter, acc: mod(pc - NATURAL_PC[letter] + 6, 12) - 6 };
  }

  /** Stack of intervals between chord tones (e.g. M3 + m3). */
  function chordStack(set) {
    const semis = set.notes.map((n) => n.interval.semitones).sort((a, b) => a - b);
    const out = [];
    for (let i = 1; i < semis.length; i++) out.push(DISTANCE_NAMES[(semis[i] - semis[i - 1]) % 12] || '?');
    return out;
  }

  /** MIDI number of a pitch class placed at or above `low`. */
  function midiAtOrAbove(pc, low) {
    let m = low - mod(low, 12) + mod(pc, 12);
    if (m < low) m += 12;
    return m;
  }

  S.theory = {
    LETTERS, SOLFEGE, SCALES, CHORDS, MODE_NAMES,
    mod, parseNote, noteKey, notePc, noteName, pcNote, prefersFlats,
    parseInterval, intervalLabel, intervalRole, transpose,
    buildSet, stepPattern, parentMajor, chordStack, midiAtOrAbove,
    scaleById: (id) => SCALES.find((s) => s.id === id) || SCALES[0],
    chordById: (id) => CHORDS.find((c) => c.id === id) || CHORDS[0],
  };
})(window.Scales);
