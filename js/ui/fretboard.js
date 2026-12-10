// Guitar fretboard, standard tuning.
// Horizontal: high E string on top, like tablature.
// Vertical: like a chord diagram, low E on the left, nut at the top.
window.Scales = window.Scales || {};

(function (S) {
  'use strict';
  S.ui = S.ui || {};

  const TUNING = [64, 59, 55, 50, 45, 40]; // E4 B3 G3 D3 A2 E2 (string 0 = high E)
  const INLAYS = [3, 5, 7, 9, 15];

  /**
   * Create a fretboard in `container`.
   * Options: onNoteClick(midi), orientation ('horizontal' | 'vertical'), frets.
   */
  S.ui.createFretboard = function (container, { onNoteClick, orientation = 'horizontal', frets = 15 } = {}) {
    const V = orientation === 'vertical';
    container.classList.add('fretboard-view', V ? 'vertical' : 'horizontal');

    // Geometry in "along the neck" / "across the strings" coordinates.
    const GAP = V ? 40 : 34; // distance between strings
    const C0 = V ? 46 : 28; // first string, across
    const C5 = C0 + 5 * GAP; // last string
    const NUT = V ? 58 : 74; // nut, along
    const END = V ? 700 : 1076; // last fret, along
    const scaleLen = (END - NUT) / (1 - Math.pow(2, -frets / 12));
    const fretAt = (n) => NUT + scaleLen * (1 - Math.pow(2, -n / 12));
    const noteAt = (f) => (f === 0 ? NUT - 28 : (fretAt(f - 1) + fretAt(f)) / 2);
    const stringAt = (s) => C0 + (V ? 5 - s : s) * GAP; // vertical: low E on the left
    const xy = (along, across) => (V ? [across, along] : [along, across]);
    const W = V ? C5 + 26 : END + 24;
    const H = V ? END + 16 : C5 + 46;

    function rect(a0, a1, c0, c1, cls) {
      const [x0, y0] = xy(a0, c0);
      const [x1, y1] = xy(a1, c1);
      return `<rect class="${cls}" x="${Math.min(x0, x1)}" y="${Math.min(y0, y1)}" width="${Math.abs(x1 - x0)}" height="${Math.abs(y1 - y0)}"/>`;
    }
    function line(a0, c0, a1, c1, cls, extra = '') {
      const [x1, y1] = xy(a0, c0);
      const [x2, y2] = xy(a1, c1);
      return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}/>`;
    }
    function circle(a, c, r, cls = '') {
      const [x, y] = xy(a, c);
      return `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
    }
    function text(a, c, str, cls = '') {
      const [x, y] = xy(a, c);
      return `<text class="${cls}" x="${x}" y="${y}">${str}</text>`;
    }

    /** A note dot with its label, centred on the fret. */
    function noteDot(a, c, cls, midi, label) {
      const [x, y] = xy(a, c);
      return `<g class="${cls}" data-dot="${midi}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
          <circle class="dot-art" r="14"/>
          <text x="0" y="1" class="${label.length > 2 ? 'small' : ''}">${label}</text>
        </g>`;
    }

    container.addEventListener('click', (e) => {
      const hit = e.target.closest('[data-midi]');
      if (hit && onNoteClick) onNoteClick(+hit.dataset.midi, +hit.dataset.string, +hit.dataset.fret);
    });

    /**
     * Render. `set` is a theory set (or null to show every note);
     * labels is 'notes' or 'intervals'.
     */
    function render({ set, naming, labels = 'notes' }) {
      const T = S.theory;
      const mid = (C0 + C5) / 2;
      let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Guitar fretboard">`;
      svg += rect(NUT, END, C0 - 14, C5 + 14, 'wood');

      for (const f of INLAYS) if (f <= frets) svg += circle(noteAt(f), mid, 6, 'inlay');
      if (frets >= 12) {
        svg += circle(noteAt(12), C0 + 1.5 * GAP, 6, 'inlay');
        svg += circle(noteAt(12), C0 + 3.5 * GAP, 6, 'inlay');
      }

      for (let f = 1; f <= frets; f++) {
        svg += line(fretAt(f), C0 - 14, fretAt(f), C5 + 14, 'fret');
        svg += V ? text(noteAt(f), C0 - 30, f, 'fret-num') : text(noteAt(f), C5 + 34, f, 'fret-num');
      }
      svg += rect(NUT - 4, NUT + 3, C0 - 14, C5 + 14, 'nut');

      TUNING.forEach((open, s) => {
        svg += line(NUT - 46, stringAt(s), END, stringAt(s), 'string', `style="stroke-width:${1 + s * 0.35}"`);
      });

      // Every fret is clickable; highlighted notes get a dot.
      TUNING.forEach((open, s) => {
        for (let f = 0; f <= frets; f++) {
          const midi = open + f;
          const pc = midi % 12;
          const c = stringAt(s);
          const a0 = f === 0 ? NUT - 52 : fretAt(f - 1);
          const a1 = f === 0 ? NUT - 4 : fretAt(f);
          svg += `<g data-midi="${midi}" data-string="${s}" data-fret="${f}" class="fret-cell">${rect(a0, a1, c - GAP / 2, c + GAP / 2, 'hit')}`;

          const p = set && set.positions.find((x) => x.active && x.pc === pc);
          if (p) {
            const label = labels === 'intervals' ? T.intervalLabel(p.interval.name) : T.noteName(p.note, naming);
            svg += noteDot(noteAt(f), c, `dot ${p.color}`, midi, label);
          } else if (!set) {
            const note = T.pcNote(pc, false);
            const label = T.noteName(note, naming);
            svg += noteDot(noteAt(f), c, `dot plain${note.acc === 0 ? ' natural' : ''}`, midi, label);
          }
          svg += '</g>';
        }
      });

      svg += '</svg>';
      container.innerHTML = svg;
    }

    /** Mark every dot for these exact MIDI notes (number or list; null clears). */
    function highlight(midi) {
      container.querySelectorAll('.dot.playing').forEach((d) => d.classList.remove('playing'));
      if (midi == null) return;
      for (const m of [].concat(midi)) {
        container.querySelectorAll(`.dot[data-dot="${m}"]`).forEach((d) => d.classList.add('playing'));
      }
    }

    return { render, highlight };
  };

  S.ui.TUNING = TUNING;
})(window.Scales);
