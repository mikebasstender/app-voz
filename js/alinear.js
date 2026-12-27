// Encuentra el preconteo de cada pista y calcula cuánto correr cada una para que coincidan.
const SA = 8000, HE = 40, ANTES = 0.25;
function muestraInicio(pcm, sr, seg = 60) {
  const k = sr / SA, n = Math.min(Math.floor(pcm.length / k), seg * SA), x = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let q = 0; q < k; q++) s += pcm[i * k + q]; x[i] = s / k / 32768; }
  return x;
}
function golpes(x) {
  const n = Math.floor(x.length / HE), e = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < HE; j++) { const v = x[i * HE + j]; s += v * v; } e[i] = Math.sqrt(s / HE); }
  let max = 0; for (const v of e) max = Math.max(max, v);
  const umbral = Math.max(0.003, max * 0.05), r = [];
  for (let i = 0; i < n; i++) {
    if (e[i] < umbral) continue;
    let antes = 0, c = 0; for (let j = Math.max(0, i - 12); j < i - 1; j++) { antes += e[j]; c++; }
    if ((c && e[i] < 3 * antes / c) || (r.length && i - r[r.length - 1].i < 14)) continue;
    let p = i; for (let j = i; j < Math.min(n, i + 10); j++) if (e[j] > e[p]) p = j;
    let fin = p; while (fin < n && e[fin] > e[p] * 0.3) fin++;
    r.push({ i, t: i * HE / SA, corto: fin - i < 36 });
  }
  return r;
}
// Serie de golpes cortos y regulares: 1 2 3 4, o también 1 - 2 - 1 2 3 4.
function preconteo(x) {
  const g = golpes(x); let mejor = [];
  for (let a = 0; a < Math.min(g.length, 14); a++) {
    if (!g[a].corto) continue;
    const s = [g[a].t]; let d0 = 0;
    for (let b = a + 1; b < g.length && s.length < 16; b++) {
      const d = g[b].t - s[s.length - 1];
      if (!g[b].corto || d < 0.2 || d > 2.4) break;
      if (!d0) d0 = d; else if (![0.25, 0.5, 1, 2, 4].some(q => Math.abs(d / d0 - q) < 0.07 * q)) break;
      s.push(g[b].t);
    }
    if (s.length >= 3 && s.length > mejor.length) mejor = s;
  }
  return mejor;
}
const parecido = (a, ia, b, ib, n) => {
  if (ib < 0 || ib + n > b.length || ia < 0 || ia + n > a.length) return null;
  let s = 0, p = 1e-7, q = 1e-7; for (let i = 0; i < n; i++) { const u = a[ia + i], v = b[ib + i]; s += u * v; p += u * u; q += v * v; }
  return s / Math.sqrt(p * q);
};
// Compara los golpes de A con B corrida s segundos. Un golpe cortado al inicio no suma ni resta.
function encaje(A, cl, pulso, B, golpesB) {
  const N = Math.round(0.05 * SA), ini = cl.map(t => Math.round((t - 0.008) * SA)), cand = new Set();
  golpesB.slice(0, 60).forEach(g => cl.forEach(t => cand.add(Math.round((g.t - t) * SA / 40) * 40)));
  const puntos = [];
  for (const c of cand) {
    let mejor = null;
    for (let d = c - 80; d <= c + 80; d++) {
      let s = 0, m = 0;
      for (const i of ini) { const r = parecido(A, i, B, i + d, N); if (r != null) { s += r; m++; } }
      if (m >= Math.min(3, ini.length) && (!mejor || s > mejor.s)) mejor = { d, s, m };
    }
    if (!mejor) continue;
    let p = mejor.s + 0.5 * (ini.length - mejor.m);
    // Donde A calla, B tampoco debe tener un golpe del preconteo.
    for (const [t, ref] of [[cl[0] - pulso, 0], [cl[cl.length - 1] + pulso, ini.length - 1]]) {
      const i = Math.round((t - 0.008) * SA); if (i < 0) continue;
      let r = 0; for (const k of [ref, ini.length - 1]) for (let j = -40; j <= 40; j += 2) r = Math.max(r, parecido(A, ini[k], B, i + mejor.d + j, N) || 0);
      if (r > 0.6) p -= r;
    }
    puntos.push({ ...mejor, p });
  }
  puntos.sort((a, b) => b.p - a.p);
  const [u] = puntos; if (!u) return null;
  const otro = puntos.find(v => Math.abs(v.d - u.d) > 0.1 * SA);
  return { d: u.d / SA, seguro: u.s / u.m > 0.6 && (!otro || u.p - otro.p > 0.3), nota: u.s / u.m };
}
// pistas: { canto: Float32Array a 8 kHz, ... }. corre[k] = segundos que se saltan al inicio de k.
function alinear(pistas) {
  const ks = Object.keys(pistas), con = ks.map(k => ({ k, c: preconteo(pistas[k]) }));
  const res = { corre: Object.fromEntries(ks.map(k => [k, 0])), dudas: [], golpes: [], pulso: 0.5 };
  // Las voces dejan ver el preconteo limpio; en el instrumental se confunde con la batería.
  const voces = con.filter(x => x.k !== 'inst' && x.c.length), ref = (voces.length ? voces : con.filter(x => x.c.length)).sort((a, b) => b.c.length - a.c.length)[0];
  if (!ref) { res.dudas = ks.length > 1 ? ks : []; res.sin = true; return res; }
  const cl = ref.c; res.pulso = Math.min(...cl.slice(1).map((t, i) => t - cl[i]));
  const cero = cl[0] - ANTES; res.corre[ref.k] = cero; res.golpes = cl.map(t => t - cero);
  for (const k of ks) {
    if (k === ref.k) continue;
    const r = encaje(pistas[ref.k], cl, res.pulso, pistas[k], golpes(pistas[k]));
    if (r && r.nota > 0.35) res.corre[k] = cero + r.d;
    if (!r?.seguro) res.dudas.push(k);
  }
  return res;
}
// Quita de la melodía los golpes del preconteo. golpesK está en el tiempo de la propia pista.
function sinGolpes(lin, golpesK) {
  if (lin) for (const t of golpesK) for (let i = Math.max(0, Math.floor((t - 0.04) / SALTO)); i <= Math.min(lin.length - 1, Math.ceil((t + 0.15) / SALTO)); i++) lin[i] = NaN;
  return lin;
}
// Lleva una melodía al tiempo común de la canción.
function correrLinea(lin, s, dur) {
  if (!lin) return null;
  const d = Math.round(s / SALTO), r = new Float32Array(Math.ceil(dur / SALTO)).fill(NaN);
  for (let i = Math.max(0, -d); i < r.length && i + d < lin.length; i++) r[i] = lin[i + d];
  return r;
}
if (typeof module !== 'undefined') module.exports = { muestraInicio, preconteo, golpes, alinear, sinGolpes, correrLinea };
