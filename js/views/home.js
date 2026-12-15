// Home screen: one big circle. Each slice opens a tool; the centre opens Learn.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  // Slices, clockwise from the top.
  const SLICES = [
    { href: '#/explore/scales', title: 'Scales', icon: 'scale' },
    { href: '#/explore/chords', title: 'Chords', icon: 'chord' },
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
    rhythm: '<circle r="17" class="ic"/><line x1="0" y1="0" x2="0" y2="-12" class="ic"/><line x1="0" y1="0" x2="9" y2="5" class="ic"/><circle cx="0" cy="-17" r="3.5" class="icf"/><circle cx="17" cy="0" r="3.5" class="icf"/><circle cx="0" cy="17" r="3.5" class="icf"/><circle cx="-17" cy="0" r="3.5" class="icf"/>',
  };

  /** Slice label; two words over 8 letters go on two lines. */
  function label(title, x, y) {
    const words = title.split(' ');
    if (title.length <= 8 || words.length < 2) return `<text class="slice-label" x="${x}" y="${y}">${title}</text>`;
    return `<text class="slice-label" x="${x}" y="${y - 2}"><tspan x="${x}" dy="-0.5em">${words[0]}</tspan><tspan x="${x}" dy="1.1em">${words.slice(1).join(' ')}</tspan></text>`;
  }

  /** A ring of flames around the Learn circle (5+ right answers in a row). */
  function flameRing(n, rc) {
    const color = S.flameColor(n);
    if (!color) return '';
    const COUNT = 16;
    let flames = '';
    for (let i = 0; i < COUNT; i++) {
      const a = (i * 360) / COUNT;
      const s = i % 2 ? 1.05 : 1.35; // alternate small and big flames
      flames += `<g transform="rotate(${a}) translate(0 ${-(rc + 6 + 6 * s)}) scale(${s})"><path d="${S.FLAME_PATH}" style="animation-delay:${(-i * 0.37).toFixed(2)}s"/></g>`;
    }
    return `<g class="wheel-flames flame ${color}" aria-label="${n} right answers in a row"><title>${n} right answers in a row</title>${flames}</g>`;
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
          ${flameRing(S.state.progress.combo || 0, RC)}
          <a href="#/learn" class="wheel-center" aria-label="Learn · level ${lv.level}, ${lv.into} of ${lv.needed} XP">
            <title>Level ${lv.level}: ${lv.into} / ${lv.needed} XP to level ${lv.level + 1}</title>
            <clipPath id="center-clip"><circle r="${RC}"/></clipPath>
            <circle r="${RC}" class="center-bg"/>
            <g clip-path="url(#center-clip)">
              <rect class="center-fill" x="${-RC}" y="${-RC}" width="${2 * RC}" height="${2 * RC}" style="transform: translateY(${2 * RC}px)"/>
            </g>
            <circle r="${RC}" class="center-ring"/>
            ${S.flameColor(S.state.progress.combo || 0) ? `<text class="center-combo" y="-56">${S.state.progress.combo} in a row</text>` : ''}
            <text class="center-title" y="-14">Learn</text>
            <text class="center-level" y="22">Lvl ${lv.level}</text>
            <text class="center-xp" y="46">${lv.into} / ${lv.needed} XP</text>
          </a>
        </svg>
        <button class="chip naming-toggle" data-el="naming" title="Note names: letters or solfège"></button>
      </section>`;

    // Note names: letters (C D E) or solfège (Do Ré Mi).
    const naming = root.querySelector('[data-el="naming"]');
    const showNaming = () => { naming.textContent = S.state.naming === 'solfege' ? 'Do Ré Mi' : 'C D E'; };
    naming.addEventListener('click', () => {
      S.setState({ naming: S.state.naming === 'solfege' ? 'letters' : 'solfege' });
      showNaming();
    });
    showNaming();

    // XP fills the Learn circle from the bottom; animate it on arrival.
    const fill = root.querySelector('.center-fill');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fill.style.transform = `translateY(${(2 * RC * (1 - lv.pct / 100)).toFixed(1)}px)`;
    }));
  };
})(window.Scales);
