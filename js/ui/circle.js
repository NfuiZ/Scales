// Circle view: 12 positions, one per semitone, root at the top.
// Notes of the scale or chord are big dots coloured by their degree (1-7).
window.Scales = window.Scales || {};

(function (S) {
  'use strict';
  S.ui = S.ui || {};

  const R_NODE = 150; // note dots
  const R_IVL = 98; // interval labels
  const R_SEMI = 186; // semitone numbers

  const point = (pos, r) => {
    const a = (-90 + pos * 30) * (Math.PI / 180);
    return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)];
  };

  /**
   * Create a circle in `container`.
   * onNoteClick(position) is called when a note is clicked.
   */
  S.ui.createCircle = function (container, { onNoteClick } = {}) {
    container.classList.add('circle-view');

    container.addEventListener('click', (e) => {
      const node = e.target.closest('[data-pos]');
      if (node && onNoteClick) onNoteClick(+node.dataset.pos);
    });

    function render({ set, naming, center = {}, hideIntervals = false }) {
      const T = S.theory;
      let svg = `<svg viewBox="-208 -208 416 416" role="img" aria-label="${center.title || ''}">
        <circle r="${R_NODE}" class="ring"/>`;

      for (let pos = 0; pos < 12; pos++) {
        const [x, y] = point(pos, R_SEMI);
        svg += `<text class="semi" x="${x}" y="${y}">${pos}</text>`;
      }

      for (const p of set.positions.filter((q) => q.active && !hideIntervals)) {
        const [x, y] = point(p.pos, R_IVL);
        svg += `<text class="ivl" x="${x}" y="${y}">${T.intervalLabel(p.interval.name)}</text>`;
      }

      for (const p of set.positions) {
        const [x, y] = point(p.pos, R_NODE);
        const name = T.noteName(p.note, naming);
        const title = p.active ? `${name}: ${p.interval.fullName}` : name;
        svg += `<g class="node ${p.color}${p.active ? ' active' : ''}" data-pos="${p.pos}" transform="translate(${x},${y})">
            <title>${title}</title>
            <circle class="bubble" r="${p.active ? 27 : 19}"/>
            <text class="note-name${name.length > 2 ? ' long' : ''}" y="1">${name}</text>
          </g>`;
      }

      if (center.title) {
        svg += `<text class="center-title" y="${center.subtitle ? -8 : 2}">${center.title}</text>`;
        if (center.subtitle) svg += `<text class="center-sub" y="22">${center.subtitle}</text>`;
      }

      svg += '</svg>';
      container.innerHTML = svg;
    }

    /** Make the note(s) at a position or list of positions pulse (null clears). */
    function highlight(pos) {
      container.querySelectorAll('.node.playing').forEach((n) => n.classList.remove('playing'));
      if (pos == null) return;
      for (const p of [].concat(pos)) {
        const node = container.querySelector(`.node[data-pos="${p}"]`);
        if (node) node.classList.add('playing');
      }
    }

    return { render, highlight };
  };
})(window.Scales);
