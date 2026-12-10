// Learn: the guided path. Units of short lessons; each lesson unlocks the next
// one when it earns at least one star.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  const ICONS = ['♪', '↕', '☀', '☾', '◐', '△', '7', '◷', '⌂'];
  const stars = (n) => `<span class="stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(3 - n)}</span></span>`;

  S.views.learn = function (root) {
    const total = S.LESSONS.length * 3;
    const got = S.LESSONS.reduce((sum, l) => sum + S.lessonStars(l.id), 0);
    const nextId = (S.LESSONS.find((l) => S.lessonOpen(l.id) && !S.lessonStars(l.id)) || {}).id;

    root.innerHTML = `
      <div class="page-head">
        <h1>Learn</h1>
        <p>Follow the path: each lesson is a short explanation and a few exercises. Earn at least one star to unlock the next one.</p>
        <div class="learn-stats">${S.xpBarHtml(true)}<span class="star-total"><span class="stars">★</span> ${got} / ${total}</span></div>
      </div>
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

  };
})(window.Scales);
