const PAGE = 'page-v1', FILES = 'files-v1', PICS = 'pics-v1'; // PICS: 모임 사진(App.html)
self.addEventListener('install', e => {
  e.waitUntil(caches.open(PAGE).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png', 'apple-touch-icon.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== PAGE && k !== FILES && k !== PICS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const fonts = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const page = url.origin === location.origin && (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html'));
  if (page) {
    e.respondWith(caches.open(PAGE).then(c => {
      const net = fetch(req, { cache: 'no-store' }).then(r => { if (r.ok) { c.put('./', r.clone()); return r; } return c.match('./').then(old => old || r); });
      const late = new Promise(ok => setTimeout(ok, 4000)).then(() => c.match('./'));
      return Promise.race([net, late.then(r => r || net)]).then(r => r || net).catch(() => c.match('./').then(r => r || Response.error()));
    }));
  } else if (url.origin === location.origin || fonts.test(req.url)) {
    e.respondWith(caches.open(FILES).then(c => c.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') c.put(req, r.clone());
      return r;
    }))));
  }
});
