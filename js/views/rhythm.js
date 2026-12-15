// Rhythm builder: one bar on the clock, edited by hand.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  const MAX_RINGS = 4;
  const MAX_STEPS = 32;
  const MAX_BEATS = 12;

  S.views.rhythm = function (root) {
    const saved = S.state.rhythmWork;
    let r = saved && saved.rings && saved.beats ? S.copyRhythm(saved) : S.newRhythm();

    root.innerHTML = `
      <div class="tool-head">
        <a href="#/" class="back">← Home</a>
        <h1>Rhythm</h1>
      </div>
      <div class="tool-main">
        <section class="stage">
          <div class="clock-wrap" data-el="clock"></div>
          <button class="btn big-play" data-el="play">▶ Play</button>
          <div class="tempo">
            <div class="tempo-row">
              <span class="hint">Tempo</span>
              <input type="range" data-el="bpm" min="30" max="240" step="1" aria-label="Tempo">
              <b data-el="bpm-label"></b>
            </div>
            <div class="tempo-row">
              <span class="hint">Beats</span>
              <button class="btn small" data-beats="-1" aria-label="Fewer beats">−</button>
              <b data-el="beats"></b>
              <button class="btn small" data-beats="1" aria-label="More beats">+</button>
              <button class="btn small" data-el="clear-all">Clear all</button>
            </div>
          </div>
        </section>
        <aside class="side-panel">
          <span class="picker-label">Rings</span>
          <div class="ring-list" data-el="rings"></div>
          <button class="btn" data-el="add-ring">+ Add a ring</button>
          <span class="picker-label">Count</span>
          <p class="count-line" data-el="count"></p>
        </aside>
      </div>`;

    const el = (n) => root.querySelector(`[data-el="${n}"]`);

    // A tap on a dot cycles: hit → accent → nothing.
    const clock = S.ui.createClock(el('clock'), {
      editable: true,
      onDotClick(ringIdx, step) {
        const g = r.rings[ringIdx];
        if (!g) return;
        if (!g.hits.includes(step)) {
          g.hits.push(step);
          S.audio.drum(g.sound);
        } else if (!g.accents.includes(step)) {
          g.accents.push(step);
          S.audio.drum(g.sound, undefined, true);
        } else {
          g.hits = g.hits.filter((s) => s !== step);
          g.accents = g.accents.filter((s) => s !== step);
        }
        changed();
      },
    });

    const loop = S.createBarLoop({
      barDuration: () => (r.beats * 60) / r.bpm,
      onWindow(from, to, start, dur) {
        for (const g of r.rings) {
          if (g.muted) continue;
          for (const s of g.hits) {
            const t = start + (s / g.steps) * dur;
            if (t >= from && t < to) S.audio.drum(g.sound, t, g.accents.includes(s));
          }
        }
      },
    });

    const save = () => S.setState({ rhythmWork: r });

    function drawClock() {
      clock.render({
        beats: r.beats,
        labels: S.countLabels(r),
        rings: r.rings.map((g) => ({ ...g, name: S.soundById(g.sound).name, cls: S.soundById(g.sound).cls })),
      }, { title: String(r.bpm), sub: 'BPM' });
    }

    function drawRings() {
      el('rings').innerHTML = r.rings.map((g, i) => `
        <div class="ring-card ${S.soundById(g.sound).cls}${g.muted ? ' muted' : ''}" data-ring="${i}">
          <div class="ring-top">
            <i class="sw"></i>
            <select data-act="sound" aria-label="Sound">
              ${S.SOUNDS.map((s) => `<option value="${s.id}"${s.id === g.sound ? ' selected' : ''}>${s.name}</option>`).join('')}
            </select>
            <button class="btn small${g.muted ? ' on' : ''}" data-act="mute">${g.muted ? 'Muted' : 'Mute'}</button>
            <button class="btn small icon" data-act="remove" aria-label="Remove this ring" ${r.rings.length < 2 ? 'disabled' : ''}>×</button>
          </div>
          <div class="ring-bottom">
            <span class="hint">Steps</span>
            <button class="btn small" data-act="steps" data-d="-1" aria-label="Fewer steps">−</button>
            <b>${g.steps}</b>
            <button class="btn small" data-act="steps" data-d="1" aria-label="More steps">+</button>
            <button class="btn small" data-act="fill">Fill</button>
            <button class="btn small" data-act="clear">Clear</button>
          </div>
        </div>`).join('');
      el('add-ring').disabled = r.rings.length >= MAX_RINGS;
    }

    function drawInfo() {
      el('bpm').value = r.bpm;
      el('bpm-label').textContent = `${r.bpm} BPM`;
      el('beats').textContent = r.beats;
      el('count').innerHTML = S.countLabels(r).map((l) => `<span class="${l.beat ? 'beat' : ''}">${l.text}</span>`).join(' ');
    }

    function changed() {
      save();
      drawClock();
      drawRings();
      drawInfo();
    }

    // New step count: keep each hit at about the same place in the bar.
    function resize(g, n) {
      n = Math.max(1, Math.min(MAX_STEPS, n));
      const map = (list) => [...new Set(list.map((s) => Math.round((s * n) / g.steps) % n))];
      const accents = new Set(map(g.accents));
      g.hits = map(g.hits);
      g.accents = g.hits.filter((s) => accents.has(s));
      g.steps = n;
    }

    el('rings').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-act]');
      const card = e.target.closest('[data-ring]');
      if (!b || !card) return;
      const i = +card.dataset.ring;
      const g = r.rings[i];
      switch (b.dataset.act) {
        case 'mute': g.muted = !g.muted; break;
        case 'remove': r.rings.splice(i, 1); break;
        case 'steps': resize(g, g.steps + +b.dataset.d); break;
        case 'fill': g.hits = Array.from({ length: g.steps }, (_, s) => s); break;
        case 'clear': g.hits = []; g.accents = []; break;
        default: return;
      }
      changed();
    });
    el('rings').addEventListener('change', (e) => {
      const card = e.target.closest('[data-ring]');
      if (!card || e.target.dataset.act !== 'sound') return;
      const g = r.rings[+card.dataset.ring];
      g.sound = e.target.value;
      S.audio.drum(g.sound);
      changed();
    });

    el('add-ring').addEventListener('click', () => {
      if (r.rings.length >= MAX_RINGS) return;
      const used = new Set(r.rings.map((g) => g.sound));
      const sound = (S.SOUNDS.find((s) => !used.has(s.id)) || S.SOUNDS[0]).id;
      r.rings.push({ sound, steps: r.beats, hits: [], accents: [] });
      changed();
    });

    root.querySelectorAll('[data-beats]').forEach((b) => b.addEventListener('click', () => {
      r.beats = Math.max(1, Math.min(MAX_BEATS, r.beats + +b.dataset.beats));
      changed();
    }));

    el('clear-all').addEventListener('click', () => {
      r.rings.forEach((g) => { g.hits = []; g.accents = []; });
      changed();
    });

    el('bpm').addEventListener('input', () => {
      r.bpm = +el('bpm').value;
      el('bpm-label').textContent = `${r.bpm} BPM`;
      clock.setTitle(String(r.bpm));
      save();
    });

    function toggle() {
      if (loop.running) loop.stop(); else loop.start();
      el('play').textContent = loop.running ? '■ Stop' : '▶ Play';
      el('play').classList.toggle('on', loop.running);
    }
    el('play').addEventListener('click', toggle);

    function onKey(e) {
      if (e.code === 'Space' && !e.target.closest('input, select, textarea, button')) {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener('keydown', onKey);

    changed();
    const stopAnim = S.ui.animateClock(clock, loop);

    return () => {
      loop.stop();
      stopAnim();
      window.removeEventListener('keydown', onKey);
    };
  };
})(window.Scales);
