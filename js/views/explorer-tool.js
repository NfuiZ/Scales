// Explore tools for scales/modes and chords: circle + info + fretboard + sound.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  function makeTool(kind) {
    const isScale = kind === 'scale';

    return function (root) {
      const T = S.theory;
      const A = S.audio;

      root.innerHTML = `
        <div class="tool-head">
          <a href="#/" class="back">← Home</a>
          <h1>${isScale ? 'Scales & Modes' : 'Chords'}</h1>
        </div>
        <section class="picker-bar">
          <div class="picker-row"><span class="picker-label">Root</span><div data-el="roots"></div></div>
          <div class="picker-row"><span class="picker-label">${isScale ? 'Scale' : 'Chord'}</span><div data-el="types"></div></div>
        </section>
        <div class="tool-main">
          <section class="stage">
            <div class="stage-head">
              <h2 data-el="title"></h2>
              <p class="mood" data-el="mood"></p>
            </div>
            <div class="circle-wrap" data-el="circle"></div>
            <div class="actions" data-el="actions"></div>
            <div class="now-playing" data-el="now"></div>
            <div class="info" data-el="info"></div>
          </section>
          <section class="side-fret">
            <div class="fret-head">
              <span class="picker-label">On the guitar</span>
              <div data-el="labels"></div>
            </div>
            <div data-el="fret"></div>
          </section>
        </div>`;

      const el = (name) => root.querySelector(`[data-el="${name}"]`);
      const item = () => (isScale ? T.scaleById(S.state.scaleId) : T.chordById(S.state.chordId));
      let set = null;

      const baseMidi = () => T.midiAtOrAbove(set.rootPc, isScale ? 52 : 48);
      const midiOf = (n) => baseMidi() + n.interval.semitones;
      const posOfMidi = (midi) => T.mod(midi - set.rootPc, 12);
      const sortedNotes = () => [...set.notes].sort((a, b) => a.interval.semitones - b.interval.semitones);

      const circle = S.ui.createCircle(el('circle'), {
        onNoteClick(pos) {
          const p = set.positions[pos];
          const midi = p.active ? midiOf(p) : baseMidi() + pos;
          playOne(midi, p);
        },
      });
      const fret = S.ui.createFretboard(el('fret'), {
        orientation: 'vertical',
        frets: 12,
        onNoteClick(midi) {
          playOne(midi, set.positions[posOfMidi(midi)]);
        },
      });

      function playOne(midi, p) {
        A.playNote(midi);
        circle.highlight(posOfMidi(midi));
        fret.highlight(midi);
        showNow(p);
      }

      function showNow(p) {
        const name = T.noteName(p.note, S.state.naming);
        el('now').innerHTML = p.active
          ? `<b>${name}</b> · ${T.intervalLabel(p.interval.name)} · ${p.interval.fullName}`
          : `<b>${name}</b> · not in this ${isScale ? 'scale' : 'chord'}`;
      }

      // ---- Playback ------------------------------------------------------

      function playSteps(notesOrChords, stepTime) {
        const steps = notesOrChords.map((x) => (Array.isArray(x) ? x.map(midiOf) : midiOf(x) + (x.octave ? 12 : 0)));
        A.playSequence(steps, {
          stepTime,
          onStep(i) {
            const x = notesOrChords[i];
            if (Array.isArray(x)) {
              circle.highlight(x.map((n) => n.position));
              fret.highlight(steps[i]);
              el('now').innerHTML = `<b>${title()}</b> · all together`;
            } else {
              circle.highlight(x.position);
              fret.highlight(steps[i]);
              showNow(set.positions[x.position]);
            }
          },
          onDone() {
            circle.highlight(null);
            fret.highlight(null);
          },
        });
      }

      const ACTIONS = isScale
        ? [
            { label: '▶ Play scale', run: () => { const n = sortedNotes(); playSteps([...n, { ...n[0], octave: true }], 0.36); } },
            { label: '⇅ Up & down', run: () => { const n = sortedNotes(); const up = [...n, { ...n[0], octave: true }]; playSteps([...up, ...up.slice(0, -1).reverse()], 0.3); } },
            { label: '◉ Root', run: () => playOne(baseMidi(), set.positions[0]) },
          ]
        : [
            { label: '▶ Strum', run: () => { const n = sortedNotes(); playSteps([n], 0.5); } },
            { label: '↗ Arpeggio', run: () => { const n = sortedNotes(); playSteps([...n, n], 0.32); } },
            { label: '① One by one', run: () => playSteps(sortedNotes(), 0.8) },
          ];
      ACTIONS.push({ label: '■ Stop', run: () => { A.stopAll(); circle.highlight(null); fret.highlight(null); }, cls: 'ghost' });

      el('actions').innerHTML = ACTIONS.map((a, i) => `<button class="btn ${a.cls || 'primary'}" data-action="${i}">${a.label}</button>`).join('');
      el('actions').addEventListener('click', (e) => {
        const b = e.target.closest('[data-action]');
        if (b) ACTIONS[+b.dataset.action].run();
      });

      // ---- Rendering -----------------------------------------------------

      function title() {
        const rootName = T.noteName(set.root, S.state.naming);
        return isScale ? `${rootName} ${item().short || item().name}` : `${rootName}${item().symbol}`;
      }

      function infoHtml() {
        const it = item();
        const naming = S.state.naming;
        const chips = sortedNotes().map((n) => `
          <button class="note-chip ${n.color}" data-pos="${n.position}">
            <b>${T.noteName(n.note, naming)}</b><span>${T.intervalLabel(n.interval.name)}</span>
          </button>`).join('');
        let html = `<div class="chips">${chips}</div><dl class="facts">`;
        html += `<dt>Formula</dt><dd>${it.intervals.map(T.intervalLabel).join(' – ')}</dd>`;
        if (isScale) {
          html += `<dt>Steps</dt><dd>${T.stepPattern(set).join(' ')} <span class="hint">W = 2 frets, H = 1 fret</span></dd>`;
          if (it.mode !== undefined && it.mode > 0) {
            const parent = T.noteName(T.parentMajor(S.state.root, it.mode), naming);
            html += `<dt>Family</dt><dd>Mode ${it.mode + 1} of <b>${parent} major</b> (same notes)</dd>`;
          }
        } else {
          html += `<dt>Built from</dt><dd>${T.chordStack(set).join(' + ')} <span class="hint">low to high</span></dd>`;
        }
        html += `</dl>${S.ui.legendHtml()}`;
        return html;
      }

      function render() {
        const it = item();
        set = T.buildSet(S.state.root, it.intervals);
        el('title').textContent = title();
        el('mood').textContent = it.mood;
        circle.render({
          set,
          naming: S.state.naming,
          center: { title: T.noteName(set.root, S.state.naming) + (isScale ? '' : it.symbol), subtitle: isScale ? (it.short || it.name) : it.name },
        });
        fret.render({ set, naming: S.state.naming, labels: S.state.fretLabels });
        el('info').innerHTML = infoHtml();
        el('now').innerHTML = '<span class="hint">Click any note on the circle or the fretboard to hear it.</span>';
      }

      el('info').addEventListener('click', (e) => {
        const chip = e.target.closest('.note-chip');
        if (!chip) return;
        const p = set.positions[+chip.dataset.pos];
        playOne(midiOf(p), p);
      });

      S.ui.rootPicker(el('roots'), { get: () => S.state.root, set: (k) => { S.setState({ root: k }); render(); } });
      S.ui.typeList(el('types'), {
        items: isScale ? T.SCALES : T.CHORDS,
        get: () => (isScale ? S.state.scaleId : S.state.chordId),
        set: (id) => { S.setState(isScale ? { scaleId: id } : { chordId: id }); render(); },
        label: (it) => (isScale ? it.name : it.symbol || 'Maj'),
      });
      S.ui.segmented(el('labels'), {
        options: [{ value: 'notes', label: 'Notes' }, { value: 'intervals', label: 'Intervals' }],
        get: () => S.state.fretLabels,
        set: (v) => { S.setState({ fretLabels: v }); render(); },
      });

      render();
    };
  }

  S.views.scales = makeTool('scale');
  S.views.chords = makeTool('chord');
})(window.Scales);
