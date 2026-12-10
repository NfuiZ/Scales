// Learn: the guided path of units. Lessons arrive in Phase 3 of the roadmap.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';
  S.views = S.views || {};

  const UNITS = [
    { icon: '🎵', title: 'Notes & the fretboard', desc: 'Note names, sharps and flats, finding notes on the guitar.' },
    { icon: '📏', title: 'Intervals', desc: 'See, hear and name the distance between two notes.' },
    { icon: '☀️', title: 'The major scale', desc: 'The W W H W W W H pattern, on the circle and the fretboard.' },
    { icon: '🌙', title: 'Minor scales', desc: 'Natural, harmonic and melodic minor.' },
    { icon: '🎨', title: 'Modes', desc: 'Seven colours from one scale: Dorian, Lydian, Mixolydian…' },
    { icon: '🔺', title: 'Triads', desc: 'Major, minor, diminished and augmented chords.' },
    { icon: '🎹', title: '7th chords & chords in a key', desc: 'Richer chords and how they come from scales.' },
    { icon: '🥁', title: 'Rhythm', desc: 'Beats, subdivisions, time signatures and grooves.' },
    { icon: '🎯', title: 'Find the root', desc: 'Hear the root note of a song, helped by reference songs.' },
  ];

  S.views.learn = function (root) {
    root.innerHTML = `
      <div class="page-head">
        <h1>Learn</h1>
        <p>Follow the path. Each unit has short lessons with exercises; finish them to unlock the next one.</p>
      </div>
      <div class="notice">🚧 Lessons and exercises are being built (Phase 3 of the roadmap). Meanwhile, try the tools from the <a href="#/">home circle</a>.</div>
      <ol class="path">
        ${UNITS.map((u, i) => `
          <li class="unit ${i === 0 ? 'next' : 'locked'}" style="--i:${i}">
            <div class="unit-node">${i === 0 ? u.icon : '🔒'}</div>
            <div class="unit-card">
              <div class="unit-num">Unit ${i + 1}</div>
              <h3>${u.title}</h3>
              <p>${u.desc}</p>
              <div class="stars">☆☆☆</div>
            </div>
          </li>`).join('')}
      </ol>`;
  };
})(window.Scales);
