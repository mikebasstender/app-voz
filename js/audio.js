// Sonido: micrófono y voces de guía.
const Audio_ = {
  ctx: null, stream: null, analizador: null, fuente: null, buf: null, bus: null, seguidor: null,

  async abrir() {
    if (!this.ctx) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch {}
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state !== 'running') await this.ctx.resume();
    return this.ctx;
  },
  get ahora() { return this.ctx.currentTime; },
  get salida() { return Math.min(0.4, this.ctx.outputLatency || this.ctx.baseLatency || 0.02); },

  // El navegador suele "limpiar" la voz para llamadas; eso daña la afinación y se apaga.
  async abrirMicro() {
    const permiso = this.stream ? null : navigator.mediaDevices?.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (!this.stream && !permiso) throw new DOMException('', 'NotSupportedError');
    const [st] = await Promise.all([permiso, this.abrir()]);
    this.seguidor = new Seguidor();
    if (this.stream) return;
    this.stream = st;
    this.fuente = this.ctx.createMediaStreamSource(st);
    this.analizador = this.ctx.createAnalyser();
    this.analizador.fftSize = 4096;
    this.fuente.connect(this.analizador);
    this.buf = new Float32Array(4096);
    st.getTracks()[0].onended = () => { this.cerrarMicro(); window.dispatchEvent(new Event('micro-perdido')); };
  },
  cerrarMicro() {
    if (!this.stream) return;
    this.stream.getTracks().forEach(t => { t.onended = null; t.stop(); });
    this.fuente.disconnect();
    this.stream = this.fuente = this.analizador = null;
  },
  leer() {
    if (!this.analizador) return null;
    this.analizador.getFloatTimeDomainData(this.buf);
    const hz = detectarTono(this.buf, this.ctx.sampleRate);
    // El análisis usa los últimos 47 ms, así que la lectura corresponde a su centro.
    const m = this.seguidor.leer(hz ? aMidi(hz) : null, this.ctx.currentTime - 0.0235);
    this.momento = this.seguidor.t - this.retraso;
    return m;
  },
  // Lo que tarda el sonido en salir, llegar al oído y volver por el micrófono.
  // Cada micrófono guarda su propia medida; sin ella se usa un cálculo aproximado.
  momento: 0,
  get micro() { return this.stream?.getTracks()[0].label || 'micrófono'; },
  get estimado() { const l = this.stream?.getTracks()[0].getSettings?.().latency; return this.salida + (l > 0 && l < 0.3 ? l : 0.035); },
  get retraso() { return datos.retrasos?.[this.micro] ?? this.estimado; },

  nuevoBus() {
    this.callar();
    const g = this.ctx.createGain(), c = this.ctx.createDynamicsCompressor();
    // Solo frena los picos, para no aplastar el ataque.
    c.threshold.value = -5; c.knee.value = 4; c.ratio.value = 12; c.attack.value = 0.002; c.release.value = 0.12;
    g.connect(c); c.connect(this.ctx.destination);
    this.bus = { g, c, nodos: [] };
  },
  callar() {
    const b = this.bus;
    if (!b) return;
    this.bus = null;
    b.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
    setTimeout(() => { b.nodos.forEach(n => { try { n.stop(); } catch {} }); b.c.disconnect(); }, 150);
  },
  // Piano de cola grabado (Salamander, Alexander Holm, CC BY 3.0), una muestra cada tres semitonos.
  // Por muestra: desafinación en centésimas y volumen medio, para emparejarlas.
  MUESTRAS: { 33: [-7.5, 0.142], 36: [-10.5, 0.121], 39: [-6, 0.137], 42: [-4.5, 0.159], 45: [1.5, 0.151], 48: [-3.5, 0.113], 51: [-4, 0.142], 54: [-3, 0.073], 57: [0.5, 0.07], 60: [-1.5, 0.15], 63: [1.5, 0.084], 66: [-3, 0.119], 69: [0.5, 0.072], 72: [5, 0.051], 75: [3, 0.078], 78: [5, 0.086], 81: [7.5, 0.059], 84: [7.5, 0.039] },
  teclas: null, separar: false,
  cargarPiano() {
    return this._piano ||= Promise.all(Object.keys(this.MUESTRAS).map(async n => {
      const r = await fetch(`audio/piano/${n}.mp3`); if (!r.ok) throw new Error(r.status);
      const b = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await r.arrayBuffer()), x = b.getChannelData(0);
      let pico = 0, i = 0; for (let j = 0; j < Math.min(x.length, 44100); j++) pico = Math.max(pico, Math.abs(x[j]));
      while (i < x.length && Math.abs(x[i]) < pico * 0.03) i++;
      return [+n, { b, ini: Math.max(0, i / b.sampleRate - 0.002) }];
    })).then(l => { this.teclas = Object.fromEntries(l); }).catch(() => { this._piano = null; });
  },
  // Espera al piano un momento; si no llega, suena el sonido de reserva.
  async listo() { await this.abrir(); if (!this.teclas) await Promise.race([this.cargarPiano(), new Promise(r => setTimeout(r, 6000))]); },
  piano(m, t, d, vol, tipo, fuerza) {
    const { ctx, bus } = this, n = Object.keys(this.MUESTRAS).reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a), { b, ini } = this.teclas[n], [cent, media] = this.MUESTRAS[n];
    // Una nota larga se vuelve a tocar antes de apagarse, como haría un pianista.
    const veces = d > 3 ? Math.round(d / 2.2) : 1, trozo = d / veces;
    for (let k = 0; k < veces; k++) {
      const a = t + k * trozo, f0 = fuerza * (k ? 0.8 : 1), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = b; s.playbackRate.value = 2 ** ((m - n - cent / 100) / 12);
      f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.value = 1200 + 15000 * f0 * f0;
      const v = 2 * (1 - Math.exp(-2.4 * vol)) * (0.45 + 0.55 * f0) * (0.12 / media) ** 0.6;
      g.gain.setValueAtTime(v, a); g.gain.setValueAtTime(v, a + trozo); g.gain.setTargetAtTime(0, a + trozo, 0.07);
      s.connect(f); f.connect(g);
      if (this.separar && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = tipo === 'voz' ? -0.35 : 0.35; g.connect(p); p.connect(bus.g); } else g.connect(bus.g);
      s.start(a, ini); s.stop(a + trozo + 0.5); bus.nodos.push(s);
    }
  },
  // tipo: 'voz' (principal), 'guia' (tu línea), 'clic' y 'prueba' (tono para comprobar audífonos).
  // En notas deslizadas el piano toca la salida y la llegada, y la persona une.
  nota(m, t, d, vol = 0.3, tipo = 'voz', hasta = null, fuerza = 0.8) {
    if (this.teclas && (tipo === 'voz' || tipo === 'guia')) return this.piano(m, t, d, vol, tipo, fuerza);
    const { ctx, bus } = this, g = ctx.createGain(), f = ctx.createBiquadFilter();
    const hz = aHz(m);
    f.type = 'lowpass'; f.Q.value = 0.6;
    f.frequency.value = tipo === 'voz' ? Math.min(3200, hz * 5) : Math.min(5000, hz * 7);
    const ondas = tipo === 'voz' ? [['sawtooth', 0.45, -4], ['sawtooth', 0.45, 4], ['sine', 0.4, 0]] : [['triangle', 1, 0], ['sine', 0.25, 1200]];
    ondas.forEach(([tp, v, c]) => {
      const o = ctx.createOscillator(), a = ctx.createGain();
      o.type = tp; o.detune.value = c; a.gain.value = v;
      o.frequency.setValueAtTime(hz, t);
      if (hasta != null) o.frequency.exponentialRampToValueAtTime(aHz(hasta), t + d);
      o.connect(a); a.connect(f); o.start(t); o.stop(t + d + 0.12);
      bus.nodos.push(o);
    });
    const at = tipo === 'clic' ? 0.004 : 0.03;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + at);
    if (tipo === 'clic') g.gain.exponentialRampToValueAtTime(0.001, t + d);
    else { g.gain.setValueAtTime(vol, Math.max(t + at, t + d - 0.05)); g.gain.linearRampToValueAtTime(0, t + d + (hasta != null ? 0.01 : 0.03)); }
    f.connect(g); g.connect(bus.g);
  },
  // Entrada del pianista: bajo y acorde, con las notas apenas desgranadas.
  acorde(tonica, t, d, vol = 0.14, menor = false) {
    const base = 48 + mod(tonica - 48, 12);
    this.nota(base - 12, t, d, vol * 1.5, 'guia', null, 0.95);
    [0, menor ? 3 : 4, 7].forEach((x, i) => this.nota(base + x, t + 0.008 * (i + 1), d, vol, 'guia', null, 0.85));
  },
  // Acorde para reconocer: todas las notas igual de presentes, en la octava de la persona.
  acordeOido(a, t) {
    if (a.bajo) this.nota(a.m - 12 < 33 ? a.m : a.m - 12, t, a.d, 0.16, 'guia', null, 0.85);
    a.notas.forEach(m => this.nota(m, t, a.d, 0.24, 'guia', null, 0.9));
  },
};
Audio_.cargarPiano();
