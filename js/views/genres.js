// Music genres: origin, tempo, groove (playable on the rhythm clock),
// instruments, harmony and artists.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  S.views.genres = function (root) {
    let g = S.genreById(S.state.genreId);
    let bpm = g.bpmTypical;

    root.innerHTML = `
      <div class="tool-head">
        <a href="#/" class="back">← Home</a>
        <h1>Music genres</h1>
      </div>
      <section class="picker-bar">
        <div class="picker-row"><span class="picker-label">Genre</span><div data-el="types"></div></div>
      </section>
      <div class="tool-main">
        <section class="stage">
          <div class="stage-head">
            <h2 data-el="name"></h2>
            <p class="genre-origin" data-el="origin"></p>
            <p class="mood genre-desc" data-el="desc"></p>
          </div>
          <div class="clock-wrap" data-el="clock"></div>
          <p class="hint" data-el="groove"></p>
          <button class="btn big-play" data-el="play">▶ Play the groove</button>
          <div class="tempo">
            <div class="tempo-row">
              <span class="hint">Tempo</span>
              <input type="range" data-el="bpm" step="1" aria-label="Tempo">
              <b data-el="bpm-label"></b>
            </div>
          </div>
          <a class="btn ghost" data-el="builder" href="#/explore/rhythm">Edit this groove in the Rhythm Builder →</a>
        </section>
        <aside class="side-panel genre-panel" data-el="facts"></aside>
      </div>`;

    const el = (n) => root.querySelector(`[data-el="${n}"]`);
    const clock = S.ui.createClock(el('clock'), {
      onDotClick: (i) => S.audio.drum(g.rhythm.rings[i].sound),
    });

    const loop = S.createBarLoop({
      barDuration: () => (g.rhythm.beats * 60) / bpm,
      onWindow(from, to, start, dur) {
        for (const ring of g.rhythm.rings) {
          for (const s of ring.hits) {
            const t = start + (s / ring.steps) * dur;
            if (t >= from && t < to) S.audio.drum(ring.sound, t, ring.accents.includes(s));
          }
        }
      },
    });

    function rings() {
      return g.rhythm.rings.map((ring) => ({ ...ring, name: S.soundById(ring.sound).name, cls: S.soundById(ring.sound).cls }));
    }

    function setBpm(v) {
      bpm = v;
      el('bpm').value = v;
      el('bpm-label').textContent = `${v} BPM`;
      clock.setTitle(String(v));
    }

    function draw() {
      el('name').textContent = g.name;
      el('origin').innerHTML = `<b>${g.origin}</b> · ${g.era}`;
      el('desc').textContent = g.desc;
      clock.render({ beats: g.rhythm.beats, labels: S.countLabels(g.rhythm), rings: rings() }, { title: String(bpm), sub: 'BPM' });
      el('groove').innerHTML = `Groove: <b>${g.groove}</b> · ${rings().map((x) => `<span class="genre-sound ${x.cls}"><i class="sw"></i>${x.name}</span>`).join(' ')}`;
      el('bpm').min = Math.max(30, g.bpm[0] - 20);
      el('bpm').max = Math.min(260, g.bpm[1] + 20);
      setBpm(bpm);

      el('facts').innerHTML = `
        <dl class="genre-facts">
          <dt>Tempo</dt><dd><b>${g.bpm[0]}–${g.bpm[1]} BPM</b> (typical ${g.bpmTypical})</dd>
          <dt>Time</dt><dd>${g.meter}</dd>
          <dt>Feel</dt><dd>${g.feel}</dd>
        </dl>
        <span class="picker-label">Instruments</span>
        <div class="chip-list">${g.instruments.map((x) => `<span class="info-chip">${x}</span>`).join('')}</div>
        <span class="picker-label">Harmony</span>
        <p class="genre-text">${g.harmony}</p>
        <span class="picker-label">Scales to try</span>
        <div class="chip-list">${g.scales.map(([id, label]) => `<a class="info-chip link" href="#/explore/scales" data-scale="${id}">${label} →</a>`).join('')}</div>
        <span class="picker-label">What makes it ${g.name.split(' (')[0]}</span>
        <ul class="genre-traits">${g.traits.map((x) => `<li>${x}</li>`).join('')}</ul>
        <span class="picker-label">Listen to</span>
        <p class="genre-text">${g.artists.join(' · ')}</p>
        <p class="hint small">Tempos are typical ranges and grooves are simplified to their core pattern.</p>`;
    }

    el('facts').addEventListener('click', (e) => {
      const a = e.target.closest('[data-scale]');
      if (a) S.setState({ scaleId: a.dataset.scale });
    });

    function toggle() {
      if (loop.running) loop.stop(); else loop.start();
      el('play').textContent = loop.running ? '■ Stop' : '▶ Play the groove';
      el('play').classList.toggle('on', loop.running);
    }
    el('play').addEventListener('click', toggle);
    el('bpm').addEventListener('input', () => setBpm(+el('bpm').value));

    el('builder').addEventListener('click', () => {
      S.setState({
        rhythmId: 'empty',
        rhythmWork: {
          ...S.copyRhythm(S.rhythmById('empty')),
          name: `${g.name}: ${g.groove}`,
          desc: g.desc,
          beats: g.rhythm.beats,
          bpm,
          rings: S.copyRhythm(g.rhythm.rings),
        },
      });
    });

    S.ui.typeList(el('types'), {
      items: S.GENRES,
      get: () => g.id,
      set: (id) => {
        g = S.genreById(id);
        bpm = g.bpmTypical;
        S.setState({ genreId: id });
        draw();
        loop.restart();
      },
      label: (it) => it.name,
    });

    function onKey(e) {
      if (e.code === 'Space' && !e.target.closest('input, select, textarea, button')) {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener('keydown', onKey);

    draw();
    const stopAnim = S.ui.animateClock(clock, loop);
    return () => {
      loop.stop();
      stopAnim();
      window.removeEventListener('keydown', onKey);
    };
  };
})(window.Scales);
