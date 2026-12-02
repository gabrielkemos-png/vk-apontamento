// VK Apontamento: guarda a casca do aplicativo para abrir mesmo sem internet (o sistema em si precisa de internet).
const VERSAO = 'vk-apontamento-v2';
const CASCA = ['./', 'index.html', 'offline.html', 'manifest.webmanifest', 'favicon.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(CASCA)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; // o sistema (Google) não passa por aqui
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(VERSAO).then((x) => x.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html').then((r) => r || caches.match('offline.html'))));
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req).then((resp) => { const c = resp.clone(); caches.open(VERSAO).then((x) => x.put(req, c)); return resp; })));
});
