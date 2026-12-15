// Learn: the guided path. Units of short lessons; each lesson unlocks the next
// one when it earns at least one star.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  const ICONS = ['♪', '↕', '☀', '☾', '◐', '△', '7', '◷', '⌂'];
  const stars = (n) => `<span class="stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(3 - n)}</span></span>`;

  function whenText(t) {
    const h = Math.max(1, Math.round((t - Date.now()) / 3600000));
    return h < 24 ? `in ${h} hour${h > 1 ? 's' : ''}` : `in ${Math.round(h / 24)} day${Math.round(h / 24) > 1 ? 's' : ''}`;
  }

  function reviewCard() {
    const due = S.review.due().length;
    const { total, next } = S.review.stats();
    const text = due
      ? `<b>${due} skill${due > 1 ? 's' : ''}</b> to practise from your mistakes.`
      : total
        ? `Nothing to review right now. Next review ${whenText(next)} (${total} skill${total > 1 ? 's' : ''} saved).`
        : 'Your mistakes will be saved here, so you can practise them again.';
    return `
      <div class="review-card${due ? ' due' : ''}">
        <div class="review-icon">↻</div>
        <div class="review-text"><h3>Review</h3><p>${text}</p></div>
        ${due ? '<a class="btn big-play" href="#/learn/review">Review now</a>' : ''}
      </div>`;
  }

  S.views.learn = function (root) {
    const total = S.LESSONS.length * 3;
    const got = S.LESSONS.reduce((sum, l) => sum + S.lessonStars(l.id), 0);
    const nextId = (S.LESSONS.find((l) => S.lessonOpen(l.id) && !S.lessonStars(l.id)) || {}).id;

    root.innerHTML = `
      <div class="tool-head">
        <a href="#/" class="back">← Home</a>
        <h1>Learn</h1>
        <span class="star-total"><span class="stars">★</span> ${got} / ${total}</span>
        <button class="chip" data-el="naming"></button>
      </div>
      ${S.pathCleared() ? `
      <div class="review-card endless-card due">
        <div class="review-icon">∞</div>
        <div class="review-text"><h3>Endless practice</h3><p>Path cleared! Keep going with exercises from every lesson to earn XP and levels.</p></div>
        <a class="btn big-play" href="#/learn/endless">Play</a>
      </div>` : ''}
      ${reviewCard()}
      <ol class="path">
        ${S.UNITS.map((u, ui) => {
          const open = S.lessonOpen(u.lessons[0].id);
          const done = u.lessons.every((l) => S.lessonStars(l.id) > 0);
          const current = u.lessons.some((l) => l.id === nextId);
          return `
          <li class="unit ${done ? 'done' : current ? 'next' : open ? '' : 'locked'}" style="--i:${ui}">
            <div class="unit-node">${open ? ICONS[ui] : '🔒'}</div>
            <div class="unit-card">
              <div class="unit-num">Unit ${ui + 1}</div>
              <h3>${u.title}</h3>
              <p>${u.desc}</p>
              <div class="lesson-list">
                ${u.lessons.map((l) => {
                  const ok = S.lessonOpen(l.id);
                  const n = S.lessonStars(l.id);
                  return ok
                    ? `<a class="lesson-chip${l.id === nextId ? ' next' : ''}" href="#/learn/${l.id}"><span>${l.title}</span>${stars(n)}</a>`
                    : `<span class="lesson-chip locked" title="Finish the lesson before to unlock it"><span>🔒 ${l.title}</span></span>`;
                }).join('')}
              </div>
            </div>
          </li>`;
        }).join('')}
      </ol>`;
    S.ui.namingToggle(root.querySelector('[data-el="naming"]'));
  };
})(window.Scales);
