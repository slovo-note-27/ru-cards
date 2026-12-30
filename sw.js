// 인터넷이 없어도 앱이 열리게 한다. 인터넷이 있으면 항상 새 파일을 먼저 받는다.
const CACHE = 'ru-cards-1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('ru-cards-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const own = FILES.map(f => new URL(f, self.registration.scope).href);
  const url = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || !own.includes(url)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(url, copy))); }
    return r;
  }).catch(() => caches.match(url).then(r => r || Response.error())));
});
