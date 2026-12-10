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
  };

  const main = document.getElementById('app');

  function route() {
    S.audio.stopAll();
    const path = location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
    const view = ROUTES[path] || ROUTES[''];
    main.innerHTML = '';
    main.className = 'view-' + (path.replace('/', '-') || 'home');
    view(main);
    document.querySelectorAll('[data-nav]').forEach((a) => {
      a.classList.toggle('active', path === a.dataset.nav || path.startsWith(a.dataset.nav + '/'));
    });
    window.scrollTo(0, 0);
  }

  function updateTopbar() {
    const p = S.state.progress;
    document.getElementById('topbar-xp').innerHTML = S.xpBarHtml(false);
    document.getElementById('stat-streak').textContent = p.streak;
    document.getElementById('naming-toggle').textContent = S.state.naming === 'solfege' ? 'Do Ré Mi' : 'C D E';
  }

  document.getElementById('naming-toggle').addEventListener('click', () => {
    S.setState({ naming: S.state.naming === 'solfege' ? 'letters' : 'solfege' });
    updateTopbar();
    route(); // redraw the current view with the new names
  });

  const volume = document.getElementById('volume');
  volume.value = S.state.volume;
  S.audio.setVolume(+S.state.volume);
  volume.addEventListener('input', () => {
    S.audio.setVolume(+volume.value);
    S.setState({ volume: +volume.value });
  });

  window.addEventListener('hashchange', route);
  updateTopbar();
  route();
})(window.Scales);
