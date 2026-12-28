// Lo escribe preparar.js: no editar a mano.
const V = 'segunda-voz-77e712b63112';
const VOZ = 'segunda-voz-cantada-b8d1950de0';
const LISTA = ["./","audio/piano/33.mp3","audio/piano/36.mp3","audio/piano/39.mp3","audio/piano/42.mp3","audio/piano/45.mp3","audio/piano/48.mp3","audio/piano/51.mp3","audio/piano/54.mp3","audio/piano/57.mp3","audio/piano/60.mp3","audio/piano/63.mp3","audio/piano/66.mp3","audio/piano/69.mp3","audio/piano/72.mp3","audio/piano/75.mp3","audio/piano/78.mp3","audio/piano/81.mp3","audio/piano/84.mp3","css/estilo.css","fuentes/figtree-latin-wght-normal.woff2","fuentes/gabarito-latin-wght-normal.woff2","iconos/180.png","iconos/192.png","iconos/512-recorte.png","iconos/512.png","index.html","js/alinear.js","js/app.js","js/audio.js","js/canciones.js","js/datos.js","js/dibujo.js","js/guia.js","js/instalar.js","js/lecciones.js","js/linea.js","js/motor.js","js/musica.js","js/practica.js","js/tono.js","js/voces.js","manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(LISTA.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('segunda-voz-') && k !== V && k !== VOZ).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\/audio\/voz\//.test(e.request.url)) return e.respondWith(caches.open(VOZ).then(async c => { const g = await c.match(e.request); if (g) return g; const r = await fetch(e.request); if (r.status === 200) c.put(e.request, r.clone()).catch(() => {}); return r; }));
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
