/* PROFE.IA · service worker: funciona offline depois da primeira visita. */
const V = 'profeia-1e1ab79619';
const PRE = ["index.html", "laboratorio.html", "fundamentos.html", "uso-de-ia.html", "manifest.webmanifest", "assets/style.css", "assets/og.png", "assets/js/chat.js", "assets/js/jogos.js", "assets/js/jogos2.js", "assets/js/lab.js", "assets/js/main.js", "assets/js/mapa-geo.js", "assets/js/mapa.js", "assets/js/palavras.js", "assets/js/pwa.js", "assets/js/voces.js", "assets/fonts/fraunces-latin-400-italic.woff2", "assets/fonts/fraunces-latin-400-normal.woff2", "assets/fonts/fraunces-latin-600-italic.woff2", "assets/fonts/fraunces-latin-700-normal.woff2", "assets/fonts/fraunces-latin-900-normal.woff2", "assets/fonts/source-sans-3-latin-400-normal.woff2", "assets/fonts/source-sans-3-latin-700-normal.woff2", "assets/fonts/source-serif-4-latin-400-italic.woff2", "assets/fonts/source-serif-4-latin-400-normal.woff2", "assets/fonts/source-serif-4-latin-600-normal.woff2", "assets/icons/apple-touch-icon.png", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/icon-maskable-512.png", "assets/covers/c1.webp", "assets/covers/c2.webp", "assets/covers/c3.webp", "assets/covers/c4.webp", "assets/covers/c5.webp", "assets/covers/g1.webp", "assets/covers/g2.webp", "assets/covers/g3.webp", "assets/covers/g4.webp", "assets/covers/g5.webp", "assets/covers/hidalgo.webp", "assets/covers/vol1.webp", "assets/covers/vol2.webp", "assets/covers/vol3.webp", "assets/covers/vol4.webp", "assets/covers/yonkoma.webp"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(PRE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('profeia-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })
      .catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => {
    const net = fetch(r).then(res => { if (res.ok && !r.headers.has('range')) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => m);
    return m || net;
  }));
});
