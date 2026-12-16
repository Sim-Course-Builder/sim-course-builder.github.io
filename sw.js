/* GSPro Course Builder service worker: network first, cache as offline fallback. */
const CACHE = 'gspro-builder-v177';
const SHELL = ['./', 'index.html', 'styles.css', 'lib.js', 'mapreview.js', 'tracer.js', 'app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'content/version.json', 'content/COURSE_BUILD_PLAYBOOK.md', 'content/BUILD_STATUS_FORMAT.md', 'content/OPCD_Claude_Toolkit.zip', 'content/STEP_CARDS.md'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf('tracer-tiles') !== 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const key = req.url.split('?')[0].split('#')[0];
  // 1.1.27: always ask the server (skip the browser's 10-minute HTTP cache), so updates show straight away
  const fresh = req.mode === 'navigate' ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(new Request(req, { cache: 'no-cache' }));
  e.respondWith(fresh.then(function (res) {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(key, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(key).then(function (hit) { return hit || caches.match('index.html'); });
  }));
});
