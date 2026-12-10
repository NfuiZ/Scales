// Root note songs: pick a key on the circle of fifths, see a famous piece in
// that key, and play a drone on its root to train your ear.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  const R_MAJOR = 158;
  const R_MINOR = 100;

  const point = (i, r) => {
    const a = (i * 30 - 90) * (Math.PI / 180);
    return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)];
  };

  S.views.songs = function (root) {
    const T = S.theory;
    const F = S.FIFTHS;
    let key = S.state.songKey || 'C';
    let mode = S.state.songMode || 'major';
    let stopDrone = null;

    const name = (k) => T.noteName(T.parseNote(k), S.state.naming);
    const keyName = (k, m) => `${name(k)} ${m}`;
    const spoke = () => F[mode].indexOf(key);

    root.innerHTML = `
      <div class="tool-head">
        <a href="#/" class="back">← Home</a>
        <h1>Root note songs</h1>
      </div>
      <div class="tool-main">
        <section class="stage">
          <div class="stage-head">
            <h2>Circle of fifths</h2>
            <p class="mood">Outer ring: major keys. Inner ring: their relative minors (same notes). Each step clockwise adds a ♯ (or removes a ♭).</p>
          </div>
          <div class="fifths-wrap" data-el="circle"></div>
        </section>
        <aside class="side-panel songs-panel">
          <span class="picker-label">Key</span>
          <h2 class="key-title" data-el="key"></h2>
          <p class="hint" data-el="key-info"></p>
          <div class="song-actions">
            <button class="btn" data-el="drone">▶ Root drone</button>
            <button class="btn" data-act="root">Root note</button>
            <button class="btn" data-act="chord">Chord</button>
            <button class="btn" data-act="scale">Scale</button>
          </div>
          <span class="picker-label">Reference songs</span>
          <div class="song-list" data-el="songs"></div>
          <p class="hint">Start the drone, then sing or play the song in your head: its "home" note, where it feels finished, is the drone's note.</p>
          <a class="btn ghost" data-el="open">Open this scale on the circle →</a>
          <p class="hint small">Keys are those of the original recording or score.</p>
        </aside>
      </div>`;

    const el = (n) => root.querySelector(`[data-el="${n}"]`);

    function drawCircle() {
      const sel = spoke();
      let svg = '<svg viewBox="-205 -205 410 410" role="img" aria-label="Circle of fifths">';
      svg += `<circle class="ring" r="${R_MAJOR}"/><circle class="ring" r="${R_MINOR}"/>`;
      for (let i = 0; i < 12; i++) {
        for (const m of ['major', 'minor']) {
          const k = F[m][i];
          const r = m === 'major' ? R_MAJOR : R_MINOR;
          const [x, y] = point(i, r);
          const on = m === mode && i === sel;
          const pair = i === sel && !on;
          const alt = F.alt[k] && (m === 'major' ? k === 'Gb' : k === 'Eb') ? name(F.alt[k]) : '';
          const label = name(k) + (m === 'minor' ? 'm' : '');
          svg += `<g class="key-node ${m}${on ? ' selected' : ''}${pair ? ' pair' : ''}" data-key="${k}" data-mode="${m}" transform="translate(${x},${y})" tabindex="0" role="button" aria-label="${keyName(k, m)}">
              <circle r="${m === 'major' ? 27 : 22}"/>
              <text y="${alt ? -5 : 0}">${label}</text>
              ${alt ? `<text class="alt" y="11">${alt}${m === 'minor' ? 'm' : ''}</text>` : ''}
            </g>`;
        }
        // Key signature outside the circle.
        const acc = F.accidentals[i];
        const [x, y] = point(i, 194);
        svg += `<text class="sig" x="${x}" y="${y}">${acc === 0 ? '–' : Math.abs(acc) + (acc > 0 ? '♯' : '♭')}</text>`;
      }
      svg += `<text class="fifths-title" y="-8">${name(key)}${mode === 'minor' ? 'm' : ''}</text>`;
      svg += `<text class="fifths-sub" y="16">${mode}</text>`;
      svg += '</svg>';
      el('circle').innerHTML = svg;
    }

    function set() {
      const scale = T.scaleById(mode === 'major' ? 'major' : 'aeolian');
      return T.buildSet(key, scale.intervals);
    }

    function drawPanel() {
      el('key').textContent = keyName(key, mode);
      const i = spoke();
      const other = mode === 'major' ? F.minor[i] : F.major[i];
      const acc = F.accidentals[i];
      const sig = acc === 0 ? 'no sharps or flats' : `${Math.abs(acc)} ${acc > 0 ? 'sharp' : 'flat'}${Math.abs(acc) > 1 ? 's' : ''}`;
      el('key-info').innerHTML = `Notes: <b>${set().notes.map((n) => T.noteName(n.note, S.state.naming)).join(' ')}</b><br>
        Key signature: ${sig}. Relative ${mode === 'major' ? 'minor' : 'major'}: ${keyName(other, mode === 'major' ? 'minor' : 'major')}.`;
      const songs = S.songsFor(key, mode);
      el('songs').innerHTML = songs.length
        ? songs.map((s) => `<div class="song"><b>${s.title}</b><span>${s.artist}${s.note ? ` · ${s.note}` : ''}</span></div>`).join('')
        : '<p class="hint">No song for this key yet.</p>';
      el('open').href = '#/explore/scales';
    }

    function draw() { drawCircle(); drawPanel(); }

    function rootMidi() { return T.midiAtOrAbove(T.notePc(T.parseNote(key)), 48); }

    function setDrone(on) {
      if (stopDrone) { stopDrone(); stopDrone = null; }
      if (on) stopDrone = S.audio.drone(rootMidi());
      el('drone').textContent = on ? '■ Stop drone' : '▶ Root drone';
      el('drone').classList.toggle('on', on);
    }

    function select(k, m) {
      key = k;
      mode = m;
      S.setState({ songKey: k, songMode: m });
      draw();
      if (stopDrone) setDrone(true); // follow the new key
      else S.audio.playNote(rootMidi());
    }

    el('circle').addEventListener('click', (e) => {
      const n = e.target.closest('[data-key]');
      if (n) select(n.dataset.key, n.dataset.mode);
    });
    el('circle').addEventListener('keydown', (e) => {
      const n = e.target.closest('[data-key]');
      if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(n.dataset.key, n.dataset.mode); }
    });

    el('drone').addEventListener('click', () => setDrone(!stopDrone));
    root.querySelector('.song-actions').addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (!act) return;
      const base = rootMidi();
      const notes = set().notes.map((n) => base + n.interval.semitones);
      if (act === 'root') S.audio.playNote(base);
      if (act === 'chord') S.audio.playChord([notes[0], notes[2], notes[4], base + 12]);
      if (act === 'scale') S.audio.playSequence([...notes, base + 12], { stepTime: 0.32 });
    });
    el('open').addEventListener('click', () => {
      S.setState({ root: key, scaleId: mode === 'major' ? 'major' : 'aeolian' });
    });

    draw();
    return () => setDrone(false);
  };
})(window.Scales);
