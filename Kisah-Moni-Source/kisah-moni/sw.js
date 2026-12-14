/* Service worker sederhana: cache-first untuk aset inti.
   Prototype hanya; build asli memakai CDN bertanda tangan. */

const CACHE = 'kisah-moni-v50';
const quizClips = ['q1', 'q2', 'q3', 'q1-right', 'q2-right', 'q3-right', 'quiz-retry', 'feel', 'feel-thanks'];
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/app.css',
  './css/forest.css',
  './css/parents.css',
  './css/story.css',
  './css/layout.css',
  './css/fonts.css',
  ...['baloo-2-latin-500', 'baloo-2-latin-600', 'baloo-2-latin-700', 'baloo-2-latin-800',
    'nunito-latin-400', 'nunito-latin-600', 'nunito-latin-700', 'nunito-latin-800']
    .map((f) => `./assets/fonts/${f}-normal.woff2`),
  './js/app.js',
  './js/core/router.js',
  './js/core/store.js',
  './js/core/audio.js',
  './js/ui/kit.js',
  './js/ui/characters.js',
  './js/ui/character-art.js',
  './js/ui/scene.js',
  './js/ui/option-art.js',
  './js/ui/parent-tabs.js',
  './js/ui/stage.js',
  './js/ui/karaoke.js',
  './js/ui/book-covers.js',
  './js/data/story.js',
  './js/data/staging.js',
  './js/data/timings.js',
  './js/data/books.js',
  './js/screens/onboarding.js',
  './js/screens/child.js',
  './js/screens/parent.js',
  './js/screens/plans.js',
  './assets/icon.svg',
  ...['boy', 'girl', 'adult'].flatMap((profile) =>
    quizClips.map((clip) => `./assets/audio/${profile}/${clip}.mp3`)),
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const lists = await Promise.all(['characters', 'scenes'].map(async (group) => {
      const root = './assets/' + group + '/';
      const response = await fetch(root + 'files.json', { cache: 'reload' });
      if (!response.ok) throw new Error('Daftar ilustrasi gagal dimuat: ' + group);
      const names = await response.json();
      return names.map((name) => root + name);
    }));
    const assets = ASSETS.concat(...lists);
    const cache = await caches.open(CACHE);
    await cache.addAll(assets.map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(e.request);
        if (hit) return hit;
        /* Hanya navigasi halaman yang boleh jatuh ke index.html.
           Jangan pernah mengembalikan HTML untuk file audio. */
        if (e.request.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'Offline' });
      })
  );
});







