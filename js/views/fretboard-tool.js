// Explore tool: the fretboard on its own (all notes, or a scale or chord).
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  S.views.fretboard = function (root) {
    const T = S.theory;
    const A = S.audio;

    root.innerHTML = `
      <div class="tool-head">
        <a href="#/" class="back">← Home</a>
        <h1>Fretboard</h1>
      </div>
      <section class="panel fret-panel big">
        <div class="fret-head">
          <h2 data-el="title"></h2>
          <div class="now-playing" data-el="now"><span class="hint">Click any fret to hear it.</span></div>
        </div>
        <div data-el="fret"></div>
      </section>
      <div class="fret-controls">
        <div class="panel">
          <h3>Show</h3>
          <div data-el="show"></div>
          <h3>Labels</h3>
          <div data-el="labels"></div>
        </div>
        <div class="panel" data-el="root-panel">
          <h3>Root note</h3>
          <div data-el="roots"></div>
        </div>
        <div class="panel grow" data-el="type-panel">
          <h3 data-el="type-title"></h3>
          <div data-el="types"></div>
        </div>
      </div>`;

    const el = (name) => root.querySelector(`[data-el="${name}"]`);
    let set = null;

    const fret = S.ui.createFretboard(el('fret'), {
      onNoteClick(midi) {
        A.playNote(midi);
        fret.highlight(midi);
        const pc = midi % 12;
        const p = set && set.positions.find((x) => x.pc === pc);
        const name = T.noteName(p ? p.note : T.pcNote(pc, false), S.state.naming);
        const octave = Math.floor(midi / 12) - 1;
        el('now').innerHTML = p && p.active
          ? `<b>${name}${octave}</b> · ${T.intervalLabel(p.interval.name)} · ${p.interval.fullName}`
          : `<b>${name}${octave}</b>`;
      },
    });

    let typeList = null;

    function render() {
      const show = S.state.fretShow;
      const rootName = T.noteName(T.parseNote(S.state.root), S.state.naming);
      el('root-panel').style.display = show === 'all' ? 'none' : '';
      el('type-panel').style.display = show === 'all' ? 'none' : '';
      if (show === 'all') {
        set = null;
        el('title').textContent = 'Every note';
      } else if (show === 'scale') {
        const sc = T.scaleById(S.state.scaleId);
        set = T.buildSet(S.state.root, sc.intervals);
        el('title').textContent = `${rootName} ${sc.short || sc.name}`;
      } else {
        const ch = T.chordById(S.state.chordId);
        set = T.buildSet(S.state.root, ch.intervals);
        el('title').textContent = `${rootName}${ch.symbol} · ${ch.name}`;
      }
      fret.render({ set, naming: S.state.naming, labels: S.state.fretLabels });
    }

    function buildTypeList() {
      const isScale = S.state.fretShow !== 'chord';
      el('type-title').textContent = isScale ? 'Scale' : 'Chord';
      typeList = S.ui.typeList(el('types'), {
        items: isScale ? T.SCALES : T.CHORDS,
        get: () => (isScale ? S.state.scaleId : S.state.chordId),
        set: (id) => { S.setState(isScale ? { scaleId: id } : { chordId: id }); render(); },
        label: (it) => (isScale ? it.name : it.symbol || 'Maj'),
      });
    }

    S.ui.segmented(el('show'), {
      options: [{ value: 'all', label: 'All notes' }, { value: 'scale', label: 'Scale' }, { value: 'chord', label: 'Chord' }],
      get: () => S.state.fretShow,
      set: (v) => {
        S.setState({ fretShow: v });
        // Replace the list element so old click handlers are dropped.
        const fresh = el('types').cloneNode(false);
        el('types').replaceWith(fresh);
        buildTypeList();
        render();
      },
    });
    S.ui.segmented(el('labels'), {
      options: [{ value: 'notes', label: 'Note names' }, { value: 'intervals', label: 'Intervals' }],
      get: () => S.state.fretLabels,
      set: (v) => { S.setState({ fretLabels: v }); render(); },
    });
    S.ui.rootPicker(el('roots'), { get: () => S.state.root, set: (k) => { S.setState({ root: k }); render(); } });
    buildTypeList();
    render();
  };
})(window.Scales);
