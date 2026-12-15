// Shared controls: root note picker, scale/chord list, segmented buttons.
window.Scales = window.Scales || {};

(function (S) {
  'use strict';
  S.ui = S.ui || {};

  // Black keys: [default spelling, other spelling]
  const BLACK = { 1: ['C#', 'Db'], 3: ['Eb', 'D#'], 6: ['F#', 'Gb'], 8: ['Ab', 'G#'], 10: ['Bb', 'A#'] };
  const WHITE = { 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 9: 'A', 11: 'B' };

  /**
   * Root picker: 12 buttons. Clicking a selected black key switches its
   * spelling (C♯ ↔ D♭).
   */
  S.ui.rootPicker = function (container, { get, set }) {
    const T = S.theory;
    function render() {
      const current = get();
      const currentPc = T.notePc(T.parseNote(current));
      let html = '';
      for (let pc = 0; pc < 12; pc++) {
        let key = WHITE[pc];
        if (!key) key = currentPc === pc ? current : BLACK[pc][0];
        const name = T.noteName(T.parseNote(key), S.state.naming);
        const selected = currentPc === pc;
        const hint = BLACK[pc] && selected ? ' title="Click again to switch ♯ / ♭"' : '';
        html += `<button class="root-btn${WHITE[pc] ? '' : ' black'}${selected ? ' selected' : ''}" data-key="${key}" data-pc="${pc}"${hint}>${name}</button>`;
      }
      container.innerHTML = html;
    }
    container.classList.add('root-picker');
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('.root-btn');
      if (!btn) return;
      const pc = +btn.dataset.pc;
      let key = btn.dataset.key;
      if (btn.classList.contains('selected') && BLACK[pc]) {
        key = BLACK[pc].find((k) => k !== key);
      }
      set(key);
      render();
    });
    render();
    return { render };
  };

  /** Grouped list of items (scales or chords) with one selected. */
  S.ui.typeList = function (container, { items, get, set, label }) {
    function render() {
      const current = get();
      const groups = [];
      for (const item of items) {
        let g = groups.find((x) => x.name === item.group);
        if (!g) groups.push((g = { name: item.group, items: [] }));
        g.items.push(item);
      }
      container.innerHTML = groups.map((g) => `
        <div class="type-group">
          <div class="type-group-name">${g.name}</div>
          <div class="type-buttons">
            ${g.items.map((it) => `<button class="type-btn${it.id === current ? ' selected' : ''}" data-id="${it.id}" title="${it.name}">${label(it)}</button>`).join('')}
          </div>
        </div>`).join('');
    }
    container.classList.add('type-list');
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('.type-btn');
      if (!btn) return;
      set(btn.dataset.id);
      render();
    });
    render();
    return { render };
  };

  /** Segmented control: options = [{ value, label }]. */
  S.ui.segmented = function (container, { options, get, set }) {
    function render() {
      const current = get();
      container.innerHTML = options.map((o) =>
        `<button class="seg-btn${o.value === current ? ' selected' : ''}" data-value="${o.value}">${o.label}</button>`).join('');
    }
    container.classList.add('segmented');
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      set(btn.dataset.value);
      render();
    });
    render();
    return { render };
  };

  /** Colour legend for interval roles. */
  /** Colour legend: one colour per degree (♭3 and 3 share the colour of degree 3). */
  S.ui.legendHtml = function () {
    const names = ['Root', '2nd', '3rd', '4th', '5th', '6th', '7th'];
    return `<div class="legend">${names.map((n, i) =>
      `<span><i class="sw deg-${i + 1}"></i>${i + 1} · ${n}</span>`).join('')}</div>`;
  };

  /**
   * C D E / Do Ré Mi button: switches how notes are named everywhere.
   * `onChange` runs after the switch (to redraw what shows note names).
   */
  S.ui.namingToggle = function (button, onChange) {
    const show = () => { button.textContent = S.state.naming === 'solfege' ? 'Do Ré Mi' : 'C D E'; };
    button.title = 'Note names: letters or solfège';
    button.addEventListener('click', () => {
      S.setState({ naming: S.state.naming === 'solfege' ? 'letters' : 'solfege' });
      show();
      if (onChange) onChange();
    });
    show();
  };
})(window.Scales);
