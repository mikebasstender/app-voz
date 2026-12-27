// node pruebas/prueba-canciones.js
const A = require('assert'), M = require('../js/musica.js'), T = require('../js/tono.js');
Object.assign(globalThis, M, T, { mod: (a, n) => ((a % n) + n) % n });
const { Motor } = require('../js/motor.js'), L = require('../js/linea.js');
const sr = 32000, tono = (m, s) => Int16Array.from({ length: s * sr }, (_, i) => { let x = 0; for (let k = 1; k < 7; k++) x += Math.sin(2 * Math.PI * M.aHz(m) * k * i / sr) / k; return x * 7000; });
(async () => {
  for (const so of [44100, 48000]) for (const [vel, st] of [[1, 0], [0.6, 0], [0.75, 0], [1, 3], [1, -4], [0.5, 2], [1.1, 0]]) {
    const mo = new Motor(so); mo.orden({ pistas: [{ L: tono(57, 6) }, { L: tono(64, 6), v: 0 }], sr, vel, tono: st, suena: true });
    const out = new Float32Array(so * 2), R = new Float32Array(128); const t0 = Date.now();
    for (let i = 0; i + 128 <= out.length; i += 128) mo.render(out.subarray(i, i + 128), R);
    const ms = Date.now() - t0, err = []; for (let i = 10000; i < 80000; i += 5000) err.push(Math.abs(M.aMidi(T.detectarTono(out.subarray(i, i + 4096), so)) - 57 - st));
    A(Math.max(...err) < 0.08, `tono ${vel} ${st}: ${err}`); A(Math.abs(mo.pos / sr - 2 * vel) < 0.06, 'velocidad');
    let salto = 0; for (let i = 5000; i < out.length - 200; i++) salto = Math.max(salto, Math.abs(out[i] - out[i - 1])); 
    console.log(so, vel, st, 'error máx (cent.)', (Math.max(...err) * 100).toFixed(1), 'salto', salto.toFixed(2), ms + ' ms por 2 s');
  }
  const mo = new Motor(48000); mo.orden({ pistas: [{ L: tono(57, 6) }], sr, bucle: [1, 2], ir: 1, suena: true }); let v = 0;
  for (let i = 0; i < 48000 * 3.5 / 128; i++) { mo.render(new Float32Array(128), new Float32Array(128)); v += mo.avisos.filter(x => x === 'vuelta').length; mo.avisos = []; } A.equal(v, 3);
  // Melodía con pausas: línea, frases y calificación
  const notas = [[60, 1], [64, 1], [62, 1.5], [0, 1], [65, 1], [64, 1], [60, 2], [0, 1.2], [67, 1], [60, 3]];
  const pcm = Int16Array.from(notas.flatMap(([m, d]) => m ? [...tono(m, d)] : Array(d * sr).fill(0)));
  const { linea, dudosa } = await L.sacarLinea(pcm, sr); A(!dudosa); A(Math.abs(linea[20] - 60) < 0.1 && Math.abs(linea[60] - 64) < 0.1);
  const fr = L.sacarFrases(linea, pcm.length / sr); console.log('frases', JSON.stringify(fr.map(f => f.map(x => +x.toFixed(2))))); A.equal(fr.length, 3);
  const canto = d => { const q = []; for (let t = 0; t < 3.5; t += 0.02) { const m = linea[Math.round(t / L.SALTO)]; q.push({ t: t + 0.12, m: m === m ? m + d : null }); } return L.evaluarFrase(linea, 2, q, ...fr[0]); };
  A(canto(2).parte > 0.9); A(canto(-10).parte > 0.9); const mal = canto(1); A(mal.parte < 0.1 && mal.desvio < -0.9);
  console.log('canciones: correcto');
})();
