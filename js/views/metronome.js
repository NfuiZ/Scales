// Metronome: tempo, time signature, subdivisions, accents and tap tempo,
// shown on the rhythm clock.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  const SIGNATURES = [
    { id: '2/4', beats: 2, accents: [0] },
    { id: '3/4', beats: 3, accents: [0] },
    { id: '4/4', beats: 4, accents: [0] },
    { id: '5/4', beats: 5, accents: [0, 3] },
    { id: '6/8', beats: 6, accents: [0, 3], eighths: true },
    { id: '7/8', beats: 7, accents: [0, 2, 4], eighths: true },
  ];
  const SUBS = [
    { value: '1', label: 'None', syll: [] },
    { value: '2', label: '2 · eighths', syll: ['&'] },
    { value: '3', label: '3 · triplets', syll: ['trip', 'let'] },
    { value: '4', label: '4 · sixteenths', syll: ['e', '&', 'a'] },
  ];
  const MIN_BPM = 30;
  const MAX_BPM = 260;

  /** Classical tempo names, so the numbers mean something. */
  function tempoName(bpm) {
    if (bpm < 60) return 'Largo · very slow';
    if (bpm < 66) return 'Larghetto · slow';
    if (bpm < 76) return 'Adagio · slow and calm';
    if (bpm < 108) return 'Andante · walking pace';
    if (bpm < 120) return 'Moderato · moderate';
    if (bpm < 168) return 'Allegro · fast and lively';
    if (bpm < 200) return 'Presto · very fast';
    return 'Prestissimo · as fast as possible';
  }

  S.views.metronome = function (root) {
    const m = { ...S.state.metro };
    const sig = () => SIGNATURES.find((s) => s.id === m.sig) || SIGNATURES[2];
    const save = () => S.setState({ metro: { ...m } });

    root.innerHTML = `
      <div class="tool-head">
        <a href="#/" class="back">← Home</a>
        <h1>Metronome</h1>
      </div>
      <div class="tool-main">
        <section class="stage">
          <div class="clock-wrap" data-el="clock"></div>
          <button class="btn big-play" data-el="play">▶ Start</button>
          <div class="tempo">
            <div class="tempo-row">
              <button class="btn small" data-step="-5">−5</button>
              <button class="btn small" data-step="-1">−1</button>
              <input type="range" data-el="bpm" min="${MIN_BPM}" max="${MAX_BPM}" step="1" aria-label="Tempo">
              <button class="btn small" data-step="1">+1</button>
              <button class="btn small" data-step="5">+5</button>
            </div>
            <div class="tempo-row">
              <span class="tempo-name" data-el="tempo-name"></span>
              <button class="btn" data-el="tap" title="Tap this button in time to set the tempo">Tap tempo</button>
            </div>
          </div>
          <p class="hint">Space bar: start / stop</p>
        </section>
        <aside class="side-panel">
          <span class="picker-label">Time signature</span>
          <div data-el="sigs"></div>
          <p class="hint" data-el="sig-hint"></p>
          <span class="picker-label">Subdivision</span>
          <div data-el="subs"></div>
          <span class="picker-label">Accent</span>
          <div data-el="accent"></div>
        </aside>
      </div>`;

    const el = (n) => root.querySelector(`[data-el="${n}"]`);
    const clock = S.ui.createClock(el('clock'));

    function pattern() {
      const s = sig();
      const sub = +m.sub;
      const syll = SUBS.find((x) => +x.value === sub).syll;
      const steps = s.beats * sub;
      const subs = [];
      const labels = [];
      for (let i = 0; i < steps; i++) {
        const beat = i % sub === 0;
        if (!beat) subs.push(i);
        labels.push({ frac: i / steps, text: beat ? String(i / sub + 1) : syll[(i % sub) - 1], beat });
      }
      const rings = [{
        name: 'Beat', cls: 'deg-1', steps: s.beats,
        hits: Array.from({ length: s.beats }, (_, b) => b),
        accents: m.accent ? s.accents : [],
      }];
      if (sub > 1) rings.push({ name: 'Subdivision', cls: 'deg-2', steps, hits: subs, accents: [] });
      return { beats: s.beats, labels, rings };
    }

    const loop = S.createLoop({
      steps: () => sig().beats * +m.sub,
      stepDuration: () => 60 / m.bpm / +m.sub,
      onStep(step, time) {
        const sub = +m.sub;
        if (step % sub !== 0) return S.audio.click(time, 'sub');
        const beat = step / sub;
        S.audio.click(time, m.accent && sig().accents.includes(beat) ? 'accent' : 'beat');
      },
    });

    function renderClock() {
      clock.render(pattern(), { title: String(m.bpm), sub: `BPM · ${m.sig}` });
    }

    function setBpm(v) {
      m.bpm = Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(v)));
      el('bpm').value = m.bpm;
      el('tempo-name').textContent = tempoName(m.bpm);
      const t = el('clock').querySelector('.clock-title');
      if (t) t.textContent = m.bpm;
      save();
    }

    function toggle() {
      if (loop.running) loop.stop(); else loop.start();
      el('play').textContent = loop.running ? '■ Stop' : '▶ Start';
      el('play').classList.toggle('on', loop.running);
    }

    // Tap tempo: average the last few taps; a pause of 2 s starts over.
    let taps = [];
    function tap() {
      const now = performance.now();
      if (taps.length && now - taps[taps.length - 1] > 2000) taps = [];
      taps.push(now);
      taps = taps.slice(-5);
      if (taps.length >= 2) {
        const gaps = taps.slice(1).map((t, i) => t - taps[i]);
        setBpm(60000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length));
      }
    }

    el('play').addEventListener('click', toggle);
    el('tap').addEventListener('click', tap);
    el('bpm').addEventListener('input', () => setBpm(+el('bpm').value));
    root.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => setBpm(m.bpm + +b.dataset.step)));

    function sigHint() {
      el('sig-hint').textContent = sig().eighths
        ? `Each click is an eighth note. Accents show the groups (${sig().id === '6/8' ? '3 + 3' : '2 + 2 + 3'}).`
        : `${sig().beats} beats per bar; each click is a quarter note.`;
    }

    S.ui.segmented(el('sigs'), {
      options: SIGNATURES.map((s) => ({ value: s.id, label: s.id })),
      get: () => m.sig,
      set: (v) => { m.sig = v; save(); sigHint(); renderClock(); loop.restart(); },
    });
    S.ui.segmented(el('subs'), {
      options: SUBS.map((s) => ({ value: s.value, label: s.label })),
      get: () => String(m.sub),
      set: (v) => { m.sub = +v; save(); renderClock(); loop.restart(); },
    });
    S.ui.segmented(el('accent'), {
      options: [{ value: 'on', label: 'Accent beat 1' }, { value: 'off', label: 'All equal' }],
      get: () => (m.accent ? 'on' : 'off'),
      set: (v) => { m.accent = v === 'on'; save(); renderClock(); },
    });

    function onKey(e) {
      if (e.code === 'Space' && !e.target.closest('input')) {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener('keydown', onKey);

    sigHint();
    renderClock();
    setBpm(m.bpm);
    const stopAnim = S.ui.animateClock(clock, loop);

    return () => {
      loop.stop();
      stopAnim();
      window.removeEventListener('keydown', onKey);
    };
  };
})(window.Scales);
