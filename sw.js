// Offline support: keeps a copy of every file of the app on the phone.
// Change VERSION when you change any file, so phones download the new copy.
const VERSION = 'scales-v3';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'img/icon.svg',
  'img/icon-180.png',
  'img/icon-192.png',
  'img/icon-512.png',
  'js/theory.js',
  'js/audio.js',
  'js/state.js',
  'js/loop.js',
  'js/rhythms.js',
  'js/exercises.js',
  'js/lessons.js',
  'js/ui/circle.js',
  'js/ui/fretboard.js',
  'js/ui/clock.js',
  'js/ui/controls.js',
  'js/views/home.js',
  'js/views/learn.js',
  'js/views/explorer-tool.js',
  'js/views/rhythm.js',
  'js/views/lesson.js',
  'js/app.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first, so updates arrive when online; the saved copy when offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
