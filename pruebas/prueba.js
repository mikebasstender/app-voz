// node pruebas/prueba.js
const M = require('../js/musica.js'), T = require('../js/tono.js'), A = require('assert');
let n = 0; const ok = (c, m) => { A(c, m); n++; };
// Afinación: voz con armónicos, ruido y fundamental débil
let peor = 0;
for (const sr of [44100, 48000]) for (let m = 36; m <= 84; m++) for (const c of [-30, 0, 17]) {
  const hz = M.aHz(m + c / 100), b = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) { let s = 0; for (let k = 1; k < 9; k++) s += Math.sin(2 * Math.PI * hz * k * i / sr + k) * (k === 1 ? .4 : 1 / k); b[i] = .1 * s + .008 * (Math.random() - .5); }
  const d = T.detectarTono(b, sr); ok(d, `sin tono ${m}`);
  const err = Math.abs(M.aMidi(d) - m - c / 100) * 100; peor = Math.max(peor, err); ok(err < 6, `error ${err} en ${m} ${sr}`);
}
console.log('peor error de afinación (centésimas):', peor.toFixed(2));
ok(T.detectarTono(new Float32Array(4096), 48000) === null);
let falsos = 0; for (let r = 0; r < 100; r++) falsos += T.detectarTono(Float32Array.from({ length: 4096 }, () => .2 * (Math.random() - .5)), 48000) ? 1 : 0;
ok(falsos < 5, 'ruido tomado como nota: ' + falsos);
// Nota sostenida: aguanta cortes y saltos de octava breves; no toma notas cortas ni barridos rápidos.
const serie = (f, d = 1.1) => Array.from({ length: Math.round(d * 60) }, (_, i) => ({ t: i / 60, m: f(i / 60, i) }));
let r0 = T.sostenida(serie((t, i) => i % 9 === 0 ? null : i % 13 === 0 ? 62 : 50.1)); ok(r0.nota === 50 && r0.dur > .9, 'cortes');
r0 = T.sostenida(serie(t => 50 + .5 * Math.sin(35 * t))); ok(r0.nota === 50 && r0.dur > .9, 'vibrato');
ok(T.sostenida(serie(t => t < .7 ? 50 : 55)).dur < .45, 'nota corta'); ok(T.sostenida(serie(t => 50 + 8 * t)).dur < .4, 'barrido');
ok(T.sostenida(serie(() => null)).dur === 0 && T.sostenida(serie(t => t < .8 ? 50 : null)).dur === 0, 'silencio'); ok(T.sostenida([]).dur === 0);
const triada = l => l.some(b => ['0,4,7', '0,3,7', '0,3,6'].includes([...new Set(l.map(x => (x - b + 48) % 12))].sort((a, b) => a - b).join()));
// Ejercicios: nunca salen del rango y respetan el intervalo
for (let low = 36; low <= 62; low++) for (let s = 7; s <= 30; s++) for (const p of M.PASOS) for (let r = 0; r < 12; r++) {
  const e = M.crearEjercicio(p.id, { low, high: low + s }); ok(e, `sin ejercicio ${p.id} ${low}+${s}`);
  ok(e.segunda.every(x => x.m >= low && x.m <= low + s), 'fuera de rango');
  if (e.nivel === 3) e.segunda.forEach((x, i) => ok(({ '3.3': [8, 9], '3.4': [8, 9], '3.5': [3, 4, 8, 9] }[e.paso] || [3, 4]).includes(Math.abs(x.m - e.principal[i].m)), 'intervalo'));
  if (e.nivel === 4 && e.paso < '4.4') { ok(e.segunda.length === e.principal.length); e.segunda.forEach((x, i) => { ok(x.t === e.principal[i].t); ok([0, 3, 4, 5, 7, 8, 9].includes(Math.abs(x.m - e.principal[i].m)), e.nombre + ' disonancia'); }); }
  if (e.paso === '2.3') e.principal.forEach(x => ok([3, 4, 5, 7, 8, 9].includes(Math.abs(x.m - e.segunda[0].m)), 'nota quieta'));
  if (e.paso === '4.4') e.segunda.forEach(x => ok(x.t > 0 && e.principal.some(y => Math.abs(y.t - x.t) < 1e-9 && [0, 3, 4, 5, 7, 8, 9].includes(Math.abs(y.m - x.m))), 'entrada'));
  // A tres voces, cada momento es un acorde mayor, menor o disminuido completo.
  if (e.nivel === 5 || (e.nivel === 6 && e.paso < '6.5')) { ok(e.principal.length === e.segunda.length && e.otra.length === e.segunda.length, 'largos ' + e.nombre); e.segunda.forEach((x, i) => { const y = [x, e.principal[i], e.otra[i]]; if (e.nivel === 6 || p.id === '5.4') ok(y.every(q => q.t === x.t && q.d === x.d), 'a la vez'); ok(triada(y.map(q => q.m)), 'acorde incompleto ' + e.nombre + ' ' + i); }); }
  if (/\.5$/.test(e.paso) && e.nivel > 3) ok(e.segunda[0].t > 0 && e.segunda.every(x => e.principal.some(y => y.m === x.m)), 'canon');
}
for (let low = 36; low <= 62; low++) for (let s = 7; s <= 30; s++) for (const v of M.VOCALIZOS) {
  const c = M.crearVocalizo(v.id, { low, high: low + s });
  const pide = v.patron ? Math.max(...v.patron.split(' ').map(x => parseInt(x)).filter(x => x === x)) : 7;
  if (!c) { ok((s < 12 || v.zona || (pide > 7 && s < 19)) && !M.CALENTAMIENTO.includes(v.id), 'no cabe ' + v.id); continue; }
  if (v.zona === 'pecho') c.segunda.forEach(x => ok(x.m <= M.cambioDe({ low }), 'pecho muy arriba'));
  if (v.zona === 'cabeza') c.segunda.forEach(x => ok(x.m >= M.cambioDe({ low }), 'cabeza muy abajo'));
  if (c.oido) c.segunda.forEach(x => { const q = c.acordes[x.ronda]; ok(x.m === q.m + M.ACORDES[x.tipo][x.k] && q.notas.some(y => (y - x.m) % 12 === 0), 'acorde'); });
  c.segunda.forEach(x => ok(x.m >= low && x.m <= (v.zona === 'cabeza' ? M.cabezaDe({ low, high: low + s }) : low + s), 'vocalizo fuera ' + v.id));
}
console.log('duraciones (s):', M.VOCALIZOS.map(v => v.id + ' ' + M.crearVocalizo(v.id, { low: 48, high: 67 })?.dur.toFixed(0)).join(', '));
// La muestra es la primera vuelta, y en percepción no revela el primer acorde.
for (const v of M.VOCALIZOS) { const r = { low: 45, high: 69 }, e = M.crearVocalizo(v.id, r), d = M.crearMuestra(v.id, e, r); ok(d.dur > 1 && d.dur < 35, 'muestra ' + v.id + ' ' + d.dur); if (!e.tramos && !e.oido) ok(d.segunda.length === e.segunda.length / v.veces, 'vuelta ' + v.id); }
ok(new Set(M.VOCALIZOS.map(v => v.id)).size === M.VOCALIZOS.length, 'id repetido');
// Las formas nuevas, en semitonos.
const semis = id => M.crearMuestra(id, M.crearVocalizo(id, { low: 40, high: 70 }), {}).segunda.map((n, i, a) => n.m - Math.min(...a.map(x => x.m))).join(' ');
ok(semis('octava-media') === '0 4 7 12 16 19 17 14 11 7 5 2 0'); ok(semis('pmenor-sube') === '0 3 5 7 10 12'); ok(semis('menor-techo') === '12 10 12 8 12 7 12 5 12 3 12 2 12 0'); ok(semis('hu-du') === '0 0 2 4 4 5 7 7 5 4 4 2 0');
// Evaluación
const canta = (e, f, ret = 0) => { const q = []; for (let t = 0; t < e.dur + .4; t += .02) { const x = e.segunda.find(x => t - ret >= x.t && t - ret < x.t + x.d); q.push({ t, m: x ? f(x, t) : null }); } return M.evaluar(e, q); };
for (const p of M.PASOS) for (let r = 0; r < 20; r++) {
  const e = M.crearEjercicio(p.id, { low: 45, high: 67 });
  ok(canta(e, x => x.m).logrado); ok(canta(e, x => x.m, .25).logrado, 'retraso ' + p.id);
  ok(canta(e, (x, t) => x.m + .5 * Math.sin(35 * t)).logrado, 'vibrato ' + p.id);
  ok(!canta(e, x => x.m - .6).logrado); ok(canta(e, x => x.m - .6).consejo.includes('bajo'));
  ok(canta(e, x => x.m - 12).consejo.includes('grave')); ok(canta(e, () => null).consejo.includes('oí'));
  if (e.nivel === 3) { const q = canta(e, x => e.principal[e.segunda.indexOf(x)].m); ok(!q.logrado && q.consejo.includes('principal')); }
  if (e.nivel === 6 && p.id < '6.5') { const q = canta(e, x => e.otra[e.segunda.indexOf(x)].m); ok(!q.logrado && q.consejo.includes('otra voz'), 'otra voz'); }
}
for (const v of M.VOCALIZOS.filter(v => v.acorde)) for (let r = 0; r < 20; r++) {
  const e = M.crearVocalizo(v.id, { low: 45, high: 67 }); ok(canta(e, x => x.m).logrado); ok(canta(e, x => x.m - 12).logrado, 'otra octava'); ok(!canta(e, x => x.m + 1).logrado);
  if (v.id === 'triada-menor') ok(canta(e, x => x.m + (x.k === 1 ? 1 : 0)).consejo.includes('era menor'));
}
for (const [n, low, high] of [['Bajo', 40, 60], ['Barítono', 43, 64], ['Tenor', 48, 67], ['Contralto', 53, 72], ['Mezzo', 57, 76], ['Soprano', 60, 79]]) console.log(n, 'cambio', M.nombreNota(M.cambioDe({ low })), '| no caben:', M.VOCALIZOS.filter(v => !M.crearVocalizo(v.id, { low, high })).map(v => v.id).join(', ') || 'ninguno');
// Tipo de voz: cuenta todo, no solo la nota grave.
for (const [t, low, high, c] of M.TIPOS) for (const cambio of [undefined, c]) ok(M.tipoDe({ low, high, cambio, voz: ['Bajo', 'Barítono', 'Tenor'].includes(t) ? 'hombre' : 'mujer' }).tipo === t, 'tipo ' + t);
const tp = x => M.tipoDe({ low: 43, high: 65, voz: 'hombre', ...x }).tipo;
ok(tp({}) === 'Barítono' && tp({ high: 69, cambio: 63 }) === 'Tenor' && tp({ high: 60, cambio: 56 }) === 'Bajo', 'misma grave, otro tipo'); ok(['Contralto', 'Mezzosoprano', 'Soprano'].includes(M.tipoDe({ low: 48, high: 72, voz: 'mujer' }).tipo));
console.log('Fa2 a La5:', JSON.stringify([undefined, 57, 59, 62].map(cambio => M.tipoDe({ low: 41, high: 81, cambio, voz: 'hombre' }))));
// Los planes caben en toda voz y siempre avanzan hasta el final.
for (const v of ['hombre', 'mujer']) { const r = M.rangoBase(v); for (const id of M.CALENTAMIENTO) { const e = M.crearVocalizo(id, r); ok(e && e.segunda.every(x => x.m >= r.low && x.m <= r.high), 'calentar ' + v); } }
for (const meta of M.METAS) ok(!meta.etapas.some(e => e.ids.some(id => M.CALENTAMIENTO.includes(id))), 'repite el calentamiento');
for (const meta of M.METAS) for (const [t, low, high] of [...M.TIPOS, ['corto', 50, 58], ['base', 46, 62], ['base', 54, 70]]) {
  const p = { low, high, objetivo: meta.id, pasos: {}, hechos: {} }; let d = 0, falta = [];
  for (; d < 120 && !M.planDe(p).completo; d++) { const s = M.sesionDe(p); ok(s[0] === 'calentar' && s.length >= 2 && new Set(s).size === s.length, 'sesión ' + meta.id); s.slice(1).forEach(id => { p.hechos[id] = (p.hechos[id] || 0) + 1; p.pasos[id] = M.registrar(p.pasos[id], true); }); }
  ok(M.planDe(p).completo, 'no termina ' + meta.id + ' ' + t); if (t === 'Tenor') console.log(meta.id, d, 'días como mínimo;', M.planDe(p).etapas.map(e => e.ids.length + '/' + meta.etapas.find(x => x.titulo === e.titulo).ids.length).join(' '));
}
// Ejemplos cantados: uno por paso, con una sílaba por nota, dentro de lo que canta la voz y con acordes completos.
const cx = require('vm').createContext({}), lee = f => require('fs').readFileSync(__dirname + '/../js/' + f, 'utf8').replace(/^if \(typeof module.*$/m, ''); require('vm').runInContext(lee('musica.js') + lee('ejemplos.js') + ';globalThis.R = Object.keys(EJEMPLOS).map(ejemploDe); globalThis.X = EJEMPLOS;', cx);
ok(cx.R.length === M.PASOS.length + 1 && M.PASOS.every(p => cx.X[p.id]), 'falta un ejemplo');
for (const e of cx.R) {
  const suena = (l, x) => l.find(n => n.t <= x + .01 && n.t + n.d > x + .01);
  for (const k of ['p', 'o', 'tu']) { if (e[k].length) ok(require('fs').existsSync(`${__dirname}/../audio/ejemplo/${e.id}-${k}.mp3`), 'sin grabar ' + e.id + k); e[k].forEach(n => ok(n.m >= 48 && n.m <= 76 && n.silaba !== '', 'ejemplo ' + e.id)); if (e[k].length && cx.X[e.id].letra) ok(e[k].every(n => n.silaba) && cx.X[e.id].letra[k].split(' ').length === e[k].length, 'letra ' + e.id + k); }
  for (const n of e.tu) { const a = suena(e.p, n.t), b = suena(e.o, n.t); if (/^[56]/.test(e.id) && e.id !== '6.5') ok(triada([n.m, a.m, b.m]), 'acorde ' + e.id); else if (a && !b && !['2.4', '4.5'].includes(e.id)) ok([3, 4, 5, 7, 8, 9].includes(Math.abs(n.m - a.m)), 'distancia ' + e.id + ' ' + (n.m - a.m)); }
}
let p; [1, 1, 0, 1].forEach(x => p = M.registrar(p, x)); ok(!p.superado); p = M.registrar(p, 1); ok(p.superado);
console.log(n, 'comprobaciones correctas');
