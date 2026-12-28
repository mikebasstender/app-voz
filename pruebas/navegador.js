// Pruebas en Chrome con un cantante simulado.
// Uso: node pruebas/navegador.js <ejercicios|ejemplos|voces|canciones|pantallas|rango|congelado|muestra> <carpeta de capturas>
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), [, , cual, out] = process.argv;
const perfil = { perfiles: [{ id: 'a1', nombre: 'Prueba', low: 48, high: 69, pasos: { '1.1': { hist: [1, 1, 0, 1, 1], superado: true } }, dias: {}, calento: Date.now() }], activo: 'a1', notas: 'do' };
const errores = [];
let nav, url;
async function abrir(w, h, { esquema = 'light', datos = perfil } = {}) {
  const cx = await nav.newContext({ viewport: { width: w, height: h }, colorScheme: esquema });
  await cx.addInitScript(d => {
    if (d && !localStorage.getItem('segunda-voz.v1')) localStorage.setItem('segunda-voz.v1', JSON.stringify(d));
    navigator.mediaDevices.getUserMedia = async () => {
      const c = Audio_.ctx || (Audio_.ctx = new AudioContext()), d = c.createMediaStreamDestination(), o = c.createOscillator(), g = c.createGain(), f = c.createGain();
      o.type = 'sawtooth'; g.gain.value = f.gain.value = 0; const de = c.createDelay(1); de.delayTime.value = window.viaje || 0; o.connect(g); g.connect(de); f.connect(de); de.connect(d); o.start();
      window.voz = m => { if (m == null) g.gain.value = 0; else { o.frequency.value = aHz(m); g.gain.value = 0.2; } };
      const nb = Object.getPrototypeOf(Audio_).nb || Audio_.nuevoBus; Object.getPrototypeOf(Audio_).nb = nb;
      Audio_.nuevoBus = function () { nb.call(this); if (window.fuga) this.bus.g.connect(f); f.gain.value = window.fuga ? 0.6 : 0; };
      return d.stream;
    };
    window.cantar = (desv, cancion) => { clearInterval(window.iv); window.iv = setInterval(() => {
      if (!window.voz) return;
      if (cancion) { const o = C.lin?.[C.linea]?.[Math.round(posAhora() / SALTO)]; return voz(C.suena && o === o && o != null ? o + C.tono + desv : null); }
      if (!S.corre?.canta0) return voz(null);
      const t = Audio_.ahora - S.corre.canta0, n = S.ej.segunda.find(n => t >= n.t && t < n.t + n.d); voz(n ? n.m + desv : null);
    }, 8); };
  }, datos);
  const p = await cx.newPage();
  p.on('pageerror', e => errores.push(e.message)); p.on('console', m => m.type() === 'error' && !/fonts|ERR_|Failed to load/.test(m.text()) && errores.push(m.text()));
  await p.goto(url); await p.waitForTimeout(200);
  p.foto = n => p.screenshot({ path: path.join(out, n + '.png') });
  p.cabe = async n => { const s = await p.evaluate(() => { const d = [...document.querySelectorAll('dialog[open]')].pop(); return Math.max(document.documentElement.scrollWidth - innerWidth, d ? d.scrollWidth - d.clientWidth : 0); }); if (s > 0) errores.push(`desborde ${n}: ${s}px`); };
  p.ir = async v => { await p.locator(`a[href="#${v}"]:visible`).click(); await p.waitForTimeout(150); };
  p.txt = s => p.textContent(s);
  return p;
}
function wav(notas, amp = 0.25, antes = 0.5) {
  const sr = 22050, ds = Array(Math.round(antes * sr)).fill(0); for (let g = 0; g < 4; g++) for (let i = 0; i < 0.6 * sr; i++) ds.push(Math.round(9000 * Math.sin(2 * Math.PI * 1100 * i / sr) * Math.exp(-i / sr / 0.015)));
  for (const [m, d] of notas) for (let i = 0; i < d * sr; i++) { let x = 0; if (m) for (let k = 1; k < 6; k++) x += Math.sin(2 * Math.PI * 440 * 2 ** ((m - 69) / 12) * k * i / sr) / k; ds.push(Math.round(x * amp * 14000 * Math.min(1, i / 300, (d * sr - i) / 300))); }
  const b = Buffer.alloc(44 + ds.length * 2); b.write('RIFF'); b.writeUInt32LE(36 + ds.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(ds.length * 2, 40); ds.forEach((x, i) => b.writeInt16LE(x, 44 + i * 2)); return b;
}
const pruebas = {
  async oido() {
    const p = await abrir(390, 844); const fin = () => p.waitForFunction(() => !document.getElementById('pl-hoja').hidden, null, { timeout: 65000 }).then(async () => (await p.txt('#pl-hoja h2')) + ' | ' + (await p.txt('#pl-hoja p')));
    await p.ir('ejercicios'); await p.click('#saltos button:has-text("Percepción")'); await p.waitForTimeout(200); await p.foto('oido-cat'); await p.click('.tarjeta:has-text("Cómo oír")'); await p.cabe('leccion'); await p.keyboard.press('Escape');
    await p.click('#saltos button:has-text("Voz de pecho")'); await p.waitForTimeout(200); await p.foto('registros-cat'); await p.click('.tarjeta:has-text("Pecho, cabeza")'); await p.foto('leccion'); console.log('videos:', await p.locator('.videos a').count()); await p.keyboard.press('Escape');
    await p.click('.tarjeta:has-text("Busca la fundamental")'); await p.foto('oido-ficha'); await p.evaluate(() => cantar(0)); await p.click('#fi-ir'); await p.waitForFunction(() => S.cuadros.at(-1)?.t > 4.6, null, { timeout: 20000 }); await p.foto('oido-canta'); await p.waitForFunction(() => S.cuadros.at(-1)?.t > 5.9, null, { timeout: 20000 }); await p.foto('oido-respuesta'); console.log('fundamental:', await fin()); await p.click('#pl-hoja button:has-text("Salir")'); await p.keyboard.press('Escape');
  },
  async registros() {
    const p = await abrir(390, 844); const fin = () => p.waitForFunction(() => !document.getElementById('pl-hoja').hidden, null, { timeout: 65000 }).then(async () => (await p.txt('#pl-hoja h2')) + ' | ' + (await p.txt('#pl-hoja p')));
    await p.ir('ejercicios'); await p.evaluate(() => cantar(0)); await p.click('.tarjeta:has-text("U que baja")'); await p.click('#fi-ir'); console.log('cabeza:', await fin()); await p.foto('registro-fin'); await p.click('#pl-hoja button:has-text("Salir")'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    await p.ir('perfil').catch(() => p.click('a.yo')); await p.locator('#vo-cambio').scrollIntoViewIfNeeded(); await p.click('[data-c="1"]'); await p.click('[data-k="-1"]'); console.log('cambio y cabeza:', await p.txt('#vo-c'), await p.txt('#vo-k')); await p.cabe('perfil'); await p.foto('cambio');
  },
  // Un aparato que tarda 190 ms en ir y volver, como una interfaz de audio en Windows.
  async calibrar() {
    const p = await abrir(390, 844); await p.evaluate(() => { window.viaje = 0.19; window.fuga = true; });
    const corrimiento = () => p.evaluate(() => { const ds = []; S.ej.segunda.forEach((n, i) => { const a = S.ej.segunda[i - 1]; if (!a || a.m === n.m) return; const q = S.cuadros.find(q => q.t > n.t - 0.3 && q.m != null && Math.abs(q.m - n.m) < 0.4); if (q) ds.push(q.t - n.t); }); return Math.round(mediana(ds) * 1000); });
    const practica = async () => { await p.evaluate(() => { window.fuga = false; Audio_.cerrarMicro(); cantar(0); oido = 'ok'; }); await p.ir('ejercicios'); await p.click('.tarjeta:has-text("Ñam que baja")'); await p.click('#fi-ir'); await p.waitForFunction(() => S.cuadros.at(-1)?.t > 9, null, { timeout: 25000 }); const x = await corrimiento(); await p.click('#pl-p'); await p.click('#pl-hoja button:has-text("Terminar")'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(150); return x; };
    const antes = await practica(); await p.evaluate(() => { clearInterval(iv); window.fuga = true; });
    await p.ir('perfil').catch(async () => { await p.click('a.yo'); }); await p.click('#v-perfil [data-calibrar]'); await p.click('#cl-ir'); await p.waitForFunction(() => !calibrando, null, { timeout: 12000 }); console.log(await p.txt('#cl-e')); await p.cabe('calibrar'); await p.foto('calibrar');
    await p.keyboard.press('Escape'); await p.waitForTimeout(150); const despues = await practica(); console.log('la voz se dibujaba', antes, 'ms tarde; ahora', despues, 'ms'); if (Math.abs(despues) > 35) errores.push('sigue a destiempo');
    await p.evaluate(() => { window.fuga = false; clearInterval(iv); }); await p.ir('perfil'); await p.click('#v-perfil [data-calibrar]'); await p.click('#cl-ir'); await p.waitForFunction(() => !calibrando, null, { timeout: 12000 }); console.log('en silencio:', await p.txt('#cl-e')); await p.click('[data-ms="10"]'); console.log('a mano:', await p.txt('#cl-v'));
  },
  // La muestra cantada: escucha lo que suena y lo compara, nota por nota, con lo que se ve.
  async muestra() {
    const malo = (c, m) => { if (!c) errores.push(m); };
    const oye = (p, seg = 1) => p.evaluate(async () => {
      const hasta = f => new Promise(r => { const v = () => f() ? r() : setTimeout(v, 5); v(); }); await hasta(() => S.corre?.muestra);
      const d = S.corre.muestra, A = Audio_, an = A.ctx.createAnalyser(), b = new Float32Array(4096); an.fftSize = 4096; A.bus.g.connect(an);
      // El primer sonido es el acorde o el aire; las notas se leen con el mismo detector del afinador.
      const t0 = A.ahora, dur = d.dur, q = [];
      await hasta(() => { an.getFloatTimeDomainData(b); const hz = detectarTono(b, A.ctx.sampleRate); let e = 0; for (const x of b) e += x * x; q.push({ t: A.ahora - t0 - 0.3 - 0.045, m: hz && aMidi(hz), e: Math.sqrt(e / 4096) }); return A.ahora - t0 > dur + 0.4 || S.corre?.canta0; });
      const oct = d.oct || 0, difs = d.segunda.filter(n => n.hasta == null).map(n => { const v = q.filter(x => x.m && x.t > n.t + n.d * 0.35 && x.t < n.t + n.d * 0.9).map(x => x.m - n.m - oct); return v.length ? Math.round(mediana(v) * 100) : null; });
      return { voz: !!(d.voz || d.voces), oct, ton: d.acordes?.[0]?.m, estado: document.getElementById('pl-e').textContent, sil: d.segunda.map(n => n.silaba).join(' '), difs, fuerza: +Math.max(...q.map(x => x.e)).toFixed(3) };
    });
    await Promise.all([[390, 844, 'light', 48, 69, ['mima', 'trinos', 'boca', 'sirena', 'triada-mayor', 'soplos']], [1280, 800, 'dark', 41, 62, ['nam', 'mayor-ancla', 'solo-tercera']], [390, 844, 'light', 60, 79, ['mm-ma', 'galope', 'hu-du']]].map(async ([w, h, esquema, low, high, ids]) => {
      const p = await abrir(w, h, { esquema, datos: { ...perfil, perfiles: [{ ...perfil.perfiles[0], low, high }] } });
      for (const id of ids) {
        await p.evaluate(id => abrirFicha(id), id); await p.click('#fi-ir'); const o = oye(p); await p.waitForFunction(() => S.corre?.muestra); await p.waitForTimeout(3200); if (id === ids[0]) await p.cabe('muestra'); await p.foto(`muestra-${id}`); const r = await o;
        console.log(low, id, JSON.stringify(r)); malo(r.fuerza > 0.02, 'muda ' + id); malo(!r.ton || r.voz, 'sin voz ' + id); malo(r.difs.filter(x => x == null || Math.abs(x) > 40).length <= r.difs.length * 0.2, 'desafinada ' + id);
        await p.waitForFunction(() => S.corre?.canta0 || S.corre?.ini != null, null, { timeout: 5000 }); malo(await p.locator('#pl-sal').isHidden(), 'saltar sigue');
        await p.click('#pl-p'); await p.click('#pl-hoja button:has-text("Terminar")'); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
      }
      if (w > 1000) return;
      // Saltar, y repetir sin volver a oírla; escuchar y detener desde la ficha.
      await p.evaluate(() => abrirFicha('mum')); await p.click('#fi-oir'); await p.waitForTimeout(600); console.log('ficha:', await p.txt('#fi-ot'), await p.evaluate(() => Audio_.bus?.nodos.length)); await p.click('#fi-oir'); malo(await p.txt('#fi-ot') === 'Escuchar', 'no se detiene');
      await p.click('#fi-ir'); await p.click('#pl-sal'); await p.waitForFunction(() => S.corre?.canta0, null, { timeout: 2000 }); console.log('tras saltar:', await p.txt('#pl-e')); await p.evaluate(() => { parar(); empezar(); }); await p.waitForTimeout(500); malo(await p.evaluate(() => !S.corre.muestra), 'repite la muestra');
      await p.click('#pl-p'); await p.click('#pl-hoja button:has-text("Terminar")');
    }));
    // Sin la grabación suena el piano, y la práctica sigue.
    const p = await abrir(390, 844); await p.evaluate(() => { const f = fetch; window.fetch = (u, ...a) => /audio\/voz/.test(u) ? Promise.reject(new Error('sin red')) : f(u, ...a); }); await p.evaluate(() => abrirFicha('nam')); await p.click('#fi-ir'); const r = await oye(p); console.log('sin voz:', JSON.stringify(r)); malo(!r.voz && r.fuerza > 0.02, 'sin reserva');
  },
  // Graba lo que suena y mide ataque, afinación y volumen.
  async piano() {
    const p = await abrir(390, 844); await p.waitForFunction(() => Audio_.teclas, null, { timeout: 15000 });
    const r = await p.evaluate(async () => {
      const graba = async (seg, f) => { const o = new OfflineAudioContext(2, 48000 * seg, 48000), a = Audio_.ctx, b = Audio_.bus; Audio_.ctx = o; Audio_.bus = null; Audio_.nuevoBus(); f(); const x = (await o.startRendering()).getChannelData(0); Audio_.ctx = a; Audio_.bus = b; return x; };
      const err = [], ataque = [], nivel = [];
      for (let m = 36; m <= 84; m++) { const x = await graba(1.6, () => Audio_.nota(m, 0.2, 1.2, 0.32, 'guia')); // Afinación de la fundamental (del segundo armónico en los graves, donde se oye más).
        const q = m < 56 ? 2 : 1; let mej = [0, 0]; for (let c = -20; c <= 20; c++) { const w = 2 * Math.PI * q * aHz(m + c / 100) / 48000; let u = 0, z = 0; for (let i = 0; i < 48000; i++) { const v = x[i + 12000] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / 48000)); u += v * Math.cos(w * i); z += v * Math.sin(w * i); } if (u * u + z * z > mej[0]) mej = [u * u + z * z, c]; }
        err.push(Math.abs(mej[1])); let pk = 0, ip = 0; for (let i = 0; i < 24000; i++) if (Math.abs(x[i]) > pk) { pk = Math.abs(x[i]); ip = i; } let i0 = 0; while (Math.abs(x[i0]) < pk * 0.05) i0++; ataque.push([(i0 / 48 - 200), (ip - i0) / 48]); nivel.push(pk); }
      const mm = a => [Math.min(...a), Math.max(...a)].map(v => +v.toFixed(2)); const e = crearVocalizo('nam', yo());
      const x = await graba(12, () => { e.acordes.slice(0, 2).forEach(a => Audio_.acorde(a.m, a.t, 1.1, 0.14)); e.segunda.filter(n => n.t < 11).forEach(n => Audio_.nota(n.m, n.t, n.d * 0.97, 0.32, 'guia', null, acento(e, n))); });
      return { errorCentesimas: mm(err), peores: err.map((v, i) => [i + 36, +v.toFixed(1)]).filter(v => v[1] > 3).join(" "), entradaMs: mm(ataque.map(a => a[0])), subidaMs: mm(ataque.map(a => a[1])), pico: mm(nivel), picoEjercicio: +x.reduce((a, v) => Math.max(a, Math.abs(v)), 0).toFixed(2), acentos: e.segunda.slice(0, 5).map(n => acento(e, n)), x: Array.from(x, v => Math.round(Math.max(-1, Math.min(1, v)) * 32767)) };
    });
    const b = Buffer.alloc(44 + r.x.length * 2); b.write('RIFF'); b.writeUInt32LE(36 + r.x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(48000, 24); b.writeUInt32LE(96000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(r.x.length * 2, 40); r.x.forEach((v, i) => b.writeInt16LE(v, 44 + i * 2)); fs.writeFileSync(path.join(out, 'piano.wav'), b); delete r.x;
    console.log(JSON.stringify(r)); if (r.errorCentesimas[1] > 5) errores.push('piano desafinado'); if (r.picoEjercicio > 0.99) errores.push('satura');
  },
  async ejercicios() {
    const p = await abrir(390, 844);
    const fin = () => p.waitForFunction(() => !document.getElementById('pl-hoja').hidden, null, { timeout: 60000 }).then(async () => (await p.txt('#pl-hoja h2')) + ' | ' + (await p.txt('#pl-hoja p')));
    const abre = async (t, donde = 'ejercicios') => { await p.ir(donde); await p.click(`.tarjeta:has-text("${t}")`); };
    await abre('Terceras en melodía', 'segundas'); await p.cabe('ficha'); await p.foto('ficha');
    await p.click('#fi-ej .oir'); await p.waitForTimeout(700); console.log('escuchar:', await p.txt('#fi-ej .oir'));
    await p.evaluate(() => { window.fuga = true; S.oyo = '3.2'; }); await p.click('#fi-ir'); console.log('fuga:', await fin());
    await p.evaluate(() => { window.fuga = false; cantar(0); }); await p.click('#pl-hoja button >> nth=0');
    await p.waitForFunction(() => S.cuadros.length > 60, null, { timeout: 20000 }); await p.foto('play-escucha');
    await p.click('#pl-p'); const a = await p.evaluate(() => Audio_.ahora); await p.waitForTimeout(700); console.log('pausa detiene el tiempo:', await p.evaluate(() => Audio_.ahora) - a < 0.05); await p.click('#pl-hoja button >> nth=0');
    await p.waitForFunction(() => S.cuadros.at(-1)?.t > 2.2, null, { timeout: 20000 }); await p.foto('play-canta');
    console.log('3.2:', await fin()); await p.foto('play-fin'); await p.click('#pl-hoja button:has-text("Salir")');
    await p.waitForTimeout(150); console.log('micro apagado:', await p.evaluate(() => !Audio_.stream)); await p.keyboard.press('Escape');
    await p.evaluate(() => cantar(-0.8)); await abre('Vocales'.replace('V', 'Cinco v')); await p.click('#fi-ir'); await p.waitForTimeout(5000); await p.foto('play-vocales'); console.log('vocales bajo:', await fin());
    await p.click('#pl-hoja button:has-text("Salir")'); await p.keyboard.press('Escape');
    await abre('Soplos cortos'); await p.click('#fi-ir'); await p.waitForTimeout(2300); await p.foto('play-aire'); await p.keyboard.press('Escape'); console.log('escape pausa:', await p.txt('#pl-hoja h2')); await p.click('#pl-hoja button:has-text("Terminar")'); await p.keyboard.press('Escape');
    await p.ir('afinador'); await p.click('#af-ir'); await p.evaluate(() => { clearInterval(iv); voz(57.05); }); await p.waitForTimeout(2300); console.log('afinador:', await p.txt('#af-n'), await p.txt('#af-e'), await p.txt('#af-f')); await p.cabe('afinador'); await p.foto('afinador');
    await p.ir('perfil'); await p.foto('perfil'); await p.cabe('perfil');
  },
  // Ejemplos por partes: afinación y tiempo de cada grabación, el reproductor y la primera vuelta de la práctica.
  async ejemplos() {
    const malo = (c, m) => { if (!c) errores.push(m); };
    const uno = async () => {
      const p = await abrir(390, 844), r = await p.evaluate(async () => {
        const out = [];
        for (const id of Object.keys(EJEMPLOS)) { const e = ejemploDe(id); for (const k of ['p', 'o', 'tu']) if (e[k].length) {
          const b = await Audio_.traerFrase(`${id}-${k}`), x = b.getChannelData(0), l = e[k], ini = l[0].t, w = [];
          for (let s = 0; s < b.duration - 0.1; s += 0.01) { const hz = detectarTono(x.subarray(Math.round(s * 44100), Math.round(s * 44100) + 4096), 44100); w.push(hz ? aMidi(hz) : null); }
          const en = s => w[Math.round((s + VOCES_ANTES - 0.046) * 100)], error = r => mediana(l.map(n => { const q = []; for (let s = n.t + n.d * 0.3; s < n.t + n.d * 0.85; s += 0.01) { const v = en(s - ini + r); if (v != null) q.push(v - n.m); } return q.length ? Math.abs(mediana(q)) * 100 : 999; }));
          const notas = l.map(n => { const q = []; for (let s = n.t + n.d * 0.35; s < n.t + n.d * 0.85; s += 0.01) { const v = en(s - ini); if (v != null) q.push(v - n.m); } return q.length ? Math.round(mediana(q) * 100) : null; });
          // Momento del cambio entre notas distintas, frente al escrito.
          const cambios = l.slice(1).map((n, i) => { const a = l[i]; if (a.m === n.m || n.t - a.t - a.d > 0.05) return null; for (let s = n.t - 0.25; s < n.t + 0.25; s += 0.01) { const v = en(s - ini); if (v != null && Math.abs(v - n.m) < Math.abs(v - a.m) && Math.abs(v - n.m) < 0.6) return Math.round((s - n.t) * 1000); } return null; }).filter(v => v != null);
          out.push({ id: `${id}-${k}`, notas, cambio: cambios.length ? mediana(cambios) : null });
        } } return out;
      });
      const mal = r.filter(x => x.notas.some(v => v == null || Math.abs(v) > 35)); console.log(r.length, 'grabaciones; peor nota', Math.max(...r.flatMap(x => x.notas.map(v => Math.abs(v ?? 999)))), 'centésimas; cambios de nota (ms)', Math.min(...r.map(x => x.cambio ?? 0)), 'a', Math.max(...r.map(x => x.cambio ?? 0)));
      mal.forEach(x => console.log('desafina', x.id, x.notas.join(' '))); malo(!mal.length, 'ejemplos desafinados'); console.log('cambios:', r.filter(x => x.cambio != null).map(x => x.id + ' ' + x.cambio).join(', ')); malo(r.every(x => x.cambio == null || Math.abs(x.cambio) < 110), 'ejemplos a destiempo');
    };
    const otro = async () => {
      const p = await abrir(390, 844, { datos: { ...perfil, perfiles: [{ ...perfil.perfiles[0], pasos: {} }] } }); await p.ir('segundas'); await p.cabe('segundas'); const que = s => p.txt(s + ' .que'), dice = (s, x) => p.waitForFunction(([s, x]) => document.querySelector(s + ' .que').textContent.includes(x), [s, x], { timeout: 15000 });
      await p.foto('ej-portada'); await p.click('#sg-ej .oir'); for (const x of ['1 de 3. La principal', '2 de 3. La segunda', '3 de 3']) { await dice('#sg-ej', x); await p.waitForTimeout(700); malo(await p.evaluate(() => Audio_.bus.nodos.length === 4), 'no canta'); await p.foto('ej-portada-' + x[0]); }
      await p.click('#sg-ej .oir'); malo(await p.txt('#sg-ej .oir span') === 'Escuchar el ejemplo' && await p.evaluate(() => !Audio_.bus), 'no se detiene');
      await p.click('#sg-ej .partes button >> nth=1'); await dice('#sg-ej', 'La segunda'); await p.click('.tarjeta:has-text("Terceras en melodía")'); malo(await p.evaluate(() => !ejSuena), 'sigue sonando'); await p.waitForTimeout(500); await p.cabe('ficha ej'); await p.foto('ej-ficha');
      await p.click('#fi-ej .partes button >> nth=2'); await p.waitForFunction(() => S.oyo === '3.2', null, { timeout: 12000 }); await p.evaluate(() => { oido = 'ok'; cantar(0); }); await p.click('#fi-ir'); await p.waitForFunction(() => S.corre?.canta0, null, { timeout: 6000 }); malo(await p.evaluate(() => !S.corre.ejemplo), 'repite el ejemplo ya oído'); await p.evaluate(() => salir());
      for (const id of ['6.3', '6.5']) { await p.evaluate(id => abrirFicha(id), id); await p.waitForTimeout(400); await p.foto(`ej-${id}-ficha`); await p.click('#fi-ir'); for (const n of id === '6.3' ? [1, 3, 4] : [4]) { await p.waitForFunction(n => document.getElementById('pl-e').textContent.includes(`${n} de 4`), n, { timeout: 40000 }); await p.waitForTimeout(2500); await p.cabe('ejemplo'); await p.foto(`ej-${id}-${n}`); } await p.click('#pl-sal'); await p.waitForFunction(() => S.corre?.canta0, null, { timeout: 6000 }); await p.waitForTimeout(900); console.log('tras saltar:', await p.txt('#pl-e')); malo(/tono/.test(await p.txt('#pl-e')), 'no pasa a la práctica'); await p.evaluate(() => salir()); await p.waitForTimeout(200); }
      // Sin grabaciones, toca el piano.
      await p.evaluate(() => { Audio_.traerFrase = async () => null; abrirFicha('4.2'); }); await p.click('#fi-ej .oir'); await dice('#fi-ej', 'La principal'); malo(await p.evaluate(() => Audio_.bus.nodos.length >= 60), 'sin reserva de piano');
      const w = await abrir(1280, 800, { esquema: 'dark' }); await w.ir('segundas'); await w.cabe('pc'); await w.foto('ej-pc'); await w.evaluate(() => abrirFicha('5.1')); await w.waitForTimeout(500); await w.foto('ej-pc-ficha');
    };
    await Promise.all([uno(), otro()]);
  },
  // Segundas y terceras voces: un cantante afinado logra cada paso y uno que se va con otra voz no.
  async voces() {
    const malo = (c, m) => { if (!c) errores.push(m); };
    await Promise.all(['1.3', '2.3', '2.4', '3.5', '3.6', '4.4', '4.5', '5.1', '5.3', '5.4', '6.2', '6.3', '6.5', 'otra', 'pc'].map(async cual => {
      const id = { otra: '6.4', pc: '6.4' }[cual] || cual, p = await (cual === 'pc' ? abrir(1280, 800, { esquema: 'dark' }) : abrir(390, 844));
      await p.ir('segundas'); await p.click(`.tarjeta >> nth=${await p.evaluate(id => PASOS.findIndex(x => x.id === id), id)}`); await p.cabe('ficha ' + id); await p.foto(`voces-${cual}-ficha`);
      await p.evaluate(o => { cantar(0); if (o) { clearInterval(iv); window.iv = setInterval(() => { if (!window.voz) return; if (!S.corre?.canta0) return voz(null); const t = Audio_.ahora - S.corre.canta0, n = S.ej.otra.find(n => t >= n.t && t < n.t + n.d); voz(n ? n.m : null); }, 8); } }, cual === 'otra');
      await p.evaluate(() => { window.dichos = []; new MutationObserver(() => dichos.push(document.getElementById('pl-e').textContent)).observe(document.getElementById('pl-e'), { childList: true, characterData: true, subtree: true }); });
      await p.evaluate(id => { S.oyo = id; }, id); await p.click('#fi-ir'); await p.waitForTimeout(6500); await p.foto(`voces-${cual}-oye`);
      await p.waitForFunction(() => { const q = S.ej.segunda, n = q[Math.min(q.length - 1, 3)]; return S.cuadros.at(-1)?.t > n.t + n.d * 0.6; }, null, { timeout: 60000 }); await p.foto(`voces-${cual}-canta`); await p.cabe('práctica ' + id);
      await p.waitForFunction(() => !document.getElementById('pl-hoja').hidden, null, { timeout: 60000 });
      const h = await p.txt('#pl-hoja h2'), x = await p.txt('#pl-hoja p'); console.log(cual, h, '|', x, '|', await p.evaluate(() => S.ej.nombre + ' ~ ' + [...new Set(dichos)].filter(Boolean).slice(0, 9).join(' / ')));
      malo(/Logrado/.test(h) === (cual !== 'otra'), 'resultado ' + cual); if (cual === 'otra') malo(/otra voz/.test(x), 'no reconoce la otra voz');
    }));
  },
  async canciones() {
    const canto = [[60, 1], [62, 1], [64, 1.5], [0, 1], [65, 1], [64, 1], [62, 2], [0, 1], [60, 3]], tres = canto.map(([m, d]) => [m && { 60: 64, 62: 65, 64: 67, 65: 69 }[m], d]);
    const f = (n, b) => ({ name: n, mimeType: 'audio/wav', buffer: b }), p = await abrir(390, 844);
    await p.ir('canciones'); await p.foto('canciones-vacia'); await p.click('.mas');
    await p.setInputFiles('#nu-varias', [f('Mi tema (Backing Vocals).wav', wav(tres, 0.25, 2.3)), f('Mi tema (Instrumental).wav', wav([[36, 12.5]], 0.1, 1.1)), f('Mi tema (Lead Vocal).wav', wav(canto))]);
    console.log('reparto:', await p.evaluate(() => Object.entries(nueva).map(([k, v]) => k + '=' + v.name).join(' ; ')), '| nombre:', await p.inputValue('#nu-nombre')); await p.cabe('nueva'); await p.foto('nueva');
    await p.click('#nu-ir'); await p.waitForFunction(() => C.listo, null, { timeout: 40000 });
    console.log('frases:', await p.evaluate(() => JSON.stringify(C.f.frases.map(x => x.map(y => +y.toFixed(1))))), await p.txt('#so-e'));
    console.log('corrimientos:', await p.evaluate(() => JSON.stringify(C.f.corre)), await p.txt('#so-ae')); await p.click('#so-conteo'); await p.waitForTimeout(900); console.log('preconteo:', await p.txt('#so-e'), await p.evaluate(() => [C.suena, C.conteo])); await p.locator('#so-alinear').scrollIntoViewIfNeeded(); await p.cabe('alinear'); await p.foto('alinear');
    await p.click('#so-mover .mover:nth-child(2) button >> nth=0'); await p.click('#so-mover .mover:nth-child(1) button >> nth=1'); console.log('a mano:', await p.evaluate(() => JSON.stringify([C.f.corre, C.f.frases[0]]))); await p.click('#so-auto'); await p.waitForFunction(() => /Alineé/.test(document.getElementById('so-ae').textContent)); console.log('de nuevo solo:', await p.evaluate(() => JSON.stringify([C.f.corre, C.f.frases[0]])));
    await p.click('#so-mic'); await p.waitForFunction(() => C.mic, null, { timeout: 9000 }); console.log(await p.txt('#so-e'));
    await p.click('#so-vel button >> nth=2'); await p.click('#so-tmas'); await p.click('#so-tmas'); await p.evaluate(() => cantar(0, true)); await p.evaluate(() => document.getElementById('d-cancion').scrollTo(0, 0));
    await p.click('#so-play'); await p.waitForTimeout(2600); const x = await p.evaluate(() => [posAhora(), C.motor && C.suena]); await p.foto('cancion'); await p.cabe('cancion'); console.log('posición tras 2,6 s al 80 %:', x);
    await p.waitForFunction(() => /% afinada/.test(document.getElementById('so-e').textContent), null, { timeout: 12000 }); console.log(await p.txt('#so-e'));
    await p.evaluate(() => { cantar(-0.8, true); document.getElementById('so-e').textContent = ''; C.cuadros = []; }); await p.click('#so-sig'); await p.waitForFunction(() => /% afinada/.test(document.getElementById('so-e').textContent), null, { timeout: 20000 }); console.log(await p.txt('#so-e'));
    await p.click('#so-play'); await p.evaluate(() => document.getElementById('d-cancion').scrollTo(0, 9999)); await p.foto('cancion2'); await p.keyboard.press('Escape'); await p.reload(); await p.waitForTimeout(500); await p.foto('canciones'); console.log('sigue tras recargar:', await p.locator('.tarjeta').count() - 1);
    await p.evaluate(async () => { const [f] = await Canciones.lista(); for (const k of ['corre', 'duras', 'golpes', 'pulso', 'dudas']) delete f[k]; await Canciones.guardar(f); await verCanciones(); });
    await p.click('.tarjeta >> nth=1'); await p.waitForFunction(() => C.listo); console.log('canción antigua:', await p.txt('#so-ae')); await p.click('#so-auto'); await p.waitForFunction(() => /Alineé/.test(document.getElementById('so-ae').textContent)); await p.evaluate(() => { window.confirmado = 1; }); await p.click('#so-borrar'); await p.click('#so-e button'); await p.waitForTimeout(400); console.log('tras borrar:', await p.locator('.tarjeta').count() - 1);
    await p.click('.mas'); await p.setInputFiles('#nu-varias', [f('roto.mp3', Buffer.from('nada'))]); await p.click('#nu-ir'); await p.waitForTimeout(600); console.log('archivo roto:', await p.txt('#nu-e'));
  },
  // Imita el fallo de iOS: el audio dice estar encendido, pero el reloj no avanza.
  async congelado() {
    const malo = (c, m) => { if (!c) errores.push(m); };
    const congela = (p, terco) => p.evaluate(terco => { const c = Audio_.ctx; let fijo = c.currentTime; Object.defineProperty(c, 'currentTime', { configurable: true, get: () => fijo }); Object.defineProperty(c, 'state', { configurable: true, get: () => 'running' }); c.resume = () => { if (terco) return new Promise(() => {}); delete c.currentTime; delete c.state; delete c.resume; return c.resume(); }; window.viejo = c; }, terco);
    for (const terco of [false, true]) {
      const p = await abrir(390, 844), tecla = () => p.click('.teclado button >> nth=3'); await p.ir('afinador'); await tecla(); await p.waitForTimeout(400); await congela(p, terco);
      if (terco) await p.waitForTimeout(3800); await tecla(); await p.waitForTimeout(1500);
      console.log(terco ? 'no responde:' : 'se reinicia:', await p.evaluate(() => [Audio_.ctx !== viejo, !!Audio_.bus?.nodos.length, Audio_.estado])); malo(await p.evaluate(() => Audio_.ctx.currentTime > 0 && Audio_.bus?.nodos.length > 0), 'teclado mudo');
      await p.waitForFunction(() => Audio_.ahora > F.mudo); await p.click('#af-ir'); await p.evaluate(() => voz(57)); await p.waitForTimeout(1000); console.log(await p.evaluate(() => [F.on, F.nota, F.mudo, Audio_.estado])); malo(await p.txt('#af-n') === await p.evaluate(() => nn(57)), 'afinador sordo');
      await congela(p, terco); await p.waitForTimeout(4200); console.log('a mitad:', await p.txt('#af-ir'), '|', await p.txt('#af-aviso'));
      malo(await p.evaluate(() => F.on) === !terco, 'a mitad');
      if (terco) { await p.click('#af-ir'); await p.waitForTimeout(400); await p.evaluate(() => voz(60)); await p.waitForTimeout(900); console.log(await p.evaluate(() => [F.on, F.nota, F.mudo, Audio_.intentos, Audio_.estado])); malo(await p.txt('#af-n') === await p.evaluate(() => nn(60)), 'no se recupera al tocar'); }
    }
    // Nada lo despierta: lo dice y no se queda esperando.
    const p = await abrir(390, 844); await p.ir('afinador'); await p.evaluate(() => { const AC = window.AudioContext; window.AudioContext = function () { const c = new AC(); Object.defineProperty(c, 'currentTime', { get: () => 0 }); c.resume = () => new Promise(() => {}); return c; }; });
    await p.click('.teclado button >> nth=3'); await p.waitForTimeout(3500); console.log('sin arreglo:', await p.txt('#af-aviso')); malo(/en pausa/.test(await p.txt('#af-aviso')), 'sin aviso'); await p.cabe('aviso');
  },
  // Detectar el rango: arco, 2 segundos por nota, voz con cortes, micrófono mudo, notas muy juntas y 96 kHz.
  async rango() {
    const malo = (c, m) => { if (!c) errores.push(m); };
    await Promise.all([[390, 844, 'light'], [1280, 800, 'dark'], [360, 640, 'light']].map(async ([w, h, esquema]) => {
      const p = await abrir(w, h, { esquema, datos: { ...perfil, perfiles: [{ ...perfil.perfiles[0], low: null, high: null }] } }); await p.locator('a[href="#perfil"]:visible').first().click();
      if (w > 1000) await p.evaluate(() => { Audio_.ctx = new AudioContext({ sampleRate: 96000 }); });
      const pide = x => p.waitForFunction(x => document.getElementById('ra-t').textContent.includes(x), x, { timeout: 8000 });
      await p.foto(`rango-${w}-antes`); await p.click('#vo-detectar'); await pide('grave'); await p.waitForTimeout(3400); malo(/No llega sonido/.test(await p.txt('#ra-e')), 'mudo sin aviso');
      await p.evaluate(() => voz(50)); await p.waitForTimeout(900); await p.evaluate(() => voz(45)); await p.waitForTimeout(1200); await p.cabe('arco'); await p.foto(`rango-${w}-grave`); malo(await p.evaluate(() => buscando.k === 'low'), 'fijó una nota corta');
      await p.evaluate(() => { let i = 0; window.iv = setInterval(() => voz(++i % 5 ? 45 : null), 60); }); await pide('aguda'); await p.evaluate(() => { clearInterval(iv); voz(45); });
      await p.waitForTimeout(2600); malo(/muy cerca/.test(await p.txt('#ra-e')) && await p.evaluate(() => yo().low == null), 'notas juntas'); await p.click('#ra-otra'); await pide('grave'); await p.evaluate(() => voz(44)); await pide('aguda');
      await p.evaluate(() => voz(65)); await p.waitForTimeout(1300); await p.foto(`rango-${w}-aguda`); await pide('De '); await p.foto(`rango-${w}-listo`); console.log(w, await p.txt('#ra-t'), await p.txt('#ra-e'));
      await p.waitForFunction(() => !document.getElementById('d-rango').open, null, { timeout: 5000 }); await p.waitForTimeout(400); await p.cabe('perfil'); malo(await p.evaluate(() => yo().low === 44 && yo().high === 65 && yo().tipo === 'Barítono' && !Audio_.stream && !buscando), 'no guardó');
      await p.foto(`rango-${w}-perfil`); await p.locator('#vo-tipos').scrollIntoViewIfNeeded(); await p.click('#vo-tipos button:has-text("Tenor")'); malo(await p.evaluate(() => yo().low === 48), 'elegir tipo'); await p.click('#vo-tipos button:has-text("Barítono")'); malo(await p.evaluate(() => yo().low === 44 && yo().high === 65), 'volver al medido'); await p.foto(`rango-${w}-tipos`);
      await p.click('#vo-detectar'); await pide('grave'); await p.click('#d-rango [data-cerrar]'); await p.waitForTimeout(300); malo(await p.evaluate(() => yo().low === 44 && !Audio_.stream && !buscando), 'cerrar cambia el rango');
      const cod = await p.evaluate(() => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(yo()))))); await p.evaluate(() => { datos.perfiles = []; }); await p.fill('#vo-codigo', cod); await p.click('#vo-pegar'); malo(await p.evaluate(() => yo().medido.tipo === 'Barítono'), 'el código pierde el tipo');
    }));
  },
  // Inicio guiado completo, plan de hoy y perfiles que ya existían.
  async guia() {
    const malo = (c, m) => { if (!c) errores.push(m); };
    const t = p => p.txt('#gu-t'), op = (p, x) => p.click(`#gu-c button:has-text("${x}")`), pie = (p, x) => p.click(`#gu-pie button:has-text("${x}")`);
    const crea = async p => { await p.fill('#vo-nombre', 'Ana'); await p.click('#vo-nuevo button'); await p.waitForTimeout(350); };
    const sinCalor = { ...perfil.perfiles[0], calento: 0 };
    await Promise.all([
      ...[[390, 844, 'light', 'Mujer', 'Aprender desde cero', 55, 76, 65, ['Contralto', 'Mezzosoprano', 'Soprano']], [1280, 800, 'dark', 'Hombre', 'Preparar un examen', 41, 81, 62, ['Bajo', 'Barítono', 'Tenor']], [360, 640, 'light', 'Mujer', 'Hacer segundas', 57, 77, 65, ['Contralto', 'Mezzosoprano', 'Soprano']]].map(async ([w, h, esquema, quien, meta, low, high, cambio, tipos]) => {
        const p = await abrir(w, h, { esquema, datos: null }), foto = async n => { await p.waitForTimeout(300); await p.cabe(`guia ${w} ${n}`); await p.foto(`guia-${w}-${n}`); };
        await crea(p); malo(/hombre o mujer/.test(await t(p)), 'primera pregunta'); await foto('1'); await op(p, quien); await foto('2'); await op(p, meta); await foto('3'); malo(/Calienta/.test(await t(p)), 'calentar antes');
        await pie(p, 'Empezar a calentar'); await p.waitForTimeout(1500); await p.foto(`guia-${w}-3b`);
        for (let i = 0; i < 4; i++) { await p.waitForFunction(() => S.corre?.ini != null || !$('pl-sal').hidden); malo(await p.evaluate(m => S.ej.segunda.every(n => m ? n.m >= 54 && n.m <= 70 : n.m >= 46 && n.m <= 62), quien === 'Mujer'), 'calentamiento fuera de la voz'); await p.evaluate(() => { parar(); terminar(); }); }
        await p.click('#pl-hoja button:has-text("Seguir")'); await p.waitForTimeout(300); malo(/dos notas/.test(await t(p)), 'rango después de calentar'); await foto('4');
        await pie(p, 'Empezar'); for (const x of [low, high]) { await p.waitForFunction(k => buscando?.k === k, x === low ? 'low' : 'high'); await p.evaluate(x => voz(x), x); } await p.waitForFunction(() => !$('d-rango').open, null, { timeout: 12000 }); await p.waitForTimeout(300);
        malo(/Dónde cambia/.test(await t(p)), 'zona de cambio'); malo(await p.locator('#gu-pie button').first().isDisabled(), 'sin elegir'); await p.click(`#gu-piano [data-n="${cambio}"]`); await p.waitForTimeout(300); malo(await p.evaluate(() => Audio_.bus?.nodos.length > 0), 'piano mudo'); await foto('5'); await pie(p, 'Cambia en');
        await foto('6'); console.log(w, quien, await p.innerText('#gu-c .ficha')); malo(await p.evaluate(([l, h, c]) => yo().low === l && yo().high === h && yo().cambio === c, [low, high, cambio]), 'no guardó');
        await pie(p, 'Ver mi plan'); await foto('7'); await p.evaluate(() => scrollTo(0, 9999)); await p.foto(`guia-${w}-8`); malo(await p.locator('.plan li').count() >= 5 && await p.locator('.plan .ya').count() >= 1, 'plan');
        const antes = await p.evaluate(() => pendienteHoy()); await p.click('button.carta'); malo(await p.evaluate(() => S.item.id) === antes, 'la carta no es lo que sigue');
        await p.click('#fi-ir'); await p.waitForFunction(() => S.corre); await p.evaluate(() => { parar(); S.cuadros = []; terminar(); }); await foto('9'); console.log(w, await p.innerText('#pl-hoja')); await p.click('#pl-hoja button:has-text("Seguir con")'); await p.waitForTimeout(300); malo(await p.evaluate(() => S.item.id) === await p.evaluate(() => pendienteHoy()) && await p.evaluate(() => S.item.id) !== antes, 'no sigue el plan'); await p.keyboard.press('Escape');
        await p.evaluate(() => { sesionHoy().ids.forEach(marcar); guardar(); pintar(); scrollTo(0, 0); }); await foto('10'); malo(/completo/.test(await p.txt('#pt-x')), 'fin del plan');
        await p.click('a[href="#perfil"]:visible'); await p.waitForTimeout(300); await p.locator('#vo-cambio').scrollIntoViewIfNeeded(); await foto('perfil'); malo((await p.locator('#vo-tipos button span').allTextContents()).join() === tipos.join(), 'tipos'); await p.click(`#vo-piano [data-n="${cambio + 2}"]`); await p.click('#vo-usar'); malo(await p.evaluate(c => yo().cambio === c + 2, cambio), 'piano del perfil');
        const cod = await p.evaluate(() => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(yo()))))), q = await p.evaluate(() => [yo().voz, yo().objetivo].join()); await p.evaluate(() => { datos.perfiles = []; }); await p.fill('#vo-codigo', cod); await p.click('#vo-pegar'); malo(await p.evaluate(() => [yo().voz, yo().objetivo].join()) === q, 'el código pierde el objetivo');
      }),
      // Sin poder cantar: rango provisional y recordatorio.
      (async () => { const p = await abrir(390, 844, { datos: null }); await crea(p); await op(p, 'Prefiero no decirlo'); await p.waitForTimeout(200); await op(p, 'Más bien grave'); await op(p, 'Aumentar'); await pie(p, 'Ya calenté'); await pie(p, 'Ahora no puedo'); await p.foto('guia-prov'); await pie(p, 'Ver mi plan'); malo(/Mide tu rango/.test(await p.txt('#pt-guia')), 'recordatorio'); await p.click('#pt-guia'); malo(/dos notas/.test(await t(p)), 'retoma'); })(),
      // Quien ya usaba la app conserva todo; sin objetivo ve lo de siempre y una invitación.
      (async () => { const p = await abrir(390, 844, { datos: { ...perfil, perfiles: [{ ...sinCalor, tipo: 'Tenor', medido: { low: 48, high: 69, tipo: 'Tenor' } }] } }); malo(await p.locator('#pt-plan').isHidden(), 'plan sin objetivo'); await p.foto('guia-antiguo'); const antes = await p.evaluate(() => JSON.stringify([yo().low, yo().high, yo().pasos, yo().tipo]));
        await p.click('#pt-guia'); await op(p, 'Hombre'); await op(p, 'Preparar'); malo(/listo/.test(await t(p)), 'pide de más'); await pie(p, 'Ver mi plan'); malo(await p.evaluate(() => JSON.stringify([yo().low, yo().high, yo().pasos, yo().tipo])) === antes, 'cambió lo guardado'); await p.reload(); malo(await p.evaluate(() => faltanHoy().length === 5), 'plan tras recargar');
        await p.click('a.yo'); await p.click('#vo-detectar'); malo(/calienta/.test(await p.txt('#vo-aviso')), 'no pide calentar'); await p.click('#vo-aviso button >> nth=0'); await p.waitForTimeout(500); malo(await p.evaluate(() => S.deCal && $('d-play').open), 'no calienta'); })(),
    ]);
  },
  async pantallas() {
    const n = await abrir(390, 844, { datos: null }); await n.foto('nuevo'); await n.fill('#vo-nombre', '<b>Ana</b>'); await n.click('#vo-nuevo button');
    await n.click('#d-guia [data-cerrar]'); await n.waitForTimeout(300); await n.click('#vo-detectar'); await n.click('#vo-aviso button:has-text("Ya calenté")'); await n.evaluate(() => { yo().calento = 0; }); for (const x of [50, 69]) { await n.evaluate(x => voz(x), x); await n.waitForTimeout(3600); } await n.waitForFunction(() => !document.getElementById('d-rango').open);
    console.log('rango:', await n.txt('#vo-low'), await n.txt('#vo-high'));
    // Quien no estudia segundas no las ve fuera de su apartado, salvo como objetivo para elegir.
    await n.evaluate(() => { $('vo-meta').querySelector('[value=segundas]').textContent = ''; });
    await n.click('a.yo'); const ve = async s => /segundas voces|terceras|sextas/i.test(await n.innerText(s)); const fuera = [];
    for (const v of ['parati', 'ejercicios', 'perfil']) { await n.ir(v); if (v === 'parati') for (let i = 0; i < 8; i++) { if (await ve('#v-parati')) fuera.push(v); await n.click('#pt-saltar'); } else if (await ve('#v-' + v)) fuera.push(v); }
    console.log('segundas fuera de su apartado:', fuera); if (fuera.length) errores.push('segundas mezcladas');
    // Si calienta desde un ejercicio, vuelve a ese mismo.
    await n.ir('segundas'); await n.click('#sg-sigue'); await n.click('#fi-aviso button >> nth=0'); await n.click('#fi-ir'); await n.evaluate(() => { S.cola = []; S.ej.dur = 1; }); await n.waitForTimeout(300);
    await n.evaluate(() => { parar(); terminar(); }); console.log('después de calentar:', await n.innerText('#pl-hoja button >> nth=0')); await n.click('#pl-hoja button >> nth=0'); await n.waitForTimeout(200); console.log('abre:', await n.txt('#fi-t'));
    for (const [w, h, esquema] of [[390, 844, 'light'], [1280, 800, 'dark'], [1280, 800, 'light'], [360, 640, 'light'], [700, 800, 'light']]) {
      const p = await abrir(w, h, { esquema });
      for (const v of ['parati', 'ejercicios', 'segundas', 'afinador', 'canciones', 'perfil']) { await p.ir(v); await p.cabe(`${w} ${v}`); await p.foto(`${w}-${esquema}-${v}`); }
      await p.ir('parati'); await p.click('button.carta'); await p.cabe(`${w} ficha`); await p.foto(`${w}-${esquema}-ficha`);
    }
  },
};
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(raiz, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.png': 'image/png' }[path.extname(f)] || 'x/y' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, r)); url = `http://localhost:${srv.address().port}/`;
  nav = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  await pruebas[cual](); console.log(cual, 'errores:', errores); await nav.close(); srv.close(); process.exit(errores.length ? 1 : 0);
})().catch(e => { console.error(cual, e.message.slice(0, 900), errores); process.exit(1); });
