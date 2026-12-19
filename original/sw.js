/* Dashboarding.ai service worker — network-first shell + graceful offline holding state.
   Network-first so an evolving living environment always serves the latest build when online,
   while still holding an offline copy of the app shell. */
const CACHE = 'dbai-v3';
const SHELL = ['./Dashboarding.dc.html', './Logo.dc.html', './support.js', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];
const OFFLINE_HTML = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dashboarding.ai</title><style>html,body{margin:0;height:100%;background:#F4F1EA;color:#12171A;font-family:Georgia,serif;display:flex;align-items:center;justify-content:center;text-align:center}div{max-width:30ch;padding:24px}p{opacity:.7;font-size:15px;line-height:1.5}h1{font-weight:500;font-size:26px;margin:0 0 10px}</style><div><h1>You are offline.</h1><p>The movement is still here. Reconnect and it returns exactly where you left it.</p></div>';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res && res.status === 200 && (res.type === 'basic' || res.type === 'default' || res.type === 'cors')) {
        cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch (err) {
      const cached = await cache.match(req);
      if (cached) return cached;
      if (req.mode === 'navigate') return new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html' } });
      return new Response('', { status: 504 });
    }
  })());
});
