# Scales

A free app for learning **music theory and guitar**, with game-style progression.

Scales shows music on **circles**. The root note always sits at the top of the circle, and the notes of a scale, mode or chord light up with their interval. You can **hear** everything: single notes, scales, chords and rhythms.

The design is clean and smooth, with soft pastel colours. Each note is coloured by its degree from the root (1 to 7), so the 3rd of a scale or chord always has the same colour, whether it is a ♭3 or a 3. The colours were checked under simulated colour blindness, and every note also shows its number or name, so colour is never the only clue.

## Two parts

The app opens on one big circle. Each slice opens a free tool (Scales, Chords, Fretboard, Rhythm, Metronome, Songs), and the centre opens **Learn**.

### 🎓 Learn: a guided path with exercises
A step-by-step path, unit by unit, like a game:

- Short lessons, each followed by exercises (pick the answer, click the notes on the circle, tap the rhythm, recognize by ear)
- XP, 1 to 3 stars per lesson, daily streaks and badges
- Units unlock one after another
- A **Review** mode that brings back the questions you got wrong

### 🧭 Explore: free tools
All the tools, open at any time with no exercises:

- **Scale and mode circle:** choose a root and a scale or mode, see the notes and intervals, and listen to them
- **Chord circle:** triads, 7th chords and more, with the chord tones joined on the circle and the fretboard beside it; play the chord or each note on its own
- **Guitar fretboard:** the selected scale or chord shown on the neck
- **Rhythm clock:** one turn of the circle equals one bar, and a hand sweeps around while each hit lights up and sounds; includes example rhythms (4/4, 3/4, 6/8, swing, tresillo, clave, bossa nova…)
- **Metronome:** tempo, accents, subdivisions and tap tempo
- **Root note reference songs:** a well-known song for each key, to help you remember how each root note sounds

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

Currently available: the **Scales & Modes** circle, the **Chords** circle and the **Fretboard**, all with sound. The **Learn** path, the rhythm clock and the metronome are next (see the [roadmap](ROADMAP.md)).

## Project structure

```
index.html            App page
css/style.css         Theme and layout
js/theory.js          Notes, intervals, scales, modes, chords
js/audio.js           Plucked-string sound engine (Web Audio API)
js/state.js           Settings and progress, saved locally
js/ui/                Circle, fretboard and shared controls
js/views/             Screens: home circle, Learn and each tool
js/app.js             Navigation
```

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## License

Scales is free software, released under the [GNU General Public License v3.0](LICENSE). You may use, study, share and modify it. Any modified version you distribute must also be released under the GPL-3.0.
