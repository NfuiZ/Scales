# Roadmap

## Phase 0: Project setup
- [x] Git repository
- [x] README and roadmap
- [ ] App shell: home screen with **Learn** and **Explore**, navigation, a dark "game" theme

## Phase 1: Music core
- [ ] Music theory engine: notes, intervals, scales, modes, chords (with correct note spelling: C♯ vs D♭)
- [ ] Audio engine: plucked-guitar synthesis, single notes, scales, chords (strummed and arpeggiated)
- [ ] Precise timing scheduler (shared by the metronome and the rhythms)

## Phase 2: Explore (free tools)
- [ ] **Scale and mode circle**: root at the top, highlighted notes, interval labels, click a note to hear it, play the whole scale
  - Major, natural / harmonic / melodic minor, the 7 modes, pentatonics, blues
- [ ] **Chord circle**: triads, 7th chords, sus, add9…; chord tones joined on the circle; strum or play each note on its own
- [ ] **Guitar fretboard**: standard tuning, shows the selected scale or chord, click a fret to hear it, root note highlighted
- [ ] **Rhythm clock**: a circle split into beats and subdivisions, an animated hand, hits that light up and sound
  - Examples: 4/4, 3/4, 6/8, swing, shuffle, tresillo, son clave, bossa nova, 5/4, 7/8
- [ ] **Metronome**: BPM, time signature, accent on beat 1, subdivisions, tap tempo
- [ ] **Root note reference songs**: a well-known song for each of the 12 major and 12 minor keys, with a root drone to compare against (keys checked and easy to edit)

## Phase 3: Learn (guided path)
- [ ] Learning path screen (a map of units and lessons, with locked and unlocked states)
- [ ] Lesson player: a short explanation, then 5 to 10 exercises, then results
- [ ] Progression: XP, stars, levels, daily streak, badges, saved locally
- [ ] Review mode (spaced repetition of mistakes)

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
- [ ] Multiple choice (name the interval, scale or chord)
- [ ] Build it on the circle (click the notes of a scale or chord)
- [ ] Find it on the fretboard
- [ ] Ear training (hear it, then identify it)
- [ ] Tap the rhythm (scored on timing accuracy)
- [ ] Find the root (a drone and a reference song)

## Phase 4: Polish and release
- [ ] Animations, sound effects, and feedback for correct and wrong answers
- [ ] Settings: note names (C D E / Do Ré Mi), left-handed fretboard, volume, sound
- [ ] Windows desktop app (`.exe`) with Tauri
- [ ] Release a free version (GitHub Releases, itch.io)

## Ideas for later
- Real guitar samples
- Microphone input (play a note on your guitar and have it detected)
- Alternate tunings
- Circle of fifths view
- Chord progressions and backing tracks
- Languages: English and French
