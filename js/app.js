// App shell: hash router and top bar.
window.Scales = window.Scales || {};
(function (S) {
  'use strict';

  const ROUTES = {
    '': S.views.home,
    learn: S.views.learn,
    explore: S.views.home,
    'explore/scales': S.views.scales,
    'explore/chords': S.views.chords,
    'explore/fretboard': S.views.fretboard,
    'explore/metronome': S.views.metronome,
    'explore/rhythm': S.views.rhythm,
    'explore/songs': S.views.songs,
  };

  const main = document.getElementById('app');
  let cleanup = null;

  function route() {
    S.audio.stopAll();
    S.stopAllLoops();
    if (cleanup) cleanup();
    const path = location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
    const lessonId = path.startsWith('learn/') ? path.slice(6) : null;
    const view = lessonId ? (m) => S.views.lesson(m, lessonId) : ROUTES[path] || ROUTES[''];
    main.innerHTML = '';
    main.className = 'view-' + (lessonId ? 'lesson' : path.replace('/', '-') || 'home');
    cleanup = view(main) || null; // a view may return a cleanup function
    window.scrollTo(0, 0);
  }

  function updateTopbar() {
    document.getElementById('topbar-xp').innerHTML = S.xpBarHtml(false);
    document.getElementById('naming-toggle').textContent = S.state.naming === 'solfege' ? 'Do Ré Mi' : 'C D E';
  }

  document.getElementById('naming-toggle').addEventListener('click', () => {
    S.setState({ naming: S.state.naming === 'solfege' ? 'letters' : 'solfege' });
    updateTopbar();
    route(); // redraw the current view with the new names
  });

  S.onState((patch) => { if (patch.progress) updateTopbar(); });
  window.addEventListener('hashchange', route);
  updateTopbar();
  route();
})(window.Scales);
