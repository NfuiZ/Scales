# Scales

A free app for learning **music theory and guitar**, with game-style progression.

Scales shows music on **circles**. The root note always sits at the top of the circle, and the notes of a scale, mode or chord light up with their interval. You can **hear** everything: single notes, scales, chords and rhythms.

The design is clean and smooth, with soft pastel colours. Each note is coloured by its degree from the root (1 to 7), so the 3rd of a scale or chord always has the same colour, whether it is a ♭3 or a 3. The colours were checked under simulated colour blindness, and every note also shows its number or name, so colour is never the only clue.

## Two parts

The app opens on one big circle. Each slice opens a free tool (Scales, Chords, Fretboard, Rhythm, Metronome, Songs), and the centre opens **Learn**.

### 🎓 Learn: a guided path with exercises
A step-by-step path, unit by unit, like a game:

- Short lessons, each followed by exercises (pick the answer, click the notes on the circle, tap the rhythm, recognize by ear)
- XP and levels, 1 to 3 stars per lesson, and badges
- Units unlock one after another
- A **Review** mode that brings back the questions you got wrong

### 🧭 Explore: free tools
All the tools, open at any time with no exercises:

- **Scale and mode circle:** choose a root and a scale or mode, see the notes and intervals, and listen to them
- **Chord circle:** triads, 7th chords and more, with the chord tones on the circle and the fretboard beside it; play the chord or each note on its own
- **Guitar fretboard:** the selected scale or chord shown on the neck
- **Rhythm builder:** one turn of the circle equals one bar, and a hand sweeps around while each hit lights up and sounds. Build your own rhythms by clicking the dots; each ring is a sound with its own number of steps, so you can make polyrhythms (3 against 2, 4 against 3…). Starts from examples (4/4, 3/4, 6/8, 7/8, rock, shuffle, tresillo, clave, bossa nova…), and you can save your own.
- **Metronome:** tempo, accents, subdivisions and tap tempo
- **Root note songs:** a circle of fifths with a well-known piece for each of the 24 keys, and a root drone to sing or play against, to help you remember how each key sounds

## Platform

- Free for everyone
- Runs on **Windows** (and in any modern browser)
- Works offline; progress is saved locally on your computer

## Tech

- HTML, CSS and JavaScript, with no build step needed to run it
- SVG for the circles, fretboard and rhythm clock
- Web Audio API for the sound (plucked-string synthesis, chords, a precise metronome)
- Later: packaged as a Windows desktop app (`.exe`) with [Tauri](https://tauri.app)

## Running it

No installation is needed. The easiest way is to double-click `index.html` to open it in your browser.

Or serve the folder locally (with Python installed):

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

Currently available: **Scales & Modes**, **Chords**, the **Fretboard**, the **Metronome**, the **Rhythm Builder** (with polyrhythms) and the **Root note songs**, all with sound. The **Learn** path has 23 lessons in 9 units. Next: badges, a review mode and the Windows app (see the [roadmap](ROADMAP.md)).

## Project structure

```
index.html            App page
css/style.css         Theme and layout
js/theory.js          Notes, intervals, scales, modes, chords
js/audio.js           Plucked-string sound engine (Web Audio API)
js/state.js           Settings, progress and levels, saved locally
js/loop.js            Precise timing loop (metronome, rhythms)
js/rhythms.js         Sounds and example rhythms for the rhythm builder
js/songs.js           Reference songs for each key (easy to edit)
js/exercises.js       Exercise generators (questions are random each time)
js/lessons.js         Learn path: units and lessons
js/ui/                Circle, fretboard, rhythm clock and shared controls
js/views/             Screens: home circle, Learn and each tool
js/app.js             Navigation
```

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## License

Scales is free software, released under the [GNU General Public License v3.0](LICENSE). You may use, study, share and modify it. Any modified version you distribute must also be released under the GPL-3.0.
