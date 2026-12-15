// Exercise generators for the Learn path. Each generator returns a fresh,
// random question. Question kinds:
//   choice: pick one of the options (optionally after listening)
//   build:  click the notes of a scale or chord on the circle
//   fret:   click a note on the fretboard
//   tap:    tap a rhythm in time
window.Scales = window.Scales || {};

(function (S) {
  'use strict';

  const T = () => S.theory;
  const A = () => S.audio;

  // ---- Small helpers --------------------------------------------------------

  const mod = (n, m) => ((n % m) + m) % m;
  const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const nm = (note) => T().noteName(note, S.state.naming);
  const kn = (key) => nm(T().parseNote(key));
  const isBlack = (pc) => [1, 3, 6, 8, 10].includes(mod(pc, 12));
  /** Name of a pitch class; black keys get both spellings (C♯ / D♭). */
  const pcName = (pc) => (isBlack(pc)
    ? `${nm(T().pcNote(pc, false))} / ${nm(T().pcNote(pc, true))}`
    : nm(T().pcNote(pc, false)));
  /** Note object -> key string for the theory functions ("F#", "Bb"). */
  const keyStr = (n) => T().LETTERS[n.letter] + (n.acc > 0 ? '#'.repeat(n.acc) : 'b'.repeat(-n.acc));

  const notesOf = (key, ivls) => T().buildSet(key, ivls).notes;
  const midiNotes = (key, ivls, low = 48) => {
    const base = T().midiAtOrAbove(T().notePc(T().parseNote(key)), low);
    return notesOf(key, ivls).map((n) => base + n.interval.semitones);
  };
  const scaleIvls = (id) => T().scaleById(id).intervals;
  const chord = (id) => T().chordById(id);

  /** A multiple-choice question: the answer plus up to 3 different wrong options. */
  function choice({ answer, wrong, ...rest }) {
    const others = shuffle([...new Set(wrong)].filter((w) => w !== answer)).slice(0, 3);
    return { kind: 'choice', answer, options: shuffle([answer, ...others]).map((label) => ({ label, value: label })), ...rest };
  }

  // ---- Sounds for questions ----------------------------------------------------

  function playScaleUp(midis) {
    A().playSequence([...midis, midis[0] + 12], { stepTime: 0.3 });
  }

  function clicks(bars, beats, bpm, sub = 1) {
    A().stopAll();
    const t0 = A().now() + 0.05;
    const beat = 60 / bpm;
    for (let b = 0; b < bars * beats; b++) {
      const t = t0 + b * beat;
      A().click(t, b % beats === 0 ? 'accent' : 'beat');
      for (let s = 1; s < sub; s++) A().drum('hat', t + (s * beat) / sub);
      if (sub > 1) A().drum('hat', t, true);
    }
  }

  // ---- Notes -------------------------------------------------------------------

  const TUNING = [64, 59, 55, 50, 45, 40];
  const STRING_NAMES = ['high E', 'B', 'G', 'D', 'A', 'low E'];
  const letter = (i) => nm({ letter: i, acc: 0 });

  const G = {};

  G.halfStep = () => {
    const pc = randInt(0, 11);
    const dir = pick([1, -1]);
    const n = pick([1, 1, 2]);
    const target = pc + dir * n;
    return choice({
      prompt: `What note is ${n === 1 ? 'a <b>half step</b>' : 'a <b>whole step</b>'} ${dir > 0 ? 'above' : 'below'} <b>${pcName(pc)}</b>?`,
      answer: pcName(target),
      wrong: [pcName(target + 1), pcName(target - 1), pcName(target + dir), pcName(pc - dir * n), pcName(pc)],
      explain: `${n === 1 ? 'A half step is 1 fret on the guitar.' : 'A whole step is 2 half steps (2 frets).'} Remember: E–F and B–C are only a half step apart.`,
    });
  };

  G.sameNote = () => {
    const pc = pick([1, 3, 6, 8, 10]);
    const toFlat = Math.random() < 0.5;
    const ask = nm(T().pcNote(pc, !toFlat));
    return choice({
      prompt: `Which note is the same as <b>${ask}</b>?`,
      answer: nm(T().pcNote(pc, toFlat)),
      wrong: [nm(T().pcNote(pc + 2, toFlat)), nm(T().pcNote(pc - 2, toFlat)), nm(T().pcNote(pc + 1, true)), nm(T().pcNote(pc - 1, false))],
      explain: 'A sharp (♯) raises a note by a half step and a flat (♭) lowers it, so one key or fret can have two names.',
    });
  };

  G.noGap = () => {
    const gaps = [[2, 3], [6, 0]];
    const pairs = [[0, 1], [1, 2], [3, 4], [4, 5], [5, 6]];
    const label = ([a, b]) => `${letter(a)} – ${letter(b)}`;
    return choice({
      prompt: 'Which two notes have <b>no note</b> between them?',
      answer: label(pick(gaps)),
      wrong: pairs.map(label),
      explain: `${label(gaps[0])} and ${label(gaps[1])} are only a half step apart. All other neighbouring letters have a sharp/flat note between them.`,
    });
  };

  /** Click a note on the fretboard. strings: indexes into TUNING, or null for anywhere. */
  G.fretFind = (strings, naturalsOnly) => () => {
    const s = pick(strings || [0, 1, 2, 3, 4, 5]);
    let f;
    do { f = randInt(0, 12); } while (naturalsOnly && isBlack(TUNING[s] + f));
    const pc = mod(TUNING[s] + f, 12);
    const frets = [];
    for (let k = 0; k <= 12; k++) if (mod(TUNING[s] + k - pc, 12) === 0) frets.push(k);
    return {
      kind: 'fret',
      prompt: strings
        ? `Click <b>${pcName(pc)}</b> on the <b>${STRING_NAMES[s]}</b> string.`
        : `Click any <b>${pcName(pc)}</b> on the neck.`,
      pc,
      string: strings ? s : null,
      explain: strings
        ? `On the ${STRING_NAMES[s]} string, ${pcName(pc)} is at ${frets.map((k) => (k === 0 ? 'the open string' : 'fret ' + k)).join(' and ')}.`
        : `${pcName(pc)} appears on every string: all the dots show where.`,
    };
  };

  G.fretName = (strings) => () => {
    const s = pick(strings);
    let f;
    do { f = randInt(0, 12); } while (isBlack(TUNING[s] + f));
    const pc = mod(TUNING[s] + f, 12);
    return choice({
      prompt: `Which note is at <b>${f === 0 ? 'the open' : 'fret ' + f}</b> ${f === 0 ? '' : 'of the '}<b>${STRING_NAMES[s]}</b> string?`,
      answer: pcName(pc),
      wrong: [pcName(pc + 1), pcName(pc - 1), pcName(pc + 2), pcName(pc - 2)],
      explain: `Count up from the open string (${pcName(TUNING[s])}), one half step per fret. Fret 5 and fret 7 are good landmarks.`,
      onAnswer: () => A().playNote(TUNING[s] + f),
    });
  };

  // ---- Intervals -----------------------------------------------------------------

  const IVLS = ['b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];
  const full = (iv) => T().parseInterval(iv).fullName;
  const semis = (iv) => T().parseInterval(iv).semitones;
  const EASY_KEYS = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb'];

  G.ivlCircle = () => {
    const root = pick(EASY_KEYS);
    const iv = pick(IVLS);
    const set = T().buildSet(root, ['1', iv]);
    const i = IVLS.indexOf(iv);
    return choice({
      prompt: `What is the interval from <b>${kn(root)}</b> up to <b>${nm(set.notes[1].note)}</b>?`,
      visual: { type: 'circle', set, hideIntervals: true, center: { title: '?' } },
      reveal: { type: 'circle', set },
      answer: full(iv),
      wrong: [IVLS[i - 1], IVLS[i + 1], IVLS[i - 2], IVLS[i + 2]].filter(Boolean).map(full),
      explain: `Count the steps clockwise from the root: ${semis(iv)} half steps make a ${full(iv).toLowerCase()} (${T().intervalLabel(iv)}).`,
      onShow: () => A().playSequence(midiNotes(root, ['1', iv])),
    });
  };

  G.ivlSemis = () => {
    const iv = pick(['b2', '2', 'b3', '3', '4', '5', '6', 'b7', '7']);
    const n = semis(iv);
    return choice({
      prompt: `How many half steps are in a <b>${full(iv).toLowerCase()}</b>?`,
      answer: String(n),
      wrong: [n - 1, n + 1, n - 2, n + 2].filter((x) => x > 0).map(String),
      explain: `A ${full(iv).toLowerCase()} (${T().intervalLabel(iv)}) is ${n} half steps: on the circle, ${n} positions clockwise from the root.`,
    });
  };

  const EAR_IVL = {
    1: ['Minor 2nd', 'tense, like the "Jaws" theme'],
    2: ['Major 2nd', 'the first step of "Happy Birthday" ("hap-py BIRTH-day")'],
    3: ['Minor 3rd', 'darker: the start of "Greensleeves"'],
    4: ['Major 3rd', 'bright: "Oh when the Saints"'],
    5: ['Perfect 4th', '"Here Comes the Bride"'],
    6: ['Tritone', 'very tense: the start of "The Simpsons" theme'],
    7: ['Perfect 5th', 'open and strong: the "Star Wars" theme, or a power chord'],
    8: ['Minor 6th', 'wide and a little sad'],
    9: ['Major 6th', '"My Bonnie Lies over the Ocean"'],
    10: ['Minor 7th', '"Somewhere" from West Side Story'],
    11: ['Major 7th', 'almost an octave, very bright and tense'],
    12: ['Octave', 'the same note, higher: "Somewhere over the Rainbow"'],
  };

  G.earIvl = (pool) => () => {
    const n = pick(pool);
    const base = randInt(48, 57);
    const listen = () => A().playSequence([base, base + n, [base, base + n]], { stepTime: 0.6 });
    return choice({
      prompt: 'Listen: which interval is it?',
      listen,
      answer: EAR_IVL[n][0],
      wrong: pool.map((x) => EAR_IVL[x][0]),
      explain: `${EAR_IVL[n][0]} (${n} half steps): ${EAR_IVL[n][1]}.`,
    });
  };

  // ---- Scales ---------------------------------------------------------------------

  /** Build a set of notes on the circle. */
  G.build = (keys, items) => () => {
    const root = pick(keys);
    const it = pick(items); // { ivls, label, explain }
    const set = T().buildSet(root, it.ivls);
    return {
      kind: 'build',
      prompt: `Build <b>${kn(root)} ${it.label}</b> on the circle: click its notes, then check.`,
      root,
      target: set.notes.map((n) => n.position),
      reveal: { type: 'circle', set },
      explain: it.explain(set),
      onAnswer: () => A().playSequence(midiNotes(root, it.ivls), { stepTime: 0.22 }),
    };
  };

  const steps = (set) => T().stepPattern(set).join(' ');
  G.SCALE_ITEMS = {
    major: { ivls: scaleIvls('major'), label: 'major', explain: (s) => `Major scale: ${steps(s)} (W = whole step, H = half step).` },
    minor: { ivls: scaleIvls('aeolian'), label: 'natural minor', explain: (s) => `Natural minor: ${steps(s)}.` },
    harmonic: { ivls: scaleIvls('harmonic-minor'), label: 'harmonic minor', explain: (s) => `Harmonic minor: natural minor with a raised 7th (${steps(s)}).` },
  };

  G.majorSteps = () => choice({
    prompt: 'Which pattern is the <b>major scale</b>?',
    answer: 'W W H W W W H',
    wrong: ['W H W W H W W', 'W W W H W W H', 'H W W W H W W', 'W W H W W H W'],
    explain: 'Whole, whole, half, whole, whole, whole, half. The half steps are between notes 3–4 and 7–8.',
  });

  G.majorHalfSteps = () => choice({
    prompt: 'In the major scale, between which notes are the <b>half steps</b>?',
    answer: '3–4 and 7–8',
    wrong: ['2–3 and 6–7', '4–5 and 7–8', '1–2 and 5–6', '3–4 and 6–7'],
    explain: 'In C major these are E–F and B–C: the two pairs of white keys with no black key between them.',
  });

  /** "What is note N of KEY <scale>?" */
  G.degreeInKey = (keys, scaleId, label) => () => {
    const key = pick(keys);
    const ns = notesOf(key, scaleIvls(scaleId));
    const d = randInt(1, 6);
    const note = ns[d].note;
    const alt = (a) => nm({ letter: note.letter, acc: note.acc + a });
    return choice({
      prompt: `What is note <b>${d + 1}</b> of <b>${kn(key)} ${label}</b>?`,
      answer: nm(note),
      wrong: [alt(note.acc > 0 ? -1 : 1), alt(note.acc < 0 ? 1 : -1), nm(ns[d - 1].note), ns[d + 1] ? nm(ns[d + 1].note) : alt(2)],
      explain: `${kn(key)} ${label}: ${ns.map((n) => nm(n.note)).join(' ')}. Each letter is used once.`,
    });
  };

  G.earScales = (ids, names) => () => {
    const i = randInt(0, ids.length - 1);
    const midis = midiNotes(pick(['C', 'D', 'E', 'F', 'G', 'A']), scaleIvls(ids[i]));
    return choice({
      prompt: 'Listen: which scale is it?',
      listen: () => playScaleUp(midis),
      answer: names[i],
      wrong: names,
      explain: `It was the ${names[i].toLowerCase()} scale. ${T().scaleById(ids[i]).mood}`,
    });
  };

  G.relativeMinor = () => {
    const F = FIFTHS;
    const i = pick([0, 1, 2, 3, 4, 9, 10, 11]);
    return choice({
      prompt: `What is the relative minor of <b>${kn(F.major[i])} major</b>?`,
      answer: `${kn(F.minor[i])} minor`,
      wrong: [`${kn(F.major[i])} minor`, `${kn(F.minor[mod(i + 1, 12)])} minor`, `${kn(F.minor[mod(i - 1, 12)])} minor`],
      explain: `Start on note 6 of ${kn(F.major[i])} major: ${kn(F.minor[i])}. Both scales use exactly the same notes.`,
    });
  };

  G.raisedNote = () => {
    const root = pick(['A', 'E', 'D', 'B', 'G', 'C']);
    const harm = notesOf(root, scaleIvls('harmonic-minor'));
    const nat = notesOf(root, scaleIvls('aeolian'));
    return choice({
      prompt: `<b>${kn(root)} harmonic minor</b> raises one note of ${kn(root)} natural minor. Which note does it become?`,
      answer: nm(harm[6].note),
      wrong: [nm(nat[6].note), nm({ ...harm[5].note, acc: harm[5].note.acc + 1 }), nm(harm[5].note), nm({ ...nat[2].note, acc: nat[2].note.acc + 1 })],
      explain: `The 7th note goes up a half step: ${nm(nat[6].note)} → ${nm(harm[6].note)}. It now leads strongly back to the root.`,
    });
  };

  // ---- Modes --------------------------------------------------------------------------

  // Circle of fifths; the minor key on the same spoke is the relative minor.
  const FIFTHS = {
    major: ['C', 'G', 'D', 'A', 'E', 'B', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F'],
    minor: ['A', 'E', 'B', 'F#', 'C#', 'G#', 'Eb', 'Bb', 'F', 'C', 'G', 'D'],
  };

  const MODES = ['major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'];
  const MODE_NAMES = ['Ionian (major)', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Aeolian (minor)', 'Locrian'];

  G.modeParent = () => {
    const parent = pick(['C', 'G', 'D', 'F', 'Bb', 'A']);
    const m = randInt(1, 6);
    const root = notesOf(parent, scaleIvls('major'))[m].note;
    const F = FIFTHS.major;
    const i = F.indexOf(parent);
    return choice({
      prompt: `<b>${nm(root)} ${MODE_NAMES[m]}</b> uses the same notes as which major scale?`,
      answer: `${kn(parent)} major`,
      wrong: [`${nm(root)} major`, `${kn(F[mod(i + 1, 12)])} major`, `${kn(F[mod(i - 1, 12)])} major`],
      explain: `${MODE_NAMES[m]} starts on note ${m + 1} of a major scale. ${nm(root)} is note ${m + 1} of ${kn(parent)} major.`,
    });
  };

  G.modeDegree = () => {
    const m = randInt(0, 6);
    return choice({
      prompt: `Which mode starts on note <b>${m + 1}</b> of the major scale?`,
      answer: MODE_NAMES[m],
      wrong: MODE_NAMES,
      explain: 'In order from note 1: Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian ("I Don\'t Particularly Like Modes A Lot").',
    });
  };

  G.modeColor = () => {
    const facts = [
      ['a major scale with a raised 4th (♯4)', 3],
      ['a major scale with a lowered 7th (♭7)', 4],
      ['a minor scale with a major 6th', 1],
      ['a minor scale with a lowered 2nd (♭2)', 2],
      ['the only mode with a diminished 5th (♭5)', 6],
    ];
    const [text, m] = pick(facts);
    return choice({
      prompt: `Which mode is ${text}?`,
      answer: MODE_NAMES[m],
      wrong: MODE_NAMES,
      explain: `${MODE_NAMES[m]}: ${T().scaleById(MODES[m]).mood}`,
    });
  };

  G.earModes = (ms) => () => {
    const m = pick(ms);
    const midis = midiNotes(pick(['C', 'D', 'E', 'G']), scaleIvls(MODES[m]));
    return choice({
      prompt: 'Listen: which mode is it?',
      listen: () => playScaleUp(midis),
      answer: MODE_NAMES[m],
      wrong: ms.map((x) => MODE_NAMES[x]),
      explain: `${MODE_NAMES[m]}: ${T().scaleById(MODES[m]).mood}`,
    });
  };

  // ---- Chords ---------------------------------------------------------------------------

  const chordLabel = (root, id) => `${nm(root)} ${chord(id).name.toLowerCase()}`;
  G.CHORD_ITEMS = (ids) => ids.map((id) => ({
    ivls: chord(id).intervals,
    label: chord(id).name.toLowerCase(),
    explain: (s) => `${chord(id).name}: ${s.notes.map((n) => T().intervalLabel(n.interval.name)).join(' ')}, stacked as ${T().chordStack(s).join(' + ')}.`,
  }));

  G.chordFromStack = () => {
    const facts = { maj: 'a major 3rd, then a minor 3rd (4 + 3 half steps)', min: 'a minor 3rd, then a major 3rd (3 + 4)', dim: 'two minor 3rds (3 + 3)', aug: 'two major 3rds (4 + 4)' };
    const id = pick(Object.keys(facts));
    return choice({
      prompt: `Which triad is built from <b>${facts[id]}</b>?`,
      answer: chord(id).name,
      wrong: Object.keys(facts).map((k) => chord(k).name),
      explain: `${chord(id).name}: ${chord(id).mood}`,
    });
  };

  G.chordFromNotes = (ids, keys) => () => {
    const key = pick(keys);
    const id = pick(ids);
    const ns = notesOf(key, chord(id).intervals);
    const root = T().parseNote(key);
    const others = ids.length >= 4 ? ids : [...ids, ...['maj', 'min', 'dim', 'aug'].filter((x) => !ids.includes(x))];
    return choice({
      prompt: `Which chord has the notes <b>${ns.map((n) => nm(n.note)).join(' – ')}</b>?`,
      answer: chordLabel(root, id),
      wrong: [...others.map((x) => chordLabel(root, x)), chordLabel(ns[1].note, id)],
      explain: `The lowest note in thirds is the root (${nm(root)}); the intervals ${ns.map((n) => T().intervalLabel(n.interval.name)).join(' ')} make it ${chord(id).name.toLowerCase()}.`,
      onAnswer: () => A().playChord(midiNotes(key, chord(id).intervals)),
    });
  };

  G.earChord = (ids) => () => {
    const id = pick(ids);
    const midis = midiNotes(pick(['C', 'D', 'E', 'F', 'G', 'A']), chord(id).intervals);
    return choice({
      prompt: 'Listen: which kind of chord is it?',
      listen: () => A().playSequence([...midis, midis], { stepTime: 0.4 }),
      answer: chord(id).name,
      wrong: ids.map((x) => chord(x).name),
      explain: `${chord(id).name}: ${chord(id).mood}`,
    });
  };

  const DIATONIC = [['I', ''], ['ii', 'm'], ['iii', 'm'], ['IV', ''], ['V', ''], ['vi', 'm'], ['vii°', 'dim']];

  G.chordOnDegree = () => {
    const key = pick(['C', 'G', 'D', 'A', 'F', 'Bb', 'E']);
    const ns = notesOf(key, scaleIvls('major'));
    const d = randInt(0, 6);
    const name = (i, q) => nm(ns[i].note) + q;
    return choice({
      prompt: `In <b>${kn(key)} major</b>, which chord is built on note ${d + 1} (<b>${DIATONIC[d][0]}</b>)?`,
      answer: name(d, DIATONIC[d][1]),
      wrong: ['', 'm', 'dim'].map((q) => name(d, q)).concat([name(mod(d + 1, 7), DIATONIC[mod(d + 1, 7)][1])]),
      explain: `Chords of ${kn(key)} major: ${ns.map((n, i) => nm(n.note) + DIATONIC[i][1]).join(' · ')}. Pattern: major, minor, minor, major, major, minor, diminished.`,
    });
  };

  G.degreeQuality = () => {
    const d = randInt(0, 6);
    const q = { '': 'Major', m: 'Minor', dim: 'Diminished' }[DIATONIC[d][1]];
    return choice({
      prompt: `In any major key, what kind of chord is built on note <b>${d + 1}</b> (${DIATONIC[d][0]})?`,
      answer: q,
      wrong: ['Major', 'Minor', 'Diminished', 'Augmented'],
      explain: 'I, IV and V are major; ii, iii and vi are minor; vii° is diminished. Upper case = major, lower case = minor.',
    });
  };

  // ---- Rhythm -----------------------------------------------------------------------------

  G.countBeats = () => {
    const beats = pick([2, 3, 4, 5]);
    return choice({
      prompt: 'Listen: how many beats are in each bar? The first beat of each bar is higher.',
      listen: () => clicks(3, beats, 120),
      answer: String(beats),
      wrong: ['2', '3', '4', '5'],
      explain: `${beats} beats per bar, like ${beats}/4. Count along: the high click is always "1".`,
    });
  };

  G.sigFact = () => {
    const [sig, q, a, wrong] = pick([
      ['2/4', 'beats', '2', ['3', '4', '6']],
      ['3/4', 'beats', '3', ['2', '4', '6']],
      ['4/4', 'beats', '4', ['2', '3', '8']],
      ['5/4', 'beats', '5', ['4', '3', '6']],
      ['6/8', 'eighth notes', '6', ['3', '8', '2']],
    ]);
    return choice({
      prompt: `How many <b>${q}</b> are in a bar of <b>${sig}</b>?`,
      answer: a,
      wrong,
      explain: `The top number is how many, the bottom number is which note value (4 = quarter notes, 8 = eighth notes). ${sig === '6/8' ? '6/8 is felt as 2 groups of 3.' : ''}`,
    });
  };

  const SUBS = { 2: ['Eighth notes (2 per beat)', '1 & 2 &'], 3: ['Triplets (3 per beat)', '1 trip let'], 4: ['Sixteenth notes (4 per beat)', '1 e & a'] };

  G.earSub = () => {
    const sub = pick([2, 3, 4]);
    return choice({
      prompt: 'Listen: how is each beat split?',
      listen: () => clicks(2, 4, 75, sub),
      answer: SUBS[sub][0],
      wrong: [2, 3, 4].map((x) => SUBS[x][0]),
      explain: `${SUBS[sub][0]}, counted "${SUBS[sub][1]}".`,
    });
  };

  G.countWords = () => {
    const sub = pick([2, 3, 4]);
    return choice({
      prompt: `How do you count <b>${SUBS[sub][0].split(' (')[0].toLowerCase()}</b>?`,
      answer: SUBS[sub][1],
      wrong: [2, 3, 4].map((x) => SUBS[x][1]),
      explain: 'Eighths: "1 & 2 &", triplets: "1 trip let", sixteenths: "1 e & a".',
    });
  };

  G.TAPS = [
    { name: 'Quarter notes', steps: 4, hits: [0, 1, 2, 3] },
    { name: 'Beats 2 and 4', steps: 4, hits: [1, 3] },
    { name: 'Eighth notes', steps: 8, hits: [0, 1, 2, 3, 4, 5, 6, 7] },
    { name: '1, 2 &, 3, 4', steps: 8, hits: [0, 2, 3, 4, 6] },
    { name: '1 &, 3 &', steps: 8, hits: [0, 1, 4, 5] },
    { name: 'Offbeats', steps: 8, hits: [1, 3, 5, 7] },
    { name: 'Tresillo', steps: 8, hits: [0, 3, 6] },
    { name: '1, 2 &, &', steps: 8, hits: [0, 2, 3, 5] },
  ];

  G.tap = (names) => () => {
    const p = pick(G.TAPS.filter((x) => names.includes(x.name)));
    return {
      kind: 'tap',
      prompt: `Tap this rhythm: <b>${p.name}</b>. Listen first, then press Tap and play along after the 4 count-in clicks.`,
      pattern: { beats: 4, bpm: 80, ...p },
      explain: 'Keep counting the beats in your head ("1 & 2 & 3 & 4 &") and tap exactly on the dots.',
    };
  };

  // ---- Find the root ----------------------------------------------------------------------

  G.findRoot = (minor) => () => {
    const pc = randInt(0, 11);
    const b = T().midiAtOrAbove(pc, 50);
    const third = minor ? 3 : 4;
    const prog = [[b, b + third, b + 7], [b + 5, b + 9 - (minor ? 1 : 0), b + 12], [b + 7, b + 11, b + 14], [b - 12, b, b + third, b + 7]];
    const opts = [0, 5, 7, pick([2, 9])].map((i) => ({ label: pcName(pc + i), value: pcName(pc + i), preview: T().midiAtOrAbove(mod(pc + i, 12), 48) }));
    return {
      kind: 'choice',
      prompt: `Listen to the chords, then find the <b>root</b>: the note that feels like "home". Use ▶ to compare each note with what you heard.`,
      listen: () => A().playSequence(prog, { stepTime: 0.9 }),
      answer: pcName(pc),
      options: shuffle(opts),
      explain: `The root is ${pcName(pc)}: the progression ${minor ? 'i – iv – V – i' : 'I – IV – V – I'} starts and ends on it.`,
    };
  };

  S.EX = G;
  S.exUtil = { shuffle, pick, pcName, kn, nm, keyStr };
})(window.Scales);
