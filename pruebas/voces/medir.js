// node medir.js 60n 60c: compara cada nota cantada con la escrita, con el detector de la app
const fs = require('fs'), A = require('path').join(__dirname, '../../js/'); const M = require(A + 'musica.js'), D = require(A + 'tono.js');
for (const T of process.argv.slice(2)) {
const b = fs.readFileSync(T + '.wav'), i0 = b.indexOf('data') + 8, sr = b.readUInt32LE(24), x = new Float32Array((b.length - i0) >> 1); for (let i = 0; i < x.length; i++) x[i] = b.readInt16LE(i0 + 2 * i) / 32768;
let todas = [];
for (const c of JSON.parse(fs.readFileSync(T + '.cortes.json'))) { const ds = []; let pk = 0, e = 0; for (let i = Math.floor(c.t * sr); i < (c.t + c.dur) * sr; i++) { pk = Math.max(pk, Math.abs(x[i])); e += x[i] * x[i]; }
  for (const [m, t, d, h] of c.notas) { const q = []; for (let s = t + d * .3; s < t + d * .92; s += .01) { const i = Math.round((c.t + s) * sr) - 2048, hz = i > 0 && D.detectarTono(x.subarray(i, i + 4096), sr); if (hz) q.push(M.aMidi(hz) - (h != null ? m + (h - m) * (s - t) / d : m)); } ds.push(q.length ? Math.round(M.mediana(q) * 100) : null); }
  todas.push(...ds); const mal = ds.filter(v => v == null || Math.abs(v) > 35).length; console.log(T, c.id.padEnd(14), 'pico', pk.toFixed(2), 'rms', Math.sqrt(e / c.dur / sr).toFixed(3), mal ? 'MAL ' + mal + '/' + ds.length : 'ok', ds.join(' ')); }
}
