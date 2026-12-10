# Roadmap

## Phase 0: Project setup
- [x] Git repository
- [x] README and roadmap
- [x] App shell: a home screen that is one big circle (each slice opens a tool, the centre opens **Learn**)
- [x] Clean, smooth design with pastel colours; notes coloured by degree (1 to 7), checked for colour-blind contrast
- [x] Scales and chords: circle with the fretboard beside it (vertical, like a chord diagram)

## Phase 1: Music core
- [x] Music theory engine: notes, intervals, scales, modes, chords (with correct note spelling: C♯ vs D♭)
- [x] Audio engine: plucked-guitar synthesis, single notes, scales, chords (strummed and arpeggiated)
- [x] Precise timing scheduler (shared by the metronome and the rhythms)
- [x] Synthesized drum sounds (kick, snare, hi-hat, clave, tom, cowbell, shaker) and metronome clicks

## Phase 2: Explore (free tools)
- [x] **Scale and mode circle**: root at the top, highlighted notes, interval labels, click a note to hear it, play the whole scale
  - Major, natural / harmonic / melodic minor, the 7 modes, pentatonics, blues
- [x] **Chord circle**: triads, 7th chords, sus, add9…; chord tones on the circle, coloured by degree; strum or play each note on its own
- [x] **Guitar fretboard** beside the scale and chord circles: standard tuning, click a fret to hear it (the separate Fretboard screen was removed)
- [x] **Rhythm builder**: a clock where one turn is one bar; up to 4 rings, each a sound with its own number of steps (polyrhythms); click a dot to add a hit, an accent, or remove it; beats per bar, tempo, mute; save your own rhythms
  - Starting points: 4/4, 3/4, 6/8, 5/4, 7/8, rock beat, shuffle, tresillo, son clave, bossa nova, 6/8 bell, polyrhythms 3:2, 4:3, 5:4 and 3:2:4, or an empty bar
- [x] **Metronome**: BPM, time signature, accent on beat 1, subdivisions, tap tempo, tempo names (Andante, Allegro…)
- [x] **Music genres**: 23 genres (blues, flamenco, swing, bossa nova, salsa, reggaeton, rock, metal, funk, reggae, afrobeat, house, techno, drum and bass, trap…) with origin, era, tempo range, meter and feel, a playable groove, instruments, harmony, scales and artists
- [x] **Ear memory** (was Root note songs): "Test your memory" quiz (hear a key, find it on the circle); a well-known piece for each of the 12 major and 12 minor keys, picked on a circle of fifths (with relative minors and key signatures); root drone, root note, chord and scale to compare against; list easy to edit in `js/songs.js`

## Phase 3: Learn (guided path)
- [x] Learning path screen: 9 units, 23 lessons, locked until the lesson before earns a star
- [x] Lesson player: a short explanation, then 6 to 8 random exercises with feedback, then results (keyboard: 1-4, Enter, Space)
- [x] Progression: XP (5 per right answer, 10 per new star), 1 to 3 stars per lesson, levels, saved locally
- [ ] Badges
- [x] Review mode: every mistake saves its skill; review asks new questions on it and spaces them out (now, 1 day, 3 days)

### Units
1. Notes and the fretboard
2. Intervals (see, hear, name)
3. The major scale
4. Minor scales
5. Modes
6. Triads
7. 7th chords and chords in a key
8. Rhythm: beats, subdivisions, time signatures, grooves
9. Find the root of a song

### Exercise types
- [x] Multiple choice (name the interval, scale or chord)
- [x] Build it on the circle (click the notes of a scale or chord)
- [x] Find it on the fretboard
- [x] Ear training (hear it, then identify it): intervals, scales, modes, chords, beats, subdivisions
- [x] Tap the rhythm (scored on timing accuracy)
- [x] Find the root (hear a chord progression, compare with drones)

## Phase 4: Polish and release
- [ ] Animations, sound effects, and feedback for correct and wrong answers
- [x] Note names: C D E / Do Ré Mi toggle, and a volume slider
- [ ] Settings: left-handed fretboard, sound choice
- [ ] Windows desktop app (`.exe`) with Tauri
- [ ] Release a free version (GitHub Releases, itch.io)

## Ideas for later
- Real guitar samples
- Microphone input (play a note on your guitar and have it detected)
- Alternate tunings
- Circle of fifths view
- Chord progressions and backing tracks
- Languages: English and French
