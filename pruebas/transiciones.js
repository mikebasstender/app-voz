// Transiciones entre pantallas: que se vean, que terminen, que no tapen toques y que respeten "reducir movimiento".
// Uso: node pruebas/transiciones.js <carpeta de capturas>
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const perfil = { perfiles: [{ id: 'a1', nombre: 'Prueba', low: 48, high: 69, pasos: {}, dias: {}, calento: Date.now() }], activo: 'a1', notas: 'do' };
(async () => {
  const raiz = path.join(__dirname, '..'), out = process.argv[2], malas = [];
  const srv = http.createServer((q, r) => { const f = path.join(raiz, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'x/y' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`;
  const nav = await chromium.launch(), revisa = (n, ok) => { console.log(ok ? 'bien' : 'MAL', n); if (!ok) malas.push(n); };
  for (const [w, h, reducedMotion] of [[390, 844, 'no-preference'], [1280, 800, 'no-preference'], [390, 844, 'reduce']]) {
    const cx = await nav.newContext({ viewport: { width: w, height: h }, reducedMotion }), p = await cx.newPage(), con = reducedMotion !== 'reduce', t = `${w} ${reducedMotion}: `;
    p.on('pageerror', e => malas.push(e.message)); await cx.addInitScript(d => localStorage.setItem('segunda-voz.v1', d), JSON.stringify(perfil));
    await p.goto(url); await p.waitForTimeout(500);
    // Congela cada animación a la mitad y mide.
    const mitad = (abre, sel) => p.evaluate(async ([abre, sel]) => {
      (0, eval)(abre); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const e = document.querySelector(sel), as = e.getAnimations(); as.forEach(a => { a.pause(); a.currentTime = 90; });
      const c = getComputedStyle(e); window.pausadas = as; return { n: as.length, op: +c.opacity, ve: c.display !== 'none' };
    }, [abre, sel]);
    const sigue = async () => { await p.evaluate(() => window.pausadas.forEach(a => a.play())); await p.waitForTimeout(450); };
    const mide = async (n, abre, sel, queda) => {
      const m = await mitad(abre, sel); if (con) await p.screenshot({ path: path.join(out, `${w}-${n}.png`) });
      revisa(t + n + (con ? ' se anima' : ' sin animación'), con ? m.n > 0 && m.ve && m.op > 0 && m.op < 1 : m.n === 0 && m.ve === queda);
      await sigue(); const c = await p.evaluate(s => { const c = getComputedStyle(document.querySelector(s)); return [c.display !== 'none', c.opacity, c.transform]; }, sel);
      revisa(t + n + ' termina', queda ? c[0] && c[1] === '1' && c[2] === 'none' : !c[0]);
    };
    await mide('menu', "location.hash='ejercicios'; dispatchEvent(new Event('hashchange'))", '#v-ejercicios', true);
    await mide('leccion-abre', "abrirLeccion('registros')", '#d-leccion', true);
    await mide('leccion-cierra', "$('d-leccion').close()", '#d-leccion', false);
    await mide('ficha-abre', "abrirFicha(VOCALIZOS[0].id)", '#d-ficha', true);
    await mide('ficha-cierra', "$('d-ficha').close()", '#d-ficha', false);
    await mide('practica-abre', "$('d-play').showModal()", '#d-play', true);
    await mide('hoja', "hoja('Pausa', 'x', [])", '#pl-hoja', true);
    await mide('practica-cierra', "$('d-play').close()", '#d-play', false);
    await mide('cancion-abre', "$('d-cancion').showModal()", '#d-cancion', true);
    await mide('cancion-cierra', "$('d-cancion').close()", '#d-cancion', false);
    // Mientras se cierra, el contenido no se desacomoda.
    if (con) for (const [id, abre] of [['d-ficha', 'abrirFicha(VOCALIZOS[0].id)'], ['d-nueva', 'abrirNueva()'], ['d-leccion', "abrirLeccion('registros')"], ['d-cancion', "$('d-cancion').showModal()"], ['d-calibrar', "$('d-calibrar').showModal()"], ['d-play', "$('d-play').showModal()"]]) {
      const corre = await p.evaluate(async ([id, abre]) => {
        (0, eval)(abre); await new Promise(r => setTimeout(r, 400));
        const d = document.getElementById(id), cajas = () => { const y = d.getBoundingClientRect(); return [...d.children].map(x => { const c = x.getBoundingClientRect(); return [c.x - y.x, c.y - y.y, c.width]; }).flat(); };
        const a = cajas(); d.close(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const b = cajas(); await new Promise(r => setTimeout(r, 300));
        return Math.max(...a.map((v, i) => Math.abs(v - b[i])));
      }, [id, abre]); revisa(`${t}${id} no se desacomoda al cerrar`, corre < 1);
    }
    // Un toque justo al cerrar llega a la pantalla de abajo.
    const debajo = await p.evaluate(async () => { $('d-leccion').showModal(); await new Promise(r => setTimeout(r, 350)); $('d-leccion').close(); await new Promise(r => requestAnimationFrame(r)); return !document.elementFromPoint(innerWidth / 2, 300)?.closest('dialog'); });
    revisa(t + 'al cerrar no tapa los toques', debajo); await cx.close();
  }
  console.log('errores:', malas); await nav.close(); srv.close(); process.exit(malas.length ? 1 : 0);
})().catch(e => { console.error(e.message.slice(0, 600)); process.exit(1); });
