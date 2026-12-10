# Scales

A free app for learning **music theory and guitar**, with game-style progression.

Scales shows music on **circles**. The root note always sits at the top of the circle, and the notes of a scale, mode or chord light up with their interval. You can **hear** everything: single notes, scales, chords and rhythms.

## Two parts

### 🎓 Learn: a guided path with exercises
A step-by-step path, unit by unit, like a game:

- Short lessons, each followed by exercises (pick the answer, click the notes on the circle, tap the rhythm, recognize by ear)
- XP, 1 to 3 stars per lesson, daily streaks and badges
- Units unlock one after another
- A **Review** mode that brings back the questions you got wrong

### 🧭 Explore: free tools
All the tools, open at any time with no exercises:

- **Scale and mode circle:** choose a root and a scale or mode, see the notes and intervals, and listen to them
- **Chord circle:** triads, 7th chords and more, with the chord tones joined on the circle; play the chord or each note on its own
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

The first version is still in development (see the [roadmap](ROADMAP.md)). Once it exists, you'll run it like this:

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## License

Scales is free software, released under the [GNU General Public License v3.0](LICENSE). You may use, study, share and modify it. Any modified version you distribute must also be released under the GPL-3.0.
