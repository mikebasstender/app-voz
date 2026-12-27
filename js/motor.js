// Reproduce varias pistas a la vez, sin que se separen, y permite cambiar velocidad y tono.
// Funciona dentro del hilo de audio del navegador o, si no lo permite, en la página.
class Motor {
  constructor(srOut) {
    this.so = srOut; this.p = []; this.sr = 32000; this.largo = 0; this.pos = 0;
    this.suena = false; this.vel = 1; this.tono = 0; this.bucle = null; this.env = 0; this.avisos = [];
    this.H = Math.round(srOut * 0.024); this.cola = null; this.sal = null; this.k = 0;
  }
  orden(o) {
    if (o.pistas) { this.p = o.pistas.map(x => ({ L: x.L, R: x.R || x.L, v: x.v ?? 1, a: x.v ?? 1, d: 0 })); this.sr = o.sr; }
    // Cada pista puede saltarse un trozo del inicio, o entrar más tarde si es negativo.
    if (o.corre) o.corre.forEach((s, i) => { if (this.p[i]) this.p[i].d = Math.round(s * this.sr); });
    if (o.pistas || o.corre) { this.largo = Math.max(...this.p.map(x => x.L.length - x.d)); if (o.pistas) this.ir(0); }
    if (o.vol) o.vol.forEach((v, i) => { if (this.p[i]) this.p[i].v = v; });
    if (o.vel != null) this.vel = o.vel;
    if (o.tono != null) this.tono = o.tono;
    if (o.bucle !== undefined) this.bucle = o.bucle && o.bucle.map(t => t * this.sr);
    if (o.ir != null) this.ir(o.ir * this.sr);
    if (o.suena != null) this.suena = o.suena;
  }
  ir(x) { this.pos = Math.max(0, Math.min(this.largo - 1, x)); this.cola = this.sal = null; this.k = 0; this.env = 0; }
  // Posición de lo que suena ahora; al estirar, la cuenta va un trozo adelantada.
  get oida() { return Math.max(0, this.pos - (this.sal ? (2 * this.H - this.k) * this.vel * this.sr / this.so : 0)); }
  // Avanza y resuelve el final de la frase o de la canción.
  avanzar(d) {
    this.pos += d;
    const b = this.bucle;
    if (b && this.pos >= b[1]) { this.pos = b[0]; this.avisos.push('vuelta'); return true; }
    if (this.pos >= this.largo - 1) { this.pos = 0; this.suena = false; this.cola = this.sal = null; this.avisos.push('fin'); return true; }
    return false;
  }
  render(L, R) {
    const n = L.length;
    L.fill(0); R.fill(0);
    if (!this.suena || !this.largo) { this.env = 0; return; }
    if (Math.abs(this.vel - 1) < 0.001 && !this.tono) this.directo(L, R, n); else this.estirado(L, R, n);
  }
  directo(L, R, n) {
    if (this.sal) { this.sal = this.cola = null; this.env = 0; }
    const paso = this.sr / this.so, sube = 1 / (0.006 * this.so);
    for (let i = 0; i < n; i++) {
      const j = Math.floor(this.pos), f = this.pos - j;
      let l = 0, r = 0;
      for (const q of this.p) {
        q.a += (q.v - q.a) * 0.002;
        const z = j + q.d;
        if (q.a < 1e-4 || z + 2 >= q.L.length || z < 1) continue;
        const u = q.a * her(q.L, z, f); l += u; r += q.R === q.L ? u : q.a * her(q.R, z, f);
      }
      if (this.env < 1) this.env = Math.min(1, this.env + sube);
      L[i] = l * this.env / 32768; R[i] = r * this.env / 32768;
      if (this.avanzar(paso)) { this.env = 0; if (!this.suena) return; }
    }
  }
  estirado(L, R, n) {
    const sube = 1 / (0.006 * this.so);
    for (let i = 0; i < n; i++) {
      if (!this.sal || this.k >= this.H) { this.grano(); this.k = 0; if (!this.suena) return; }
      if (this.env < 1) this.env = Math.min(1, this.env + sube);
      L[i] = this.sal[0][this.k] * this.env; R[i] = this.sal[1][this.k] * this.env; this.k++;
    }
  }
  mezcla(j) { let s = 0; for (const q of this.p) if (q.v > 0.001 && j + q.d >= 0 && j + q.d < q.L.length) s += q.v * q.L[j + q.d]; return s; }
  // Corta trozos cortos y los une donde mejor encajan las ondas.
  grano() {
    const H = this.H, s = this.sr / this.so * 2 ** (this.tono / 12);
    let g = this.pos;
    if (this.cola) {
      const M = Math.round(0.011 * this.sr), K = 5, nk = Math.floor(H / K), ref = new Float32Array(nk);
      for (let k = 0; k < nk; k++) ref[k] = this.mezcla(Math.round(this.sig + k * K * s));
      const ini = Math.round(g) - M, seg = new Float32Array(2 * M + Math.ceil(H * s) + 2);
      for (let k = 0; k < seg.length; k++) seg[k] = this.mezcla(ini + k);
      let mejor = -Infinity, md = M;
      const prueba = d => {
        let c = 0, e = 1;
        for (let k = 0; k < nk; k++) { const x = seg[d + Math.round(k * K * s)]; c += x * ref[k]; e += x * x; }
        c /= Math.sqrt(e); if (c > mejor) { mejor = c; md = d; }
      };
      for (let d = 0; d <= 2 * M; d += 6) prueba(d);
      const c0 = md; for (let d = Math.max(0, c0 - 5); d <= Math.min(2 * M, c0 + 5); d++) prueba(d);
      g = ini + md;
    }
    const sal = [new Float32Array(H), new Float32Array(H)], cola = [new Float32Array(H), new Float32Array(H)];
    for (const q of this.p) {
      q.a = q.v; if (q.v < 0.001) continue;
      for (let c = 0; c < 2; c++) {
        const X = c ? q.R : q.L;
        for (let k = 0; k < 2 * H; k++) {
          const x = g + q.d + k * s, j = Math.floor(x);
          if (j < 0 || j + 1 >= X.length) continue;
          const w = 0.5 - 0.5 * Math.cos(Math.PI * k / H), v = q.v * w * (X[j] + (x - j) * (X[j + 1] - X[j])) / 32768;
          if (k < H) sal[c][k] += v; else cola[c][k - H] += v;
        }
      }
    }
    if (this.cola) for (let c = 0; c < 2; c++) for (let k = 0; k < H; k++) sal[c][k] += this.cola[c][k];
    this.sal = sal; this.cola = cola; this.sig = g + H * s;
    this.avanzar(H * this.vel * this.sr / this.so);
  }
}
function her(X, j, f) {
  const a = X[j - 1], b = X[j], c = X[j + 1], d = X[j + 2], p = (c - a) / 2, q = a - 2.5 * b + 2 * c - d / 2, r = (d - a) / 2 + 1.5 * (b - c);
  return ((r * f + q) * f + p) * f + b;
}
if (typeof registerProcessor === 'function') {
  registerProcessor('motor', class extends AudioWorkletProcessor {
    constructor() { super(); this.m = new Motor(sampleRate); this.c = 0; this.port.onmessage = e => { this.m.orden(e.data); this.c = 0; }; }
    process(_, [o]) {
      const L = o[0], R = o[1] || new Float32Array(L.length);
      this.m.render(L, R);
      if (this.c-- <= 0 || this.m.avisos.length) { this.port.postMessage({ pos: this.m.oida / this.m.sr, t: currentTime, suena: this.m.suena, avisos: this.m.avisos }); this.m.avisos = []; this.c = 12; }
      return true;
    }
  });
}
// Misma interfaz para las dos formas de sonar.
async function crearMotor(ctx, alRecibir) {
  let nodo, orden;
  try {
    await ctx.audioWorklet.addModule('js/motor.js');
    nodo = new AudioWorkletNode(ctx, 'motor', { numberOfInputs: 0, outputChannelCount: [2] });
    nodo.port.onmessage = e => alRecibir(e.data);
    orden = o => nodo.port.postMessage(o, o.pistas ? [...new Set(o.pistas.flatMap(p => [p.L.buffer, p.R?.buffer]).filter(Boolean))] : []);
  } catch {
    const m = new Motor(ctx.sampleRate);
    nodo = ctx.createScriptProcessor(2048, 0, 2);
    nodo.onaudioprocess = e => { m.render(e.outputBuffer.getChannelData(0), e.outputBuffer.getChannelData(1)); alRecibir({ pos: m.oida / m.sr, t: e.playbackTime, suena: m.suena, avisos: m.avisos }); m.avisos = []; };
    orden = o => m.orden(o);
  }
  nodo.connect(ctx.destination);
  return { orden, cerrar: () => { orden({ suena: false }); nodo.disconnect(); if (nodo.port) nodo.port.onmessage = null; else nodo.onaudioprocess = null; } };
}
if (typeof module !== 'undefined') module.exports = { Motor };
