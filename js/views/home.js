// Home screen: one big circle. Each slice opens a tool; the centre opens Learn.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  // Slices, clockwise from the top.
  const SLICES = [
    { href: '#/explore/scales', title: 'Scales', icon: 'scale' },
    { href: '#/explore/chords', title: 'Chords', icon: 'chord' },
    { href: '#/explore/fretboard', title: 'Fretboard', icon: 'fret' },
    { href: '#/explore/songs', title: 'Songs', icon: 'song' },
    { href: '#/explore/metronome', title: 'Metronome', icon: 'metro' },
    { href: '#/explore/rhythm', title: 'Rhythm', icon: 'rhythm' },
  ];

  const R_IN = 112;
  const R_OUT = 236;
  const PAD_DEG = 1.6;

  const pt = (r, deg) => {
    const a = (deg - 90) * (Math.PI / 180);
    return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)];
  };

  function slicePath(a0, a1) {
    const p = (r, a) => pt(r, a).join(',');
    return `M${p(R_OUT, a0)} A${R_OUT},${R_OUT} 0 0 1 ${p(R_OUT, a1)}
            L${p(R_IN, a1)} A${R_IN},${R_IN} 0 0 0 ${p(R_IN, a0)} Z`;
  }

  // Small line icons, drawn around (0,0), about 40px wide.
  const ICONS = {
    scale: '<circle r="16" class="ic"/><circle cx="0" cy="-16" r="4" class="icf"/><circle cx="13.9" cy="8" r="4" class="icf"/><circle cx="-13.9" cy="8" r="4" class="icf"/><circle cx="15.5" cy="-4" r="4" class="icf"/><circle cx="-8" cy="13.9" r="4" class="icf"/>',
    chord: '<circle r="16" class="ic"/><circle cx="0" cy="-16" r="4" class="icf"/><circle cx="13.9" cy="8" r="4" class="icf"/><circle cx="-13.9" cy="8" r="4" class="icf"/>',
    fret: '<rect x="-14" y="-18" width="28" height="36" rx="2" class="ic"/><line x1="-14" y1="-6" x2="14" y2="-6" class="ic"/><line x1="-14" y1="6" x2="14" y2="6" class="ic"/><line x1="-5" y1="-18" x2="-5" y2="18" class="ic"/><line x1="5" y1="-18" x2="5" y2="18" class="ic"/><circle cx="5" cy="0" r="4" class="icf"/>',
    song: '<path d="M-6,10 V-14 L12,-18 V6" class="ic"/><circle cx="-10" cy="10" r="5" class="icf"/><circle cx="8" cy="6" r="5" class="icf"/>',
    metro: '<path d="M-12,18 L-5,-18 H5 L12,18 Z" class="ic"/><line x1="0" y1="10" x2="10" y2="-12" class="ic"/><circle cx="4.3" cy="-2.5" r="3.5" class="icf"/>',
    rhythm: '<circle r="17" class="ic"/><line x1="0" y1="0" x2="0" y2="-12" class="ic"/><line x1="0" y1="0" x2="9" y2="5" class="ic"/><circle cx="0" cy="-17" r="3.5" class="icf"/><circle cx="17" cy="0" r="3.5" class="icf"/><circle cx="0" cy="17" r="3.5" class="icf"/><circle cx="-17" cy="0" r="3.5" class="icf"/>',
  };

  S.views.home = function (root) {
    const step = 360 / SLICES.length;
    let slices = '';
    SLICES.forEach((s, i) => {
      const mid = i * step;
      const [cx, cy] = pt((R_IN + R_OUT) / 2 + 4, mid);
      const body = `
        <path class="slice-bg" d="${slicePath(mid - step / 2 + PAD_DEG, mid + step / 2 - PAD_DEG)}"/>
        <g transform="translate(${cx},${cy - 16})">${ICONS[s.icon]}</g>
        <text class="slice-label" x="${cx}" y="${cy + 26}">${s.title}</text>
        ${s.soon ? `<text class="slice-soon" x="${cx}" y="${cy + 44}">soon</text>` : ''}`;
      slices += s.soon
        ? `<g class="slice soon c${i}">${body}</g>`
        : `<a href="${s.href}" class="slice c${i}" aria-label="${s.title}">${body}</a>`;
    });

    root.innerHTML = `
      <section class="home">
        <svg class="wheel" viewBox="-250 -250 500 500" role="navigation" aria-label="Main menu">
          ${slices}
          <a href="#/learn" class="wheel-center" aria-label="Learn">
            <circle r="${R_IN - 10}" class="center-bg"/>
            <text class="center-title" y="2">Learn</text>
          </a>
        </svg>
        ${S.xpBarHtml(true)}
        <p class="home-hint">Pick a slice to explore freely, or press <b>Learn</b> for guided lessons.</p>
      </section>`;
  };
})(window.Scales);
