// Giữ app trong máy để mở được khi mất mạng. Có mạng thì luôn lấy bản mới nhất.
const C = 'so-chi-tieu-2';
const FILES = ['./', 'bao-cao.js?v=2', 'luu-tru.js?v=1', 'jspdf.umd.min.js', 'Regular.ttf', 'Medium.ttf', 'SemiBold.ttf', 'Bold.ttf', 'icon-yen.png', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
const BIG = /\.(ttf|png)$|jspdf/;
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('so-chi-tieu-') && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(key);
    if (old && BIG.test(u.pathname)) return old;
    const net = fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok && !r.redirected) e.waitUntil(c.put(key, r.clone())); return r });
    if (!old) return net;
    net.catch(() => {});
    return Promise.race([net.then((r) => r.ok ? r : old, () => old), new Promise((ok) => setTimeout(() => ok(old), 2500))]);
  })());
});
