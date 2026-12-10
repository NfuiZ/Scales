// Rhythm builder: start from an example (time signatures, grooves, world
// rhythms, polyrhythms) or an empty bar, and edit it on the clock.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  const MAX_RINGS = 4;
  const MAX_STEPS = 32;
  const MAX_BEATS = 12;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  S.views.rhythm = function (root) {
    const all = () => [...S.RHYTHMS, ...S.state.myRhythms];
    const find = (id) => all().find((x) => x.id === id);
    const isMine = (id) => id.startsWith('my-');

    // The rhythm being edited: a copy of a preset or of a saved rhythm.
    let r = S.state.rhythmWork && find(S.state.rhythmWork.id)
      ? S.copyRhythm(S.state.rhythmWork)
      : S.copyRhythm(find(S.state.rhythmId) || S.RHYTHMS[0]);

    root.innerHTML = `
      <div class="tool-head">
        <a href="#/" class="back">← Home</a>
        <h1>Rhythm Builder</h1>
      </div>
      <section class="picker-bar">
        <div class="picker-row"><span class="picker-label">Start from</span><div data-el="types"></div></div>
      </section>
      <div class="tool-main">
        <section class="stage">
          <div class="stage-head">
            <h2><span data-el="title"></span> <span class="edited" data-el="edited">edited</span></h2>
            <p class="mood" data-el="desc"></p>
          </div>
          <div class="clock-wrap" data-el="clock"></div>
          <p class="hint">Click a dot: <b>add a hit</b> → <b>accent</b> → <b>remove</b>. One turn of the clock is one bar.</p>
          <button class="btn big-play" data-el="play">▶ Play</button>
          <div class="tempo">
            <div class="tempo-row">
              <span class="hint">Tempo</span>
              <input type="range" data-el="bpm" min="30" max="240" step="1" aria-label="Tempo">
              <b data-el="bpm-label"></b>
            </div>
            <div class="tempo-row">
              <span class="hint">Beats per bar</span>
              <button class="btn small" data-beats="-1" aria-label="Fewer beats">−</button>
              <b data-el="beats"></b>
              <button class="btn small" data-beats="1" aria-label="More beats">+</button>
            </div>
          </div>
          <p class="hint">Space bar: play / stop</p>
        </section>
        <aside class="side-panel">
          <span class="picker-label">Rings</span>
          <div class="ring-list" data-el="rings"></div>
          <button class="btn" data-el="add-ring">+ Add a ring</button>
          <p class="hint">Each ring is one sound. Its steps are spread evenly around the bar: give two rings different numbers of steps (3 and 2, 4 and 3…) to make a polyrhythm.</p>
          <span class="picker-label">How to count</span>
          <p class="count-line" data-el="count"></p>
          <span class="picker-label">My rhythms</span>
          <div class="save-row">
            <input type="text" data-el="name" maxlength="30" aria-label="Rhythm name" placeholder="Name">
            <button class="btn" data-el="save">Save</button>
          </div>
          <div class="save-row">
            <button class="btn small" data-el="reset">Undo changes</button>
            <button class="btn small" data-el="delete">Delete</button>
          </div>
        </aside>
      </div>`;

    const el = (n) => root.querySelector(`[data-el="${n}"]`);

    const clock = S.ui.createClock(el('clock'), {
      editable: true,
      onDotClick(ringIdx, step) {
        const g = r.rings[ringIdx];
        if (!g) return;
        const hit = g.hits.includes(step);
        const acc = g.accents.includes(step);
        if (!hit) {
          g.hits.push(step);
          S.audio.drum(g.sound, undefined, false);
        } else if (!acc) {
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

    /** Is the rhythm different from the version it came from? */
    function isEdited() {
      const src = find(r.id);
      if (!src) return true;
      const sorted = (l) => [...l].sort((a, b) => a - b);
      const strip = (x) => JSON.stringify({ b: x.beats, t: x.bpm, g: x.rings.map((g) => [g.sound, g.steps, sorted(g.hits), sorted(g.accents)]) });
      return strip(src) !== strip(r);
    }

    function save() { S.setState({ rhythmWork: r, rhythmId: r.id }); }

    function drawClock() {
      clock.render({
        beats: r.beats,
        labels: S.countLabels(r),
        rings: r.rings.map((g) => ({ ...g, name: S.soundById(g.sound).name, cls: S.soundById(g.sound).cls })),
      }, { title: String(r.bpm), sub: 'BPM' });
    }

    function drawRings() {
      el('rings').innerHTML = r.rings.map((g, i) => {
        const snd = S.soundById(g.sound);
        return `
          <div class="ring-card ${snd.cls}${g.muted ? ' muted' : ''}" data-ring="${i}">
            <div class="ring-top">
              <i class="sw"></i>
              <select data-act="sound" aria-label="Sound">
                ${S.SOUNDS.map((s) => `<option value="${s.id}"${s.id === g.sound ? ' selected' : ''}>${s.name}</option>`).join('')}
              </select>
              <button class="btn small${g.muted ? ' on' : ''}" data-act="mute" title="Mute this ring">${g.muted ? 'Muted' : 'Mute'}</button>
              <button class="btn small icon" data-act="remove" title="Remove this ring" ${r.rings.length < 2 ? 'disabled' : ''}>×</button>
            </div>
            <div class="ring-bottom">
              <span class="hint">Steps</span>
              <button class="btn small" data-act="steps" data-d="-1" aria-label="Fewer steps">−</button>
              <b>${g.steps}</b>
              <button class="btn small" data-act="steps" data-d="1" aria-label="More steps">+</button>
              <button class="btn small" data-act="fill" title="A hit on every step">Fill</button>
              <button class="btn small" data-act="clear" title="Remove every hit">Clear</button>
            </div>
          </div>`;
      }).join('');
      el('add-ring').disabled = r.rings.length >= MAX_RINGS;
    }

    function drawInfo() {
      el('title').textContent = r.name;
      el('desc').textContent = r.desc || '';
      el('edited').hidden = !isEdited();
      el('bpm').value = r.bpm;
      el('bpm-label').textContent = `${r.bpm} BPM`;
      el('beats').textContent = r.beats;
      el('count').innerHTML = S.countLabels(r).map((l) => `<span class="${l.beat ? 'beat' : ''}">${esc(l.text)}</span>`).join(' ');
      el('reset').hidden = !isEdited() || !find(r.id);
      el('delete').hidden = !isMine(r.id);
      if (document.activeElement !== el('name')) el('name').value = isMine(r.id) ? r.name : '';
    }

    function drawAll() { drawClock(); drawRings(); drawInfo(); }
    function changed() { save(); drawAll(); }

    function load(src) {
      r = S.copyRhythm(src);
      save();
      drawAll();
      types.render();
      loop.restart();
    }

    /** New step count: keep each hit at (about) the same place in the bar. */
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

    el('bpm').addEventListener('input', () => {
      r.bpm = +el('bpm').value;
      el('bpm-label').textContent = `${r.bpm} BPM`;
      clock.setTitle(String(r.bpm));
      save();
      el('edited').hidden = !isEdited();
      el('reset').hidden = !isEdited() || !find(r.id);
    });

    el('save').addEventListener('click', () => {
      const name = el('name').value.trim() || `${r.name.replace(/ \(mine\)$/, '')} (mine)`;
      const mine = [...S.state.myRhythms];
      // Same name as one of my rhythms: overwrite it; otherwise add a new one.
      const old = mine.findIndex((x) => x.name.toLowerCase() === name.toLowerCase());
      const id = old >= 0 ? mine[old].id : `my-${Date.now()}`;
      const entry = { ...S.copyRhythm(r), id, name, group: 'My rhythms', desc: r.desc || '' };
      entry.rings.forEach((g) => delete g.muted);
      if (old >= 0) mine[old] = entry; else mine.push(entry);
      S.setState({ myRhythms: mine });
      r.id = id;
      r.name = name;
      r.group = 'My rhythms';
      save();
      types.render();
      el('name').blur();
      drawInfo();
    });

    el('reset').addEventListener('click', () => { const src = find(r.id); if (src) load(src); });

    el('delete').addEventListener('click', () => {
      if (!isMine(r.id)) return;
      S.setState({ myRhythms: S.state.myRhythms.filter((x) => x.id !== r.id) });
      load(S.RHYTHMS[0]);
    });

    function toggle() {
      if (loop.running) loop.stop(); else loop.start();
      el('play').textContent = loop.running ? '■ Stop' : '▶ Play';
      el('play').classList.toggle('on', loop.running);
    }
    el('play').addEventListener('click', toggle);

    const types = S.ui.typeList(el('types'), {
      items: { [Symbol.iterator]: () => all()[Symbol.iterator]() }, // re-read on each render
      get: () => r.id,
      set: (id) => load(find(id)),
      label: (it) => esc(it.name),
    });

    function onKey(e) {
      if (e.code === 'Space' && !e.target.closest('input, select, textarea, button')) {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener('keydown', onKey);

    drawAll();
    const stopAnim = S.ui.animateClock(clock, loop);

    return () => {
      loop.stop();
      stopAnim();
      window.removeEventListener('keydown', onKey);
    };
  };
})(window.Scales);
