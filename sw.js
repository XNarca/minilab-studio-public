/* Minimal service worker for PWA shell installability.
 * No aggressive runtime caching of user samples/audio files.
 * Status: IMPLEMENTED - NOT VERIFIED.
 */
const CACHE = 'mls-web-v1-shell';
const SHELL = [
  './',
  './index.html',
  './src/style.css',
  './src/main.js',
  './src/audio/audio-engine.js',
  './src/midi/midi-access.js',
  './src/storage/sample-import.js',
  './src/utils/logger.js',
  './manifest.webmanifest',
  './assets/icons/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Network-first for navigation, cache fallback for shell; avoid caching arbitrary content.
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => caches.match('./index.html')));
    return;
  }
  if (SHELL.some((p) => url.pathname.endsWith(p.replace('./', '/')) || (p === './' && url.pathname.endsWith('/')))) {
    event.respondWith(caches.match(req).then((c) => c || fetch(req)));
  }
});