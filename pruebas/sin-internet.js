// La app dentro de una subcarpeta y luego sin servidor.
// Uso: node pruebas/sin-internet.js <carpeta de capturas>
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const dir = path.join(__dirname, '..'), base = '/app-voz/', malas = [], fuera = [], out = process.argv[2];
  const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
  const srv = http.createServer((q, r) => {
    const u = q.url.split('?')[0], f = u.startsWith(base) ? path.join(dir, u.slice(base.length) || 'index.html') : null;
    if (!f || !fs.existsSync(f)) { malas.push(u); r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'x/y' }); r.end(fs.readFileSync(f));
  });
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}${base}`;
  const nav = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const cx = await nav.newContext({ viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }), p = await cx.newPage(), errores = [];
  p.on('pageerror', e => errores.push(e.message)); p.on('request', q => { if (!q.url().startsWith(url)) fuera.push(q.url()); });
  await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await p.screenshot({ path: path.join(out, 'instalar.png') });
  console.log('aviso para el iPhone:', !(await p.locator('#vo-instalar').isHidden()));
  // Una demostración ya oída debe seguir disponible sin conexión; una nueva deja paso al piano.
  await p.waitForFunction(() => navigator.serviceWorker.controller); await p.evaluate(() => Audio_.traerVoz('nam', 60)); await p.waitForTimeout(300);
  srv.closeAllConnections(); await new Promise(r => srv.close(r));
  await p.reload(); await p.waitForFunction(() => Audio_.teclas, null, { timeout: 15000 });
  await p.evaluate(() => Audio_.abrir());
  const r = await p.evaluate(async () => { await document.fonts.load('700 20px Gabarito'); let reserva = false; const viejo = Audio_.ctx.createScriptProcessor; Audio_.ctx.createScriptProcessor = function (...a) { reserva = true; return viejo.apply(this, a); }; await crearMotor(Audio_.ctx, () => {}); return { muestras: Object.keys(Audio_.teclas).length, letra: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family), motorDirecto: !reserva }; });
  const voz = await p.evaluate(async () => [!!await Audio_.traerVoz('nam', 60), !!await Audio_.traerVoz('mua', 60)]); console.log('voz ya oída y voz nueva:', voz); if (!voz[0] || voz[1]) errores.push('voz sin conexión');
  console.log('sin internet:', JSON.stringify(r)); console.log('no encontrados:', malas, 'pedidos afuera:', fuera, 'errores:', errores);
  await nav.close(); process.exit(malas.length || fuera.length || errores.length || r.muestras !== 18 || !r.motorDirecto ? 1 : 0);
})().catch(e => { console.error(e.message.slice(0, 600)); process.exit(1); });
