// node pruebas/prueba-alinear.js
const A = require('assert'), SALTO = globalThis.SALTO = 0.025, L = require('../js/alinear.js');
const sr = 32000, az = s => () => (s = s * 16807 % 2147483647) / 2147483647 - 0.5;
// Pista: silencio inicial, golpes, y luego voz o batería. cortar = segundos perdidos al inicio.
function pista({ antes, patron = [0, 1, 2, 3], pulso = 0.6, tipo, acento = false, ruido = 0.001, cortar = 0, vol = 0.3, boton = false, anacrusa = false }) {
  const r = az(7 + antes * 1000 | 0), x = new Float32Array(sr * 22);
  for (let i = 0; i < x.length; i++) x[i] = r() * ruido;
  const pon = (t, f, d, v, dec) => { for (let i = 0, a = Math.round(t * sr); i < d * sr && a + i < x.length; i++) x[a + i] += v * f(i / sr) * Math.exp(-i / sr / dec); };
  patron.forEach((b, i) => pon(antes + b * pulso, t => Math.sin(2 * Math.PI * (acento && !i ? 1600 : 1100) * t), 0.08, vol, 0.015));
  const m = antes + (patron[patron.length - 1] + 1) * pulso;
  if (boton) pon(antes - 0.83, () => r() * 2, 0.03, 0.2, 0.01);
  if (tipo === 'voz') { const f0 = 220; for (let k = 0; k < 6; k++) pon(m + (anacrusa && !k ? -0.4 : 2) + k * 2.2, t => Math.sin(2 * Math.PI * f0 * (1 + k / 8) * t) + 0.5 * Math.sin(4 * Math.PI * f0 * (1 + k / 8) * t), 1.4, 0.4, 4); }
  if (tipo === 'inst') for (let b = 0; b < 24; b++) { pon(m + b * pulso, t => Math.sin(2 * Math.PI * 70 * t) + r(), 0.2, 0.6, 0.05); pon(m + (b + 0.5) * pulso, () => r() * 2, 0.05, 0.4, 0.02); pon(m + b * pulso, t => Math.sin(2 * Math.PI * 110 * t), pulso, 0.3, 1); }
  return { x: L.muestraInicio(Int16Array.from(x.subarray(Math.round(cortar * sr)), v => Math.max(-1, Math.min(1, v)) * 32767), sr), t0: antes - cortar };
}
const casos = {
  'inicios distintos': [{ antes: 0.4 }, { antes: 2.713 }, { antes: 1.3337 }],
  'primer golpe acentuado': [{ antes: 0.4, acento: true }, { antes: 3.1, acento: true }, { antes: 0.05, acento: true }],
  'patrón 1-2-1234': [{ antes: 1, patron: [0, 2, 4, 5, 6, 7] }, { antes: 0.2, patron: [0, 2, 4, 5, 6, 7] }, { antes: 5.5, patron: [0, 2, 4, 5, 6, 7] }],
  'ruido y volumen distinto': [{ antes: 0.6, ruido: 0.02 }, { antes: 2, vol: 0.12, ruido: 0.01 }, { antes: 1.1, vol: 0.5 }],
  'coros sin el primer golpe': [{ antes: 0.6 }, { antes: 0.5, cortar: 0.8 }, { antes: 1.4 }],
  'voces sin el primer golpe': [{ antes: 0.5, cortar: 0.8 }, { antes: 0.3, cortar: 0.55 }, { antes: 1.4 }],
  'ruido de botón y entrada anticipada': [{ antes: 1.5, boton: true, anacrusa: true }, { antes: 2.2, boton: true }, { antes: 0.9 }],
  'rápido, 8 golpes': [{ antes: 0.4, pulso: 0.33, patron: [0, 1, 2, 3, 4, 5, 6, 7] }, { antes: 1.7, pulso: 0.33, patron: [0, 1, 2, 3, 4, 5, 6, 7] }, { antes: 0.9, pulso: 0.33, patron: [0, 1, 2, 3, 4, 5, 6, 7] }],
};
let mal = 0;
for (const [n, c] of Object.entries(casos)) {
  const p = c.map((o, i) => pista({ ...o, tipo: i === 2 ? 'inst' : 'voz' })), t = Date.now();
  const r = L.alinear({ canto: p[0].x, coros: p[1].x, inst: p[2].x }), v = [r.corre.canto, r.corre.coros, r.corre.inst], e = v.map((x, i) => (x - v[0]) - (p[i].t0 - p[0].t0));
  const peor = Math.max(...e.map(Math.abs)) * 1000; if (peor > 3) mal++;
  console.log(peor > 3 ? 'MAL' : 'bien', n, '| error', peor.toFixed(2), 'ms | golpes', r.golpes.length, '| dudas', r.dudas.join() || 'no', `| ${Date.now() - t} ms`);
}
const s = L.alinear({ canto: pista({ antes: 1, patron: [0], tipo: 'voz' }).x, inst: pista({ antes: 1, patron: [0], tipo: 'voz' }).x }); console.log('sin preconteo:', !!s.sin || s.dudas);
A.equal(mal, 0);
