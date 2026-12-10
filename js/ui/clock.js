// Rhythm clock: one turn of the circle is one bar. Each ring is an instrument
// with its own number of steps (so rings can make polyrhythms). A hand sweeps
// around while the hits light up. In edit mode every dot can be clicked.
window.Scales = window.Scales || {};

(function (S) {
  'use strict';
  S.ui = S.ui || {};

  const R_OUTER = 160; // first ring
  const R_LABEL = 192; // beat numbers / counting syllables

  const point = (frac, r) => {
    const a = (frac * 360 - 90) * (Math.PI / 180);
    return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)];
  };

  /**
   * Create a clock in `container`.
   * onDotClick(ringIndex, step) is called when a dot is clicked.
   */
  S.ui.createClock = function (container, { onDotClick, editable = false } = {}) {
    container.classList.add('clock-view');
    if (editable) container.classList.add('editable');
    let hand = null;
    let rings = [];
    let labels = [];
    let lastKey = '';

    container.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-ring]');
      if (dot && onDotClick) onDotClick(+dot.dataset.ring, +dot.dataset.step);
    });

    /**
     * pattern: {
     *   beats: number of beats (numbers around the outside),
     *   labels: optional [{ frac, text, beat }] instead of beat numbers,
     *   rings: [{ name, cls, steps, hits: [], accents: [], muted }]
     * }
     * center: { title, sub }
     */
    function render(pattern, center = {}) {
      rings = pattern.rings;
      const beats = pattern.beats || 4;
      labels = pattern.labels || Array.from({ length: beats }, (_, b) => ({ frac: b / beats, text: String(b + 1), beat: true }));
      const gap = rings.length > 3 ? 34 : 40;
      let svg = '<svg viewBox="-212 -212 424 424" role="img" aria-label="Rhythm clock">';

      labels.forEach((l, i) => {
        const [x, y] = point(l.frac, R_LABEL);
        svg += `<text class="count${l.beat ? ' beat' : ''}" data-label="${i}" x="${x}" y="${y}">${l.text}</text>`;
      });
      for (let b = 0; b < beats; b++) {
        const [x, y] = point(b / beats, R_OUTER + 14);
        svg += `<line class="spoke" x1="0" y1="0" x2="${x}" y2="${y}"/>`;
      }

      rings.forEach((ring, i) => {
        const r = R_OUTER - i * gap;
        const n = ring.steps;
        const dotR = Math.max(5, Math.min(10, (Math.PI * r / n) * 0.42));
        const hits = new Set(ring.hits);
        const accents = new Set(ring.accents || []);
        svg += `<circle class="track" r="${r}"/>`;
        svg += `<g class="ring ${ring.cls}${ring.muted ? ' muted' : ''}">`;
        for (let s = 0; s < n; s++) {
          const [x, y] = point(s / n, r);
          const hit = hits.has(s);
          const acc = hit && accents.has(s);
          const cls = hit ? `hit${acc ? ' accent' : ''}` : 'rest';
          const vis = hit ? (acc ? dotR * 1.3 : dotR) : (editable ? Math.max(3.5, dotR * 0.45) : 3);
          svg += `<g class="step ${cls}" data-ring="${i}" data-step="${s}" transform="translate(${x},${y})">
              ${editable ? `<circle class="target" r="${dotR + 4}"/>` : ''}
              <circle class="dot" r="${vis.toFixed(1)}"/>
              ${hit ? `<title>${ring.name}${acc ? ' (accent)' : ''}</title>` : ''}
            </g>`;
        }
        svg += '</g>';
      });

      svg += `<g class="hand hidden" transform="rotate(0)">
          <line x1="0" y1="14" x2="0" y2="${-(R_OUTER + 18)}"/>
          <circle r="6"/>
        </g>`;

      if (center.title) {
        svg += `<text class="clock-title" y="${center.sub ? -10 : 0}">${center.title}</text>`;
        if (center.sub) svg += `<text class="clock-sub" y="16">${center.sub}</text>`;
      }
      svg += '</svg>';
      container.innerHTML = svg;
      hand = container.querySelector('.hand');
      lastKey = '';
    }

    /** Move the hand to `frac` of the bar (0..1) and light the current steps; null hides it. */
    function update(frac) {
      if (!hand) return;
      hand.classList.toggle('hidden', frac == null);
      if (frac == null) {
        if (lastKey) container.querySelectorAll('.playing').forEach((d) => d.classList.remove('playing'));
        lastKey = '';
        return;
      }
      hand.setAttribute('transform', `rotate(${(frac * 360).toFixed(2)})`);
      const steps = rings.map((ring) => Math.floor(frac * ring.steps + 1e-9));
      let label = 0;
      labels.forEach((l, i) => { if (l.frac <= frac + 1e-9) label = i; });
      const key = steps.join(',') + '|' + label;
      if (key === lastKey) return;
      lastKey = key;
      container.querySelectorAll('.playing').forEach((d) => d.classList.remove('playing'));
      steps.forEach((s, i) => {
        const g = container.querySelector(`[data-ring="${i}"][data-step="${s}"]`);
        if (g) g.classList.add('playing');
      });
      const l = container.querySelector(`[data-label="${label}"]`);
      if (l) l.classList.add('playing');
    }

    /** Change the centre title (e.g. the tempo) without redrawing. */
    function setTitle(text) {
      const t = container.querySelector('.clock-title');
      if (t) t.textContent = text;
    }

    return { render, update, setTitle };
  };

  /** Drive a clock from a loop with requestAnimationFrame. Returns a stop function. */
  S.ui.animateClock = function (clock, loop) {
    let raf = 0;
    function frame() {
      clock.update(loop.running ? (loop.fraction() ?? 0) : null);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  };
})(window.Scales);
