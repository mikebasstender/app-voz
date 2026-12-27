// Saca de una pista de voz la línea que canta y la divide en frases.
const SALTO = 0.025;
async function sacarLinea(pcm, sr, avance = () => {}, pausa = () => new Promise(r => setTimeout(r))) {
  const k = Math.round(sr / 16000), s2 = sr / k, n = Math.floor(pcm.length / k), hop = Math.round(s2 * SALTO), V = 760;
  const buf = new Float32Array(V), total = Math.floor(n / hop), cruda = new Float32Array(total).fill(NaN);
  let conSonido = 0, ult = Date.now();
  for (let i = 0; i < total; i++) {
    const c = i * hop - V / 2; let e = 0;
    for (let j = 0; j < V; j++) { let x = 0; for (let q = 0; q < k; q++) x += pcm[(c + j) * k + q] || 0; buf[j] = x / k / 32768; e += buf[j] * buf[j]; }
    if (Math.sqrt(e / V) > 0.008) { conSonido++; const hz = detectarTono(buf, s2); if (hz) cruda[i] = aMidi(hz); }
    if (Date.now() - ult > 40) { avance(i / total); await pausa(); ult = Date.now(); }
  }
  const lin = new Float32Array(total).fill(NaN);
  let conTono = 0;
  for (let i = 0; i < total; i++) {
    const v = [...cruda.subarray(Math.max(0, i - 2), i + 3)].filter(x => x === x).sort((a, b) => a - b);
    if (v.length >= 3) { lin[i] = v[v.length >> 1]; conTono++; }
  }
  return { linea: lin, dudosa: conSonido > 40 && conTono / conSonido < 0.5, vacia: conTono < 20 };
}
function sacarFrases(lin, dur) {
  if (!lin) { const r = []; for (let a = 0; a < dur - 1; a += 8) r.push([a, Math.min(dur, a + 8)]); return r; }
  const tramos = [];
  let a = -1, b = -1;
  for (let i = 0; i <= lin.length; i++) {
    const voz = i < lin.length && lin[i] === lin[i];
    if (voz) { if (a < 0) a = i; b = i; }
    else if (a >= 0 && (i === lin.length || i - b > 0.45 / SALTO)) { if (b - a > 6) tramos.push([a * SALTO, b * SALTO]); a = -1; }
  }
  const fr = [];
  for (const t of tramos) {
    const u = fr[fr.length - 1];
    if (u && (u[1] - u[0] < 2.5 || t[1] - t[0] < 1) && t[0] - u[1] < 1.5 && t[1] - u[0] < 12) u[1] = t[1]; else fr.push([...t]);
  }
  return fr.map(([x, y], i) => [Math.max(0, i ? Math.max(x - 0.5, (x + fr[i - 1][1]) / 2) : x - 0.5), Math.min(dur, i < fr.length - 1 ? Math.min(y + 0.4, (y + fr[i + 1][0]) / 2) : y + 0.4)]);
}
// Qué parte de la frase se cantó afinada. Cantar en otra octava vale.
function evaluarFrase(lin, tono, cuadros, a, b) {
  const doblar = x => mod(x + 6, 12) - 6;
  let mejor = null;
  for (const r of [0, -0.08, 0.08, 0.16, 0.24]) {
    let n = 0, bien = 0; const d = [];
    for (const f of cuadros) {
      const t = f.t - r; if (t < a || t > b) continue;
      const o = lin[Math.round(t / SALTO)]; if (!(o === o)) continue;
      n++; if (f.m == null) continue;
      const x = doblar(f.m - o - tono); d.push(x); if (Math.abs(x) < 0.5) bien++;
    }
    if (n > 15 && (!mejor || bien / n > mejor.parte)) mejor = { parte: bien / n, desvio: mediana(d), oida: d.length / n };
  }
  return mejor;
}
if (typeof module !== 'undefined') module.exports = { sacarLinea, sacarFrases, evaluarFrase, SALTO };
