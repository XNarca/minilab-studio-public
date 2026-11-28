/* Minimal service worker for PWA shell installability.
 * No aggressive runtime caching of user samples/audio files.
 * Status: IMPLEMENTED - NOT VERIFIED.
 */
const CACHE = 'mls-web-v2-shell';
const SCOPE_URL = new URL(self.registration.scope);
const BASE_PATH = SCOPE_URL.pathname.replace(/\/$/, '');
const toScopedPath = (p) => `${BASE_PATH}/${p}`.replace(/\/+/g, '/');
const SHELL = [
  toScopedPath(''),
  toScopedPath('index.html'),
  toScopedPath('src/style.css'),
  toScopedPath('src/main.js'),
  toScopedPath('src/audio/audio-engine.js'),
  toScopedPath('src/midi/midi-access.js'),
  toScopedPath('src/storage/sample-import.js'),
  toScopedPath('src/utils/logger.js'),
  toScopedPath('manifest.webmanifest'),
  toScopedPath('assets/icons/icon.svg'),
  toScopedPath('assets/icons/icon-192.png'),
  toScopedPath('assets/icons/icon-512.png')
];
const SHELL_SET = new Set(SHELL);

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
    event.respondWith(fetch(req).catch(() => caches.match(toScopedPath('index.html'))));
    return;
  }

  const path = url.pathname;
  if (SHELL_SET.has(path)) {
    event.respondWith(caches.match(req).then((c) => c || fetch(req)));
  }
});