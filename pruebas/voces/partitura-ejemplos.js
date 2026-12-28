// node partitura-ejemplos.js <p|o|tu> [ids]: partitura con esa voz de todos los ejemplos de js/ejemplos.js, una detrás de otra.
// Las tres las canta CHiAKi. Para que suenen a personas distintas, "genc" oscurece el timbre y "SUBE" graba más agudo y más
// rápido: cortar-ejemplos.py lo vuelve lento, así la altura y el tiempo quedan exactos y el timbre, más grave.
const fs = require('fs'), vm = require('vm'), J = require('path').join(__dirname, '../../js/');
const cx = vm.createContext({ module: undefined }); vm.runInContext(fs.readFileSync(J + 'musica.js', 'utf8') + '\n' + fs.readFileSync(J + 'ejemplos.js', 'utf8') + '\n;globalThis.E = Object.keys(EJEMPLOS).map(ejemploDe)', cx);
const [, , voz, ids] = process.argv, solo = ids?.split(','), GENC = { p: 0, o: 60, tu: 50 }, SUBE = { p: 0, o: 1, tu: 3 }, k = 2 ** (SUBE[voz] / 12);
const F = { paz: 'p a s', dea: 'd e a', dón: 'd o n', des: 'd e s', tá: 't a', cam: 'k a m', ca: 'k a', che: 'ch e', llo: 'y o', lle: 'y e', mar: 'm a r' };
const notas = [], cortes = []; let t = 2; const tk = s => Math.round(s * 960);
for (const e of cx.E) {
  const l = e[voz].map(n => ({ ...n, m: n.m + SUBE[voz], t: n.t / k, d: n.d / k })); if (!l.length || (solo && !solo.includes(e.id))) continue;
  const t1 = l[0].t, fin = Math.max(...l.map(n => n.t + n.d)) - t1;
  // Una coma de aire en las notas largas que cierran frase.
  l.forEach((n, i) => { const s = l[i + 1], a = tk(t + n.t - t1), d = tk(t + n.t - t1 + n.d) - a, corta = s && n.d > 1.2 && l.length > 5 ? 200 : 0; notas.push({ lyric: `x[${F[n.silaba] || (n.silaba || 'la').split('').join(' ')}]`, tone: n.m, position: a, duration: d - corta }); });
  cortes.push({ id: `${e.id}-${voz}`, t, dur: fin, k, notas: l.map(n => [n.m, n.t - t1, n.d, null]) }); t += Math.ceil(fin + 1.3);
}
fs.writeFileSync(`ej-${voz}.json`, JSON.stringify({ bpm: 120, singer: process.env.OU + '/Singers/Chiaki', phonemizer: 'OpenUtau.Core.DiffSinger.DiffSingerSpanishPhonemizer', notes: notas, curves: { pexp: +(process.env.PEXP || 35), ...(GENC[voz] ? { genc: GENC[voz] } : {}) } }));
fs.writeFileSync(`ej-${voz}.cortes.json`, JSON.stringify(cortes)); console.log(voz, cortes.length, 'líneas', t, 's');
