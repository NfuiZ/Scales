// Home screen: one big circle. Each slice opens a tool; the centre opens Learn.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  // Slices, clockwise from the top.
  const SLICES = [
    { href: '#/explore/scales', title: 'Scales', icon: 'scale' },
    { href: '#/explore/chords', title: 'Chords', icon: 'chord' },
    { href: '#/explore/songs', title: 'Ear memory', icon: 'ear' },
    { href: '#/explore/metronome', title: 'Metronome', icon: 'metro' },
    { href: '#/explore/genres', title: 'Genres', icon: 'genre' },
    { href: '#/explore/rhythm', title: 'Rhythm', icon: 'rhythm' },
  ];

  const R_IN = 112;
  const R_OUT = 236;
  const GAP = 7; // width of the straight gap between slices

  const pt = (r, deg) => {
    const a = (deg - 90) * (Math.PI / 180);
    return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)];
  };

  /**
   * A slice between angles a0 and a1. Its sides are moved inwards by half the
   * gap, so the gap between two slices is a straight band of even width.
   */
  function slicePath(a0, a1) {
    const p = (r, a) => pt(r, a).join(',');
    const d = (r) => (Math.asin(GAP / 2 / r) * 180) / Math.PI; // half gap as an angle at radius r
    return `M${p(R_OUT, a0 + d(R_OUT))} A${R_OUT},${R_OUT} 0 0 1 ${p(R_OUT, a1 - d(R_OUT))}
            L${p(R_IN, a1 - d(R_IN))} A${R_IN},${R_IN} 0 0 0 ${p(R_IN, a0 + d(R_IN))} Z`;
  }

  // Small line icons, drawn around (0,0), about 40px wide.
  const ICONS = {
    scale: '<circle r="16" class="ic"/><circle cx="0" cy="-16" r="4" class="icf"/><circle cx="13.9" cy="8" r="4" class="icf"/><circle cx="-13.9" cy="8" r="4" class="icf"/><circle cx="15.5" cy="-4" r="4" class="icf"/><circle cx="-8" cy="13.9" r="4" class="icf"/>',
    chord: '<circle r="16" class="ic"/><circle cx="0" cy="-16" r="4" class="icf"/><circle cx="13.9" cy="8" r="4" class="icf"/><circle cx="-13.9" cy="8" r="4" class="icf"/>',
    fret: '<rect x="-14" y="-18" width="28" height="36" rx="2" class="ic"/><line x1="-14" y1="-6" x2="14" y2="-6" class="ic"/><line x1="-14" y1="6" x2="14" y2="6" class="ic"/><line x1="-5" y1="-18" x2="-5" y2="18" class="ic"/><line x1="5" y1="-18" x2="5" y2="18" class="ic"/><circle cx="5" cy="0" r="4" class="icf"/>',
    ear: '<path d="M-12,-4 C-12,-16 -4,-21 3,-21 C11,-21 15,-14 15,-7 C15,1 8,4 7,10 C6,16 2,20 -3,20 C-7,20 -10,17 -10,13" class="ic"/><path d="M-4,-4 C-4,-10 0,-13 4,-13 C8,-13 9,-9 8,-6 C7,-2 3,-2 3,3" class="ic"/><circle cx="3" cy="6" r="3.5" class="icf"/>',
    metro: '<path d="M-12,18 L-5,-18 H5 L12,18 Z" class="ic"/><line x1="0" y1="10" x2="10" y2="-12" class="ic"/><circle cx="4.3" cy="-2.5" r="3.5" class="icf"/>',
    genre: '<circle r="18" class="ic"/><circle r="11" class="ic"/><circle r="4.5" class="icf"/>',
    rhythm: '<circle r="17" class="ic"/><line x1="0" y1="0" x2="0" y2="-12" class="ic"/><line x1="0" y1="0" x2="9" y2="5" class="ic"/><circle cx="0" cy="-17" r="3.5" class="icf"/><circle cx="17" cy="0" r="3.5" class="icf"/><circle cx="0" cy="17" r="3.5" class="icf"/><circle cx="-17" cy="0" r="3.5" class="icf"/>',
  };

  /** Slice label; two words over 8 letters go on two lines. */
  function label(title, x, y) {
    const words = title.split(' ');
    if (title.length <= 8 || words.length < 2) return `<text class="slice-label" x="${x}" y="${y}">${title}</text>`;
    return `<text class="slice-label" x="${x}" y="${y - 2}"><tspan x="${x}" dy="-0.5em">${words[0]}</tspan><tspan x="${x}" dy="1.1em">${words.slice(1).join(' ')}</tspan></text>`;
  }

  S.views.home = function (root) {
    const lv = S.levelInfo(S.state.progress.xp);
    const RC = R_IN - 10; // radius of the Learn circle
    const step = 360 / SLICES.length;
    let slices = '';
    SLICES.forEach((s, i) => {
      const mid = i * step;
      const [cx, cy] = pt((R_IN + R_OUT) / 2 + 4, mid);
      const body = `
        <path class="slice-bg" d="${slicePath(mid - step / 2, mid + step / 2)}"/>
        <g transform="translate(${cx},${cy - 16})">${ICONS[s.icon]}</g>
        ${label(s.title, cx, cy + 26)}
        ${s.soon ? `<text class="slice-soon" x="${cx}" y="${cy + 44}">soon</text>` : ''}`;
      slices += s.soon
        ? `<g class="slice soon c${i}">${body}</g>`
        : `<a href="${s.href}" class="slice c${i}" aria-label="${s.title}">${body}</a>`;
    });

    root.innerHTML = `
      <section class="home">
        <svg class="wheel" viewBox="-250 -250 500 500" role="navigation" aria-label="Main menu">
          ${slices}
          <a href="#/learn" class="wheel-center" aria-label="Learn · level ${lv.level}, ${lv.into} of ${lv.needed} XP">
            <title>Level ${lv.level}: ${lv.into} / ${lv.needed} XP to level ${lv.level + 1}</title>
            <clipPath id="center-clip"><circle r="${RC}"/></clipPath>
            <circle r="${RC}" class="center-bg"/>
            <g clip-path="url(#center-clip)">
              <rect class="center-fill" x="${-RC}" y="${-RC}" width="${2 * RC}" height="${2 * RC}" style="transform: translateY(${2 * RC}px)"/>
            </g>
            <circle r="${RC}" class="center-ring"/>
            <text class="center-title" y="-14">Learn</text>
            <text class="center-level" y="22">Lvl ${lv.level}</text>
            <text class="center-xp" y="46">${lv.into} / ${lv.needed} XP</text>
          </a>
        </svg>
        <p class="home-hint">Pick a slice to explore freely, or press <b>Learn</b> for guided lessons.</p>
      </section>`;

    // XP fills the Learn circle from the bottom; animate it on arrival.
    const fill = root.querySelector('.center-fill');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fill.style.transform = `translateY(${(2 * RC * (1 - lv.pct / 100)).toFixed(1)}px)`;
    }));
  };
})(window.Scales);
