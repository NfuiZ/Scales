// Lesson player: a short explanation, then random exercises, then results
// (stars and XP).
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  const STAR_LIMITS = [0.5, 0.7, 0.9]; // share of right answers for 1, 2, 3 stars
  const XP_PER_ANSWER = 5;
  const XP_PER_STAR = 10;
  const POS_IVL = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];

  const starsFor = (ratio) => STAR_LIMITS.filter((x) => ratio >= x - 1e-9).length;
  const starHtml = (n) => `<span class="stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(3 - n)}</span></span>`;

  S.views.lesson = function (root, id) {
    const isReview = id === 'review';
    const isEndless = id === 'endless'; // unlocked once the whole path is cleared
    const REVIEW_MAX = 10;
    const lesson = isReview
      ? { id: 'review', title: 'Review your mistakes', count: Math.min(REVIEW_MAX, S.review.due().length) }
      : isEndless
        ? { id: 'endless', title: 'Endless practice', count: Infinity }
        : S.lessonById(id);
    const allowed = isReview ? lesson.count : isEndless ? S.pathCleared() : lesson && S.lessonOpen(id);
    if (!lesson || !allowed) {
      location.hash = '#/learn';
      return null;
    }
    let cleared = 0;
    const U = S.exUtil;
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    let questions = [];
    let qi = 0;
    let right = 0;
    let answered = false;
    let current = null; // { q, check?, keys? }
    let raf = 0;

    root.innerHTML = `
      <div class="lesson">
        <div class="lesson-top">
          <a href="#/learn" class="back">← Learn</a>
          <div class="lesson-progress"><span data-el="bar"></span></div>
          <span class="flame" data-el="flame" hidden></span>
          <span class="lesson-count" data-el="count"></span>
          <button class="chip" data-el="naming"></button>
        </div>
        <div class="lesson-body" data-el="body"></div>
      </div>`;
    const el = (n) => root.querySelector(`[data-el="${n}"]`);
    const body = el('body');

    function progress() {
      if (isEndless) {
        // The bar shows the XP towards the next level.
        const lv = S.levelInfo(S.state.progress.xp);
        el('bar').style.width = `${lv.pct}%`;
        el('count').textContent = `Lvl ${lv.level}`;
        return;
      }
      el('bar').style.width = `${(qi / lesson.count) * 100}%`;
      el('count').textContent = `${Math.min(qi + (answered ? 1 : 0), lesson.count)} / ${lesson.count}`;
    }

    // Flame for right answers in a row: white from 5, orange from 10, red from 20.
    function drawFlame() {
      const n = S.state.progress.combo || 0;
      const f = el('flame');
      const color = S.flameColor(n);
      f.hidden = !color;
      if (!color) return;
      f.className = `flame ${color}`;
      f.title = `${n} right answers in a row`;
      f.innerHTML = `<svg viewBox="-12 -16 24 30" aria-hidden="true"><path d="${S.FLAME_PATH}"/></svg><b>${n}</b>`;
    }

    // One question; it remembers where it comes from (lesson + generator), for the review.
    function makeQuestion(src, seen) {
      const gen = S.lessonById(src.lesson).gens[src.gen];
      let q;
      for (let t = 0; t < 8; t++) {
        q = gen();
        const key = q.prompt + '|' + (q.answer || q.pc || '') + '|' + (q.root || '');
        if (!seen.has(key)) { seen.add(key); break; }
      }
      q.src = src;
      return q;
    }

    // Endless practice: any exercise of any lesson.
    const endlessSeen = new Set();
    function endlessQuestion() {
      if (endlessSeen.size > 200) endlessSeen.clear();
      const l = U.pick(S.LESSONS);
      return makeQuestion({ lesson: l.id, gen: Math.floor(Math.random() * l.gens.length) }, endlessSeen);
    }

    function generate() {
      if (isEndless) return [endlessQuestion()];
      const seen = new Set();
      const srcs = isReview
        ? U.shuffle(S.review.due().slice(0, REVIEW_MAX)).map((d) => ({ lesson: d.lesson, gen: d.gen }))
        : U.shuffle(Array.from({ length: lesson.count }, (_, k) => ({ lesson: lesson.id, gen: k % lesson.gens.length })));
      lesson.count = srcs.length;
      return srcs.map((src) => makeQuestion(src, seen));
    }

    // ---- Intro -------------------------------------------------------------------

    function intro() {
      el('bar').style.width = '0%';
      el('count').textContent = '';
      body.innerHTML = `
        <div class="lesson-intro">
          <div class="unit-num">${isReview ? 'Review' : isEndless ? 'Path cleared' : `Unit ${lesson.unit + 1} · ${S.UNITS[lesson.unit].title}`}</div>
          <h1>${lesson.title}</h1>
          <div class="lesson-text">${isReview
            ? `<p>These questions practise the skills you got wrong in your lessons, with new examples each time.</p>
               <p>Answer right and a skill comes back later (after 1 day, then 3 days); after 3 right answers it leaves the review. A new mistake brings it back.</p>`
            : isEndless
              ? `<p>Exercises from every lesson, without end. Each right answer gives ${XP_PER_ANSWER} XP; each level needs a bit more XP than the one before.</p>`
              : lesson.intro}</div>
          <button class="btn big-play" data-el="start">${isEndless ? 'Start' : `Start · ${lesson.count} questions`}</button>
        </div>`;
      el('start').addEventListener('click', start);
      if (isEndless) progress();
      current = { keys: (e) => { if (e.key === 'Enter') start(); } };
    }

    function start() {
      questions = generate();
      qi = 0;
      right = 0;
      cleared = 0;
      show();
    }

    // ---- Questions ---------------------------------------------------------------

    function show() {
      answered = false;
      cancelAnimationFrame(raf);
      const q = questions[qi];
      progress();
      body.innerHTML = `
        <div class="question">
          <h2 class="q-prompt">${q.prompt}</h2>
          ${q.listen ? '<button class="btn listen" data-el="listen">▶ Listen again</button>' : ''}
          <div class="q-visual" data-el="visual"></div>
          <div class="q-input" data-el="input"></div>
          <div class="q-feedback" data-el="feedback" hidden></div>
        </div>`;
      if (q.listen) {
        el('listen').addEventListener('click', () => q.listen());
        later(() => q.listen(), 250);
      }
      if (q.onShow) later(() => q.onShow(), 250);
      current = { q };
      ({ choice: showChoice, build: showBuild, fret: showFret, tap: showTap })[q.kind](q);
    }

    function drawVisual(v) {
      const box = el('visual');
      if (!v) { box.innerHTML = ''; return; }
      box.innerHTML = '<div class="q-circle"></div>';
      const c = S.ui.createCircle(box.firstChild);
      c.render({ set: v.set, naming: S.state.naming, center: v.center || {}, hideIntervals: v.hideIntervals });
    }

    function showChoice(q) {
      drawVisual(q.visual);
      const input = el('input');
      input.innerHTML = `<div class="q-options">${q.options.map((o, i) => `
        <div class="q-option-wrap">
          <button class="q-option" data-i="${i}"><kbd>${i + 1}</kbd>${o.label}</button>
          ${o.preview != null ? `<button class="btn small preview" data-p="${i}" title="Hear this note">▶</button>` : ''}
        </div>`).join('')}</div>`;
      input.addEventListener('click', (e) => {
        const p = e.target.closest('[data-p]');
        if (p) {
          S.audio.stopAll();
          const stop = S.audio.drone(q.options[+p.dataset.p].preview);
          later(stop, 1400);
          return;
        }
        const b = e.target.closest('.q-option');
        if (b && !answered) pickOption(+b.dataset.i);
      });
      current.keys = (e) => {
        const n = +e.key;
        if (!answered && n >= 1 && n <= q.options.length) pickOption(n - 1);
      };

      function pickOption(i) {
        const ok = q.options[i].value === q.answer;
        el('input').querySelectorAll('.q-option').forEach((b, k) => {
          b.disabled = true;
          if (q.options[k].value === q.answer) b.classList.add('right');
          else if (k === i) b.classList.add('wrong');
        });
        if (q.reveal) drawVisual(q.reveal);
        finish(ok, ok ? '' : `The answer is <b>${q.answer}</b>.`);
      }
    }

    function showBuild(q) {
      const selected = new Set([0]);
      const box = el('visual');
      box.innerHTML = '<div class="q-circle"></div>';
      const base = S.theory.midiAtOrAbove(S.theory.notePc(S.theory.parseNote(q.root)), 48);
      const circle = S.ui.createCircle(box.firstChild, {
        onNoteClick(pos) {
          if (answered) return;
          if (pos !== 0) { if (selected.has(pos)) selected.delete(pos); else selected.add(pos); }
          S.audio.playNote(base + pos);
          draw();
        },
      });
      function draw() {
        const ivls = [...selected].sort((a, b) => a - b).map((p) => POS_IVL[p]);
        circle.render({ set: S.theory.buildSet(q.root, ivls), naming: S.state.naming, center: { title: `${selected.size} notes` } });
      }
      draw();
      el('input').innerHTML = `<div class="q-actions">
          <button class="btn" data-el="clear">Clear</button>
          <button class="btn big-play" data-el="check">Check</button>
        </div>`;
      el('clear').addEventListener('click', () => { if (!answered) { selected.clear(); selected.add(0); draw(); } });
      const check = () => {
        if (answered) return;
        const target = new Set(q.target);
        const missing = q.target.filter((p) => !selected.has(p)).length;
        const extra = [...selected].filter((p) => !target.has(p)).length;
        const ok = missing === 0 && extra === 0;
        el('check').disabled = true;
        el('clear').disabled = true;
        circle.render({ set: q.reveal.set, naming: S.state.naming });
        finish(ok, ok ? '' : `${missing ? `${missing} note${missing > 1 ? 's' : ''} missing` : ''}${missing && extra ? ', ' : ''}${extra ? `${extra} wrong note${extra > 1 ? 's' : ''}` : ''}. Here is the right answer.`);
      };
      el('check').addEventListener('click', check);
      current.keys = (e) => { if (e.key === 'Enter' && !answered) check(); };
    }

    function showFret(q) {
      const box = el('visual');
      box.innerHTML = '<div class="q-fret"></div>';
      const fb = S.ui.createFretboard(box.firstChild, {
        frets: 12,
        orientation: 'vertical',
        onNoteClick(midi, string) {
          if (answered) return;
          S.audio.playNote(midi);
          const ok = midi % 12 === q.pc && (q.string == null || string === q.string);
          const note = S.theory.pcNote(q.pc, false);
          fb.render({ set: S.theory.buildSet(U.keyStr(note), ['1']), naming: S.state.naming });
          fb.highlight(midi);
          finish(ok, ok ? '' : `That was ${U.pcName(midi % 12)}${q.string != null && string !== q.string ? ' (and check the string!)' : ''}.`);
        },
      });
      fb.render({ set: { positions: [] }, naming: S.state.naming });
      el('input').innerHTML = '';
    }

    // ---- Tap the rhythm ----------------------------------------------------------

    function showTap(q) {
      const p = q.pattern;
      const barDur = (p.beats * 60) / p.bpm;
      const box = el('visual');
      box.innerHTML = '<div class="q-clock"></div>';
      const clock = S.ui.createClock(box.firstChild);
      clock.render({
        beats: p.beats,
        labels: S.countLabels({ beats: p.beats, rings: [{ steps: p.steps }] }),
        rings: [
          { name: 'Rhythm', cls: 'deg-1', steps: p.steps, hits: p.hits, accents: [] },
          { name: 'Beat', cls: 'deg-off', steps: p.beats, hits: Array.from({ length: p.beats }, (_, i) => i), accents: [0] },
        ],
      }, { title: String(p.bpm), sub: 'BPM' });

      el('input').innerHTML = `<div class="q-actions">
          <button class="btn" data-el="hear">▶ Listen</button>
          <button class="btn big-play tap-btn" data-el="tap">Tap</button>
        </div>
        <p class="hint tap-status" data-el="status">Press Listen, then Tap to start.</p>`;

      let taps = null; // tap times while recording
      let barStart = 0;

      function sweep(t0) {
        cancelAnimationFrame(raf);
        const frame = () => {
          const f = (S.audio.time() - t0) / barDur;
          clock.update(f >= 0 && f < 1 ? f : null);
          if (f < 1.05) raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
      }

      function hear() {
        if (taps) return;
        S.audio.stopAll();
        const t0 = S.audio.now() + 0.05;
        for (let b = 0; b < p.beats; b++) S.audio.click(t0 + (b * barDur) / p.beats, b === 0 ? 'accent' : 'beat');
        for (const h of p.hits) S.audio.drum('clave', t0 + (h / p.steps) * barDur);
        sweep(t0);
      }

      function begin() {
        S.audio.stopAll();
        const t0 = S.audio.now() + 0.1;
        barStart = t0 + barDur;
        for (let b = 0; b < p.beats * 2; b++) S.audio.click(t0 + (b * barDur) / p.beats, b % p.beats === 0 ? 'accent' : 'beat');
        taps = [];
        el('hear').disabled = true;
        el('tap').textContent = 'Tap!';
        el('status').textContent = 'Count-in: 1 · 2 · 3 · 4… then tap the rhythm.';
        later(() => { if (taps) el('status').textContent = 'Now! Tap the rhythm.'; }, (barStart - S.audio.time()) * 1000);
        later(() => sweep(barStart), Math.max(0, (barStart - S.audio.time()) * 1000 - 30));
        later(evaluate, (barStart + barDur + 0.35 - S.audio.time()) * 1000);
      }

      function tap() {
        if (answered) return;
        if (!taps) { begin(); return; }
        const ctx = S.audio.ensure();
        const lat = ctx.outputLatency || ctx.baseLatency || 0;
        const t = S.audio.time() - lat;
        if (t > barStart - 0.3) {
          taps.push(t);
          S.audio.drum('clave');
        }
      }

      function evaluate() {
        const tol = 0.13;
        const used = new Set();
        let hits = 0;
        const marks = p.hits.map((h) => {
          const e = barStart + (h / p.steps) * barDur;
          let best = -1;
          taps.forEach((t, i) => {
            if (!used.has(i) && Math.abs(t - e) <= tol && (best < 0 || Math.abs(t - e) < Math.abs(taps[best] - e))) best = i;
          });
          if (best >= 0) { used.add(best); hits++; }
          return best >= 0;
        });
        const extra = taps.length - used.size;
        p.hits.forEach((h, i) => {
          const g = box.querySelector(`[data-ring="0"][data-step="${h}"]`);
          if (g) g.classList.add(marks[i] ? 'good' : 'miss');
        });
        taps = null;
        el('tap').disabled = true;
        const ok = hits === p.hits.length && extra === 0;
        el('status').textContent = `${hits} / ${p.hits.length} in time${extra ? `, ${extra} extra tap${extra > 1 ? 's' : ''}` : ''}.`;
        finish(ok, ok ? '' : 'Green dots were in time, red ones were missed or too far off.');
      }

      el('hear').addEventListener('click', hear);
      el('tap').addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
      current.keys = (e) => {
        if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) tap(); }
      };
      later(hear, 300);
    }

    // ---- Feedback and results -------------------------------------------------------

    function finish(ok, detail) {
      answered = true;
      if (ok) right++;
      const src = questions[qi].src;
      if (!ok) S.review.miss(src);
      else if (isReview && S.review.hit(src)) cleared++;
      // Combo (right answers in a row) and, in endless practice, XP at once.
      const p = S.state.progress;
      const oldLevel = S.levelInfo(p.xp).level;
      const gain = isEndless && ok ? XP_PER_ANSWER : 0;
      S.setState({ progress: { ...p, combo: ok ? (p.combo || 0) + 1 : 0, xp: p.xp + gain } });
      const levelUp = S.levelInfo(S.state.progress.xp).level > oldLevel;
      drawFlame();
      progress();
      const q = questions[qi];
      if (ok) {
        const t = S.audio.now() + 0.25;
        S.audio.playNote(76, t, { gain: 0.35 });
        S.audio.playNote(83, t + 0.1, { gain: 0.35 });
      }
      if (q.onAnswer) later(q.onAnswer, ok ? 500 : 300);
      const fb = el('feedback');
      fb.hidden = false;
      fb.className = `q-feedback ${ok ? 'ok' : 'ko'}`;
      fb.innerHTML = `
        <div class="fb-text">
          <b class="fb-title">${ok ? '✓ Correct!' : '✗ Not quite'}${gain ? ` <span class="fb-xp">+${gain} XP</span>` : ''}${levelUp ? ` <span class="fb-xp">Level ${S.levelInfo(S.state.progress.xp).level}!</span>` : ''}</b>
          ${detail ? `<p>${detail}</p>` : ''}
          ${q.explain ? `<p class="hint">${q.explain}</p>` : ''}
        </div>
        <button class="btn big-play" data-el="next">${isEndless || qi + 1 < questions.length ? 'Continue' : 'See results'}</button>`;
      if (levelUp) {
        const t = S.audio.now() + 0.5;
        [72, 76, 79, 84].forEach((m, i) => S.audio.playNote(m, t + i * 0.12, { gain: 0.35 }));
      }
      el('next').addEventListener('click', next);
      el('next').focus({ preventScroll: true });
      const prevKeys = current.keys;
      current.keys = (e) => {
        if (e.key === 'Enter') { e.preventDefault(); next(); } else if (prevKeys && e.code !== 'Space') prevKeys(e);
      };
    }

    function next() {
      if (!answered) return;
      S.audio.stopAll();
      qi++;
      if (isEndless) questions.push(endlessQuestion());
      if (qi < questions.length) show(); else results();
    }

    function reviewResults() {
      const n = questions.length;
      const xp = right * XP_PER_ANSWER;
      const oldLevel = S.levelInfo(S.state.progress.xp).level;
      S.setState({ progress: { ...S.state.progress, xp: S.state.progress.xp + xp } });
      const newLevel = S.levelInfo(S.state.progress.xp).level;
      const left = S.review.due().length;
      el('bar').style.width = '100%';
      el('count').textContent = `${n} / ${n}`;
      body.innerHTML = `
        <div class="results">
          <h1>Review done</h1>
          <p class="score">${right} / ${n} right</p>
          <p class="xp-gain">+${xp} XP${newLevel > oldLevel ? ` · <b>Level ${newLevel}!</b>` : ''}</p>
          <p class="hint">${cleared ? `${cleared} skill${cleared > 1 ? 's' : ''} mastered and removed from the review. ` : ''}${left ? `${left} skill${left > 1 ? 's' : ''} still to practise now.` : 'Nothing left to review for now: right answers come back in a few days.'}</p>
          <div class="q-actions">
            ${left ? '<button class="btn" data-el="retry">Review again</button>' : ''}
            <a class="btn big-play" href="#/learn">Back to the path</a>
          </div>
        </div>`;
      if (left) el('retry').addEventListener('click', start);
      current = { keys: (e) => { if (e.key === 'Enter') location.hash = '#/learn'; } };
    }

    function results() {
      cancelAnimationFrame(raf);
      if (isReview) { reviewResults(); return; }
      const n = questions.length;
      const stars = starsFor(right / n);
      const before = S.lessonStars(lesson.id);
      const xp = right * XP_PER_ANSWER + Math.max(0, stars - before) * XP_PER_STAR;
      const oldLevel = S.levelInfo(S.state.progress.xp).level;
      const lessons = { ...S.state.progress.lessons, [lesson.id]: { stars: Math.max(before, stars) } };
      S.setState({ progress: { ...S.state.progress, xp: S.state.progress.xp + xp, lessons } });
      const newLevel = S.levelInfo(S.state.progress.xp).level;

      const idx = S.LESSONS.findIndex((l) => l.id === lesson.id);
      const nextLesson = S.LESSONS[idx + 1];
      const canGoOn = nextLesson && S.lessonOpen(nextLesson.id);
      el('bar').style.width = '100%';
      el('count').textContent = `${n} / ${n}`;
      body.innerHTML = `
        <div class="results">
          <h1>${stars ? 'Lesson complete!' : 'Keep practising'}</h1>
          <div class="big-stars">${starHtml(stars)}</div>
          <p class="score">${right} / ${n} right</p>
          <p class="xp-gain">+${xp} XP${newLevel > oldLevel ? ` · <b>Level ${newLevel}!</b>` : ''}</p>
          ${stars ? '' : `<p class="hint">Get at least ${Math.ceil(n * STAR_LIMITS[0])} right answers to earn a star and unlock the next lesson.</p>`}
          <div class="q-actions">
            <button class="btn" data-el="retry">Try again</button>
            ${canGoOn ? `<a class="btn big-play" href="#/learn/${nextLesson.id}">Next lesson →</a>` : '<a class="btn big-play" href="#/learn">Back to the path</a>'}
          </div>
        </div>`;
      if (stars) {
        const t = S.audio.now() + 0.1;
        [72, 76, 79, 84].forEach((m, i) => S.audio.playNote(m, t + i * 0.12, { gain: 0.35 }));
      }
      el('retry').addEventListener('click', start);
      current = { keys: (e) => { if (e.key === 'Enter' && canGoOn) location.hash = `#/learn/${nextLesson.id}`; } };
    }

    function onKey(e) {
      if (e.target.closest('input, textarea, select')) return;
      if (current && current.keys) current.keys(e);
    }
    window.addEventListener('keydown', onKey);

    // Note names changed: questions not answered yet are made again with the new names.
    S.ui.namingToggle(el('naming'), () => {
      if (!current || !current.q) return; // intro or results: nothing to redraw
      const seen = new Set();
      for (let i = answered ? qi + 1 : qi; i < questions.length; i++) questions[i] = makeQuestion(questions[i].src, seen);
      if (!answered) show();
    });

    drawFlame();
    intro();
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  };
})(window.Scales);
