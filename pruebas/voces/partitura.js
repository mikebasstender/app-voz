// node partitura.js <tónica> <n|c> [ids]: escribe la partitura de las muestras para esa tónica.
// «n» son las notas sueltas; «c», las deslizadas y con boca cerrada, que llevan la curva dibujada.
const M = require(require('path').join(__dirname, '../../js/musica.js')), fs = require('fs');
const T = +process.argv[2], modo = process.argv[3] || 'n', solo = process.argv[4]?.split(','), PEXP = +(process.env.PEXP || 100), N = `${T}${modo}`;
const F = { 'más': 'm a s', ey: 'e y', pay: 'p a y', pan: 'p a n', brr: 'b u', mm: 'm', 'u-o': 'u', gug: 'g u g', mua: 'm w a' };
const fon = s => { if (F[s]) return F[s]; s = s.normalize('NFD').replace(/\u0301/g, '').normalize('NFC');
  const o = []; let i = 0; while (i < s.length) { const d = s.slice(i, i + 2); if (d === 'ch') { o.push('ch'); i += 2; } else if (d === 'qu') { o.push('k'); i += 2; } else { const c = s[i++]; o.push({ 'ñ': 'nJ', c: 'k' }[c] || (c === 'i' && o.length && /[eo]/.test(o.at(-1)) ? 'y' : c)); } } return o.join(' '); };
const notas = [], pitd = [], cortes = []; let t = 2; const tk = s => Math.round(s * 960);
const poner = (id, seg, tope) => {
  if (Math.max(...seg.map(n => Math.max(n.m, n.hasta ?? 0))) > tope) return;
  const curva = seg.some(n => n.hasta != null || n.silaba === 'mm'); if (curva !== (modo === 'c')) return;
  const t0 = t, fin = Math.max(...seg.map(n => n.t + n.d));
  if (seg[0].silaba === 'mm') {
    // Boca cerrada: el modelo no afina una «m» sola, así que la altura se dibuja, con pasos suaves.
    const mm = seg.filter(n => n.silaba === 'mm'), u = mm.at(-1), base = Math.min(...mm.map(n => n.m)), a = tk(t0), b = tk(t0 + u.t + u.d);
    notas.push({ lyric: 'x[m]', tone: base, position: a, duration: b - a });
    for (let k = a - 240; k < b; k += 10) { const s = (k - a) / 960; let v = mm[0].m; mm.slice(1).forEach((n, i) => { v += (n.m - mm[i].m) / (1 + Math.exp(-(s - n.t) / 0.018)); }); pitd.push([k, Math.round((v - base) * 100)]); }
    if (mm.length === seg.length) { for (let k = b; k <= b + 240; k += 10) pitd.push([k, Math.round((u.m - base) * 100)]); notas.push({ lyric: 'x[m a]', tone: u.m, position: b, duration: 480 }); } // la «ma» final se recorta: sostiene la «m»
    pitd.push([mm.length === seg.length ? b + 250 : b, 0]); seg.slice(mm.length).forEach(n => { const p = tk(t0 + n.t); notas.push({ lyric: `x[${fon(n.silaba)}]`, tone: n.m, position: p, duration: tk(t0 + n.t + n.d) - p }); }); pitd.push([tk(t0 + fin) + 240, 0]);
  } else if (seg.some(n => n.hasta != null)) {
    // Deslizado: una sola nota larga con la curva dibujada.
    const base = Math.min(...seg.map(n => n.m)), a = tk(t0), b = tk(t0 + fin), alt = s => { const n = seg.find(n => s >= n.t && s < n.t + n.d) || seg.at(-1); return n.hasta != null ? n.m + (n.hasta - n.m) * (s - n.t) / n.d : n.m; };
    if (seg[0].silaba === 'u-o') { const q = tk(t0 + fin * .55); notas.push({ lyric: `u[u]`, tone: base, position: a, duration: q - a }, { lyric: `o[o]`, tone: base, position: q, duration: b - q }); }
    else notas.push({ lyric: `x[${fon(seg[0].silaba)}]`, tone: base, position: a, duration: b - a });
    for (let k = a - 240; k <= b + 240; k += 10) { const s = Math.min(fin - 1e-6, Math.max(0, (k - a) / 960)); pitd.push([k, Math.round((alt(s) - base) * 100)]); }
  } else seg.forEach((n, i) => { const p = seg[i - 1], une = p && p.silaba === n.silaba && /^[aeiou]$/.test(n.silaba) && p.m !== n.m && Math.abs(p.t + p.d - n.t) < 1e-6, a = tk(t0 + n.t);
    notas.push({ lyric: une ? '+' : `x[${fon(n.silaba)}]`, tone: n.m, position: a, duration: tk(t0 + n.t + n.d) - a }); });
  cortes.push({ id, t: t0, dur: fin, notas: seg.map(n => [n.m, n.t, n.d, n.hasta ?? null]) }); t += Math.ceil(fin + 1.3);
};
for (const v of M.VOCALIZOS) {
  if (!v.patron || (solo && !solo.includes(v.id))) continue;
  // Un rango amplio, solo para obtener la primera vuelta; luego se lleva a la tónica pedida.
  const r = { low: 30, high: 90, cambio: 60, cabeza: 88 }, e = M.crearVocalizo(v.id, r), d = M.crearMuestra(v.id, e, r), k = T - e.acordes[0].m;
  poner(v.id, d.segunda.map(n => ({ ...n, m: n.m + k, ...(n.hasta != null ? { hasta: n.hasta + k } : {}), t: n.t - d.segunda[0].t })), 83);
}
if (modo === 'n' && (!solo || solo.includes('na'))) poner('na', [{ m: T, t: 0, d: 3.4, silaba: 'na' }], 83);
fs.writeFileSync(`${N}.json`, JSON.stringify({ bpm: 120, singer: process.env.OU + '/Singers/Chiaki', phonemizer: 'OpenUtau.Core.DiffSinger.DiffSingerSpanishPhonemizer', notes: notas, curves: { ...(pitd.length ? { pitd } : {}), ...(PEXP < 100 ? { pexp: PEXP } : {}) } }));
fs.writeFileSync(`${N}.cortes.json`, JSON.stringify(cortes)); console.log(T, cortes.length, 'frases', t, 's');
