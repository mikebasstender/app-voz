// Detección de la nota cantada (método YIN) a partir del sonido del micrófono.
const HZ_MIN = 62, HZ_MAX = 1200;
let _dif = new Float32Array(0);
function detectarTono(buf, sr) {
  const W = Math.round(sr * 0.03), tMax = Math.floor(sr / HZ_MIN), tMin = Math.floor(sr / HZ_MAX);
  const ini = buf.length - W - tMax - 1;
  if (ini < 0) return null;
  let e = 0;
  for (let i = ini; i < buf.length; i++) e += buf[i] * buf[i];
  if (Math.sqrt(e / (buf.length - ini)) < 0.003) return null;
  if (_dif.length <= tMax) _dif = new Float32Array(tMax + 1);
  const d = _dif;
  let acum = 0;
  d[0] = 1;
  for (let t = 1; t <= tMax; t++) {
    let s = 0;
    for (let i = ini; i < ini + W; i++) { const x = buf[i] - buf[i + t]; s += x * x; }
    acum += s;
    d[t] = acum ? s * t / acum : 1;
  }
  let t = -1;
  for (let i = tMin; i < tMax; i++) if (d[i] < 0.13) { while (i + 1 < tMax && d[i + 1] < d[i]) i++; t = i; break; }
  if (t < 0) {
    let min = 0.25;
    for (let i = tMin; i < tMax; i++) if (d[i] < min) { min = d[i]; t = i; }
    if (t < 0) return null;
  }
  const a = d[t - 1], b = d[t], c = d[t + 1], k = a + c - 2 * b;
  const hz = sr / (t + (k > 0 ? (a - c) / (2 * k) : 0));
  return hz >= HZ_MIN && hz <= HZ_MAX ? hz : null;
}

// Sigue la voz: quita saltos sueltos con la mediana de las últimas lecturas.
class Seguidor {
  constructor() { this.u = []; this.ts = []; this.t = 0; }
  // t: momento del sonido leído. La mediana responde por la lectura del medio, no por la última.
  leer(midi, t = 0) {
    this.u.push(midi); this.ts.push(t);
    if (this.u.length > 5) { this.u.shift(); this.ts.shift(); }
    this.t = this.ts[this.ts.length >> 1];
    const v = this.u.filter(x => x != null).sort((a, b) => a - b);
    return midi == null || v.length < 3 ? null : v[v.length >> 1];
  }
}

// Cuánto se mueve una nota sostenida, en centésimas de semitono, sin contar el vibrato.
function estabilidad(cuadros) {
  const s = [];
  for (let i = 0; i < cuadros.length; i++) {
    let a = 0, n = 0;
    for (let j = i; j < cuadros.length && cuadros[j].t - cuadros[i].t < 0.2; j++) { a += cuadros[j].m; n++; }
    if (cuadros[cuadros.length - 1].t - cuadros[i].t >= 0.2) s.push(a / n);
  }
  if (s.length < 5) return null;
  const med = s.reduce((a, b) => a + b) / s.length;
  return 100 * Math.sqrt(s.reduce((a, b) => a + (b - med) * (b - med), 0) / s.length);
}
if (typeof module !== 'undefined') module.exports = { detectarTono, Seguidor, estabilidad };
