// The Learn path: units, each with short lessons. A lesson is a short
// explanation followed by random exercises (see exercises.js).
window.Scales = window.Scales || {};

(function (S) {
  'use strict';

  const G = S.EX;
  const tool = (href, name) => `<a href="${href}">${name}</a>`;

  S.UNITS = [
    {
      title: 'Notes & the fretboard', desc: 'Note names, sharps and flats, finding notes on the guitar.',
      lessons: [
        {
          id: 'notes-1', title: 'The 12 notes',
          intro: `<p>Music uses <b>12 notes</b>. Seven of them have letter names: <b>C D E F G A B</b>.</p>
            <p>Between most letters there is one more note, named with a <b>sharp ♯</b> (a half step higher) or a <b>flat ♭</b> (a half step lower). C♯ and D♭ are the same note.</p>
            <p>The smallest step between two notes is a <b>half step</b>: one fret on the guitar. <b>E–F</b> and <b>B–C</b> have no note between them.</p>`,
          gens: [G.halfStep, G.sameNote, G.noGap],
        },
        {
          id: 'notes-2', title: 'Low E and A strings',
          intro: `<p>The strings, from the thickest: <b>E A D G B E</b>. Each fret raises the note by a half step, and fret 12 is the open note again, one octave higher.</p>
            <p>The two lowest strings are the most useful: the roots of most chord shapes are on them. Landmarks: on the low E string, fret 3 is G, fret 5 is A, fret 7 is B.</p>
            <p>The fretboard beside the ${tool('#/explore/scales', 'Scales circle')} shows where each note of a scale is.</p>`,
          gens: [G.fretFind([5, 4], true), G.fretName([5, 4])],
        },
        {
          id: 'notes-3', title: 'Notes all over the neck',
          intro: `<p>Every note appears on every string. A good trick: the same note is often found <b>2 strings higher and 2 frets higher</b> (an octave).</p>
            <p>Now sharps and flats are included too.</p>`,
          gens: [G.fretFind(null, false), G.fretFind([3, 2, 1, 0], false)],
        },
      ],
    },
    {
      title: 'Intervals', desc: 'See, hear and name the distance between two notes.',
      lessons: [
        {
          id: 'ivl-1', title: 'Intervals on the circle',
          intro: `<p>An <b>interval</b> is the distance between two notes, counted in half steps.</p>
            <p>On the circle the root is at the top, and each position clockwise is one half step. 3 half steps make a <b>minor 3rd (♭3)</b>, 4 a <b>major 3rd (3)</b>, 7 a <b>perfect 5th (5)</b>…</p>
            <p>Explore them on the ${tool('#/explore/scales', 'Scales circle')}.</p>`,
          gens: [G.ivlCircle, G.ivlSemis],
        },
        {
          id: 'ivl-2', title: 'Hear 3rds, 5ths and octaves',
          intro: `<p>Now with your ears. Each question plays two notes one after the other, then together.</p>
            <p>The <b>major 3rd</b> sounds bright, the <b>minor 3rd</b> darker, the <b>5th</b> open and strong, and the <b>octave</b> is the same note, higher.</p>`,
          gens: [G.earIvl([3, 4, 7, 12])],
        },
        {
          id: 'ivl-3', title: 'Hear more intervals',
          intro: `<p>Add the <b>2nd</b>, the <b>4th</b> and the <b>6th</b>. Linking each interval to a song you know is the fastest way to remember it: the explanations give you one for each.</p>`,
          gens: [G.earIvl([2, 3, 4, 5, 7, 9, 12])],
        },
      ],
    },
    {
      title: 'The major scale', desc: 'The W W H W W W H pattern, on the circle and the fretboard.',
      lessons: [
        {
          id: 'maj-1', title: 'The major scale pattern',
          intro: `<p>The major scale is 7 notes built with the pattern <b>W W H W W W H</b> (W = whole step, 2 half steps; H = half step).</p>
            <p>From C, it gives the white keys: C D E F G A B. On the circle: positions 0, 2, 4, 5, 7, 9, 11.</p>`,
          gens: [G.majorSteps, G.majorHalfSteps, G.build(['C', 'G', 'F', 'D'], [G.SCALE_ITEMS.major])],
        },
        {
          id: 'maj-2', title: 'Major scales in every key',
          intro: `<p>Start the same pattern on any note and you get a major scale in that key. To keep it, some notes need sharps or flats: G major has F♯, F major has B♭.</p>
            <p>Each letter is used exactly once, so in D major you write F♯, not G♭.</p>`,
          gens: [G.degreeInKey(['G', 'D', 'A', 'E', 'F', 'Bb', 'Eb'], 'major', 'major'), G.build(['A', 'E', 'Bb', 'Eb', 'B'], [G.SCALE_ITEMS.major])],
        },
        {
          id: 'maj-3', title: 'Hear major and minor',
          intro: `<p>Major scales sound bright and stable. Minor scales sound darker. Listen and choose.</p>`,
          gens: [G.earScales(['major', 'aeolian'], ['Major', 'Natural minor'])],
        },
      ],
    },
    {
      title: 'Minor scales', desc: 'Natural, harmonic and melodic minor.',
      lessons: [
        {
          id: 'min-1', title: 'The natural minor scale',
          intro: `<p>The natural minor scale follows <b>W H W W H W W</b>. Compared with major, notes 3, 6 and 7 are lowered: ♭3, ♭6, ♭7.</p>
            <p>Every major key has a <b>relative minor</b> that uses the same notes: start on note 6. C major → A minor.</p>`,
          gens: [G.relativeMinor, G.build(['A', 'E', 'D', 'B', 'G', 'C'], [G.SCALE_ITEMS.minor]), G.degreeInKey(['A', 'E', 'D', 'G', 'C'], 'aeolian', 'minor')],
        },
        {
          id: 'min-2', title: 'Harmonic and melodic minor',
          intro: `<p><b>Harmonic minor</b> raises the 7th note of natural minor: it pulls strongly back to the root and sounds a bit exotic.</p>
            <p><b>Melodic minor</b> raises both the 6th and the 7th: minor at the bottom, major at the top.</p>`,
          gens: [G.raisedNote, G.build(['A', 'E', 'D'], [G.SCALE_ITEMS.harmonic]), G.earScales(['aeolian', 'harmonic-minor', 'melodic-minor'], ['Natural minor', 'Harmonic minor', 'Melodic minor'])],
        },
      ],
    },
    {
      title: 'Modes', desc: 'Seven colours from one scale: Dorian, Lydian, Mixolydian…',
      lessons: [
        {
          id: 'mode-1', title: 'Modes of the major scale',
          intro: `<p>Play the notes of C major but start and end on D: you get <b>D Dorian</b>. Each note of the major scale gives a mode:</p>
            <p><b>1</b> Ionian (major) · <b>2</b> Dorian · <b>3</b> Phrygian · <b>4</b> Lydian · <b>5</b> Mixolydian · <b>6</b> Aeolian (minor) · <b>7</b> Locrian.</p>
            <p>Each mode has its own colour: Lydian is a major scale with ♯4, Mixolydian a major scale with ♭7, Dorian a minor scale with a major 6th…</p>`,
          gens: [G.modeDegree, G.modeParent, G.modeColor],
        },
        {
          id: 'mode-2', title: 'Hear the modes',
          intro: `<p>Listen for the "colour" note: the ♯4 of Lydian floats, the ♭7 of Mixolydian sounds bluesy, the major 6th of Dorian lightens the minor, the ♭2 of Phrygian sounds Spanish.</p>`,
          gens: [G.earModes([0, 3, 4]), G.earModes([5, 1, 2])],
        },
      ],
    },
    {
      title: 'Triads', desc: 'Major, minor, diminished and augmented chords.',
      lessons: [
        {
          id: 'tri-1', title: 'Building triads',
          intro: `<p>A <b>triad</b> is 3 notes: a root, a 3rd and a 5th, stacked in thirds.</p>
            <p><b>Major</b> = 1 3 5 (4 + 3 half steps). <b>Minor</b> = 1 ♭3 5 (3 + 4). Only the 3rd changes.</p>
            <p>See them on the ${tool('#/explore/chords', 'Chords circle')}.</p>`,
          gens: [G.build(['C', 'G', 'D', 'A', 'E', 'F'], G.CHORD_ITEMS(['maj', 'min'])), G.chordFromNotes(['maj', 'min'], ['C', 'G', 'D', 'A', 'E', 'F', 'Bb'])],
        },
        {
          id: 'tri-2', title: 'Hear major and minor chords',
          intro: `<p>Major chords sound bright and happy, minor chords darker and sadder. Each chord is played note by note, then all together.</p>`,
          gens: [G.earChord(['maj', 'min'])],
        },
        {
          id: 'tri-3', title: 'Diminished and augmented',
          intro: `<p><b>Diminished</b> = 1 ♭3 ♭5: two minor 3rds, tense and unstable. <b>Augmented</b> = 1 3 ♯5: two major 3rds, dreamy and suspended.</p>`,
          gens: [G.chordFromStack, G.build(['C', 'D', 'E', 'G', 'A'], G.CHORD_ITEMS(['dim', 'aug'])), G.earChord(['maj', 'min', 'dim', 'aug'])],
        },
      ],
    },
    {
      title: '7th chords & chords in a key', desc: 'Richer chords and how they come from scales.',
      lessons: [
        {
          id: 'sev-1', title: '7th chords',
          intro: `<p>Add a 7th to a triad to get a 7th chord:</p>
            <p><b>maj7</b> = 1 3 5 7 (soft, jazzy) · <b>7</b> = 1 3 5 ♭7 (bluesy, wants to move) · <b>m7</b> = 1 ♭3 5 ♭7 (smooth) · <b>m7♭5</b> = 1 ♭3 ♭5 ♭7 (dark).</p>`,
          gens: [G.chordFromNotes(['maj7', 'dom7', 'min7', 'm7b5'], ['C', 'G', 'D', 'F', 'A']), G.build(['C', 'G', 'D', 'F'], G.CHORD_ITEMS(['maj7', 'dom7', 'min7'])), G.earChord(['maj7', 'dom7', 'min7'])],
        },
        {
          id: 'sev-2', title: 'Chords in a key',
          intro: `<p>Build a triad on each note of a major scale, using only notes of that scale. You always get the same pattern:</p>
            <p><b>I</b> major · <b>ii</b> minor · <b>iii</b> minor · <b>IV</b> major · <b>V</b> major · <b>vi</b> minor · <b>vii°</b> diminished.</p>
            <p>In C major: C · Dm · Em · F · G · Am · B dim. Most pop songs use I, IV, V and vi.</p>`,
          gens: [G.degreeQuality, G.chordOnDegree],
        },
      ],
    },
    {
      title: 'Rhythm', desc: 'Beats, subdivisions, time signatures and grooves.',
      lessons: [
        {
          id: 'rhy-1', title: 'Beats and bars',
          intro: `<p>Music has a steady pulse: the <b>beat</b>. Beats are grouped into <b>bars</b>, and the first beat of each bar is the strongest.</p>
            <p>The <b>time signature</b> tells you how many: 4/4 = 4 beats, 3/4 = 3 beats (a waltz). Try them on the ${tool('#/explore/rhythm', 'Rhythm')} circle.</p>`,
          gens: [G.countBeats, G.sigFact],
        },
        {
          id: 'rhy-2', title: 'Subdivisions',
          intro: `<p>Each beat can be split: in 2 (<b>eighth notes</b>, "1 &"), in 3 (<b>triplets</b>, "1 trip let") or in 4 (<b>sixteenth notes</b>, "1 e & a").</p>`,
          gens: [G.earSub, G.countWords],
        },
        {
          id: 'rhy-3', title: 'Tap the rhythm',
          intro: `<p>Time to play! Each question shows a rhythm on the clock. Press <b>Listen</b> to hear it, then <b>Tap</b>: after 4 count-in clicks, tap the rhythm with the button or the <b>space bar</b>.</p>
            <p>You can build your own rhythms in the ${tool('#/explore/rhythm', 'Rhythm Builder')}.</p>`,
          count: 6,
          gens: [G.tap(['Quarter notes', 'Beats 2 and 4', 'Eighth notes', '1, 2 &, 3, 4']), G.tap(['1 &, 3 &', 'Offbeats', 'Tresillo', '1, 2 &, &'])],
        },
      ],
    },
    {
      title: 'Find the root', desc: 'Hear the root note of a song, helped by reference songs.',
      lessons: [
        {
          id: 'root-1', title: 'Find the root: major keys',
          intro: `<p>Every song has a <b>root</b>: the note where it feels at home and could end.</p>
            <p>Listen to the chords, then press ▶ next to each answer: the right note sounds calm and finished with the music, the others sound like they want to move.</p>`,
          gens: [G.findRoot(false)],
        },
        {
          id: 'root-2', title: 'Find the root: minor keys',
          intro: `<p>The same in minor keys. The progression is i – iv – V – i.</p>`,
          gens: [G.findRoot(true)],
        },
      ],
    },
  ];

  // Flat list, in order, with unit numbers.
  S.LESSONS = S.UNITS.flatMap((u, ui) => u.lessons.map((l) => ({ ...l, unit: ui, count: l.count || 8 })));
  S.lessonById = (id) => S.LESSONS.find((l) => l.id === id);

  /** Best stars (0-3) for a lesson. */
  S.lessonStars = (id) => (S.state.progress.lessons[id] || {}).stars || 0;
  /** True once every lesson of the path has at least one star. */
  S.pathCleared = () => S.LESSONS.every((l) => S.lessonStars(l.id) > 0);

  // ---- Review of mistakes (spaced repetition) ----------------------------------
  // Each wrong answer saves its skill (lesson + exercise generator). Review
  // asks a new question on that skill. Right in review: the skill comes back
  // later (after 1 day, then 3 days); after 3 right answers it is cleared.
  // A new mistake puts it back at the start.

  const DAY = 24 * 60 * 60 * 1000;
  const WAIT = [0, 1 * DAY, 3 * DAY];
  const items = () => S.state.progress.mistakes || {};
  const saveItems = (m) => S.setState({ progress: { ...S.state.progress, mistakes: m } });
  const valid = (key) => {
    const [lid, g] = key.split(':');
    const l = S.lessonById(lid);
    return l && l.gens[+g];
  };

  S.review = {
    keyOf: (src) => `${src.lesson}:${src.gen}`,

    miss(src) {
      if (!src) return;
      const m = { ...items() };
      const k = S.review.keyOf(src);
      m[k] = { box: 0, due: Date.now(), misses: ((m[k] || {}).misses || 0) + 1 };
      saveItems(m);
    },

    hit(src) {
      if (!src) return false;
      const m = { ...items() };
      const k = S.review.keyOf(src);
      if (!m[k]) return false;
      const box = m[k].box + 1;
      if (box >= 3) delete m[k];
      else m[k] = { ...m[k], box, due: Date.now() + WAIT[box] };
      saveItems(m);
      return box >= 3;
    },

    /** Skills due now, most missed first: [{ key, lesson, gen, ... }]. */
    due() {
      const now = Date.now();
      return Object.entries(items())
        .filter(([k, v]) => valid(k) && v.due <= now)
        .map(([k, v]) => ({ key: k, lesson: k.split(':')[0], gen: +k.split(':')[1], ...v }))
        .sort((a, b) => b.misses - a.misses || a.due - b.due);
    },

    /** Number of saved skills, and when the next one is due. */
    stats() {
      const all = Object.entries(items()).filter(([k]) => valid(k));
      const next = all.length ? Math.min(...all.map(([, v]) => v.due)) : null;
      return { total: all.length, next };
    },
  };

  /** A lesson is open when the one before it has at least 1 star. */
  S.lessonOpen = (id) => {
    const i = S.LESSONS.findIndex((l) => l.id === id);
    return i === 0 || (i > 0 && S.lessonStars(S.LESSONS[i - 1].id) > 0);
  };
})(window.Scales);
