// Offline-Speicher der App. Bei jeder neuen Version die Zahl erhöhen, sonst behalten Geräte die alte.
const VERSION = 'griff-202612230015';
const DATEIEN = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache:'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('griff-') && n !== VERSION && n !== 'griff-schrift').map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  const schrift = /(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname) && u.hostname.startsWith('fonts.');
  if (u.origin !== location.origin && !schrift) return;
  e.respondWith((async () => {
    const c = await caches.open(schrift ? 'griff-schrift' : VERSION), da = await c.match(e.request, { ignoreSearch:!schrift });
    if (da) return da;
    try { const r = await fetch(e.request); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }
    catch { return (e.request.mode === 'navigate' && await c.match('index.html')) || Response.error(); }
  })());
});
