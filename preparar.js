// Correr antes de subir cualquier cambio: node preparar.js
// Escribe sw.js con la lista de archivos y una versión que sale de su contenido. Así, si algo
// cambia, cada aparato baja todo de nuevo y no mezcla archivos viejos con nuevos.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const lista = ['index.html', 'manifest.webmanifest', ...['css', 'js', 'audio', 'fuentes', 'iconos'].flatMap(d => fs.readdirSync(path.join(__dirname, d), { recursive: true }).map(f => d + '/' + String(f).split(path.sep).join('/')))]
  .filter(f => !/LICENCIA|^audio\/voz\//.test(f) && fs.statSync(path.join(__dirname, f)).isFile()).sort();
// Las voces cantadas pesan mucho para bajarlas todas: cada una se guarda la primera vez que suena.
const h = crypto.createHash('sha256'); lista.forEach(f => h.update(f).update(fs.readFileSync(path.join(__dirname, f))));
fs.writeFileSync(path.join(__dirname, 'sw.js'), `// Lo escribe preparar.js: no editar a mano.
const V = 'segunda-voz-${h.digest('hex').slice(0, 12)}';
const VOZ = 'segunda-voz-cantada-${require('./js/voces.js').VOCES_V}';
const LISTA = ${JSON.stringify(['./', ...lista])};
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(LISTA.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('segunda-voz-') && k !== V && k !== VOZ).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\\/audio\\/voz\\//.test(e.request.url)) return e.respondWith(caches.open(VOZ).then(async c => { const g = await c.match(e.request); if (g) return g; const r = await fetch(e.request); if (r.status === 200) c.put(e.request, r.clone()).catch(() => {}); return r; }));
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
`);
console.log(lista.length, 'archivos en la lista');
