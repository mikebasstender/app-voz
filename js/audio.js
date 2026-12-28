// Sonido: micrófono y voces de guía.
const Audio_ = {
  ctx: null, stream: null, analizador: null, fuente: null, buf: null, bus: null, seguidor: null,

  // En iPhone, sobre todo desde el icono de inicio, el audio puede decir que está encendido con el
  // reloj congelado: ni suena ni oye (WebKit 263627, 276016 y 291892). Por eso, cada vez que se
  // usa, se comprueba que el reloj avance; si no, se reinicia y, si hace falta, se crea de nuevo.
  trabado: false, _abriendo: null,
  async abrir() { this.despertar(); await this.asegurar(); return this.ctx; },
  // Va dentro del toque de la persona, sin esperas antes: iOS solo deja encender el audio ahí.
  despertar(tipo = this.stream ? 'play-and-record' : 'playback') {
    this.sesion(tipo);
    if (!this.ctx || this.trabado || this.ctx.state === 'closed') this.renovar();
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },
  // 'playback' suena por el altavoz aunque el iPhone esté en silencio; con micrófono hace falta la otra.
  sesion(tipo) { try { const s = navigator.audioSession; if (s && s.type !== tipo) s.type = tipo; } catch {} },
  renovar() {
    const viejo = this.ctx;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.bus = null; this.trabado = false;
    if (!viejo) return;
    this.nuevo = true; try { viejo.close().catch(() => {}); } catch {}
    if (this.stream) this.conectar();
  },
  async avanza(ms) {
    const c = this.ctx, t = c.currentTime, fin = performance.now() + ms;
    while (performance.now() < fin) { await new Promise(r => setTimeout(r, 10)); if (this.ctx !== c) return false; if (c.state === 'running' && c.currentTime > t) return true; }
    return false;
  },
  // Apagar y encender. En iOS estas órdenes a veces nunca responden, así que no se esperan sin límite.
  async reiniciar() {
    const c = this.ctx, tope = p => Promise.race([Promise.resolve(p).catch(() => {}), new Promise(r => setTimeout(r, 300))]);
    await tope(c.suspend()); await tope(c.resume());
  },
  asegurar() {
    return this._abriendo ||= (async () => {
      let bien = await this.avanza(900);
      if (!bien) { await this.reiniciar(); bien = await this.avanza(400); }
      if (!bien) { this.renovar(); this.ctx.resume().catch(() => {}); bien = await this.avanza(700); }
      if (!bien) { this.trabado = true; throw new DOMException('', 'AudioTrabado'); }
      if (this.nuevo) { this.nuevo = false; window.dispatchEvent(new Event('audio-nuevo')); }
    })().finally(() => { this._abriendo = null; });
  },
  // Mientras la app está a la vista, avisa si el audio se congela a mitad de camino.
  vigilar() {
    let antes = -1, quieto = 0;
    setInterval(() => {
      const c = this.ctx; if (!c || document.hidden || this._abriendo || this.trabado) { quieto = 0; return; }
      if (c.state === 'interrupted') c.resume().catch(() => {});
      if (c.state === 'suspended' || c.currentTime !== antes) { antes = c.currentTime; quieto = 0; return; }
      if (++quieto === 1) this.reiniciar();
      if (quieto > 3) { quieto = 0; this.trabado = true; if (this.stream) window.dispatchEvent(new Event('audio-trabado')); }
    }, 700);
  },
  // Resumen corto para saber qué pasó en un aparato que no tenemos a mano.
  get estado() { const p = this.stream?.getTracks()[0]; return [this.ctx?.state, this.ctx?.sampleRate, this.ctx?.currentTime.toFixed(1), navigator.audioSession?.type, p && p.readyState + (p.muted ? ' mudo' : ''), this.nivel.toFixed(4)].map(x => x ?? '-').join(' · '); },
  get ahora() { return this.ctx.currentTime; },
  get salida() { return Math.min(0.4, this.ctx.outputLatency || this.ctx.baseLatency || 0.02); },

  // El navegador suele "limpiar" la voz para llamadas; eso daña la afinación y se apaga.
  pedirMicro() { return navigator.mediaDevices?.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); },
  async abrirMicro() {
    if (this.stream && this.stream.getTracks()[0].readyState !== 'live') this.cerrarMicro();
    this.despertar(this.stream ? undefined : 'play-and-record');
    const permiso = this.stream ? null : this.pedirMicro();
    if (!this.stream && !permiso) throw new DOMException('', 'NotSupportedError');
    // La ventana del permiso puede pausar el audio: se comprueba después, no antes.
    let st; try { st = await permiso; } catch (e) { this.sesion('playback'); throw e; }
    this.seguidor = new Seguidor(); this.ceros = 0; this.intentos = 0;
    if (st) this.usar(st);
    try { await this.asegurar(); } catch (e) { this.cerrarMicro(); throw e; }
  },
  usar(st) {
    this.stream = st; this.conectar();
    st.getTracks()[0].onended = () => { this.cerrarMicro(); window.dispatchEvent(new Event('micro-perdido')); };
  },
  conectar() {
    try { this.fuente?.disconnect(); } catch {}
    this.fuente = this.ctx.createMediaStreamSource(this.stream);
    this.analizador = this.ctx.createAnalyser();
    // Con interfaces de audio a 96 o 192 kHz hacen falta más muestras para abarcar el mismo tiempo.
    this.paso = Math.max(1, Math.round(this.ctx.sampleRate / 48000));
    this.analizador.fftSize = Math.min(32768, 4096 * 2 ** Math.ceil(Math.log2(this.paso)));
    this.fuente.connect(this.analizador);
    this.buf = new Float32Array(this.analizador.fftSize); this.corto = new Float32Array(4096);
  },
  // Un micrófono abierto que solo entrega ceros: primero se vuelve a conectar y luego se pide otra vez.
  ceros: 0, intentos: 0,
  async revivir() {
    this.ceros = 0; if (++this.intentos === 1) return this.conectar();
    const viejo = this.stream;
    try {
      const st = await this.pedirMicro();
      if (this.stream !== viejo) return st.getTracks().forEach(t => t.stop());
      viejo.getTracks().forEach(t => { t.onended = null; t.stop(); }); this.usar(st);
    } catch {}
  },
  cerrarMicro() {
    if (!this.stream) return;
    this.stream.getTracks().forEach(t => { t.onended = null; t.stop(); });
    this.fuente.disconnect();
    this.stream = this.fuente = this.analizador = null; this.sesion('playback');
  },
  nivel: 0, paso: 1, corto: null,
  leer(piso) {
    if (!this.analizador) return null;
    this.analizador.getFloatTimeDomainData(this.buf);
    // Promedia las muestras sobrantes y se queda con las últimas 4096.
    const b = this.buf, x = this.corto, p = this.paso, ini = b.length - x.length * p; let e = 0;
    for (let i = 0; i < x.length; i++) { let s = 0; for (let j = 0; j < p; j++) s += b[ini + i * p + j]; x[i] = s / p; e += x[i] * x[i]; }
    this.nivel = Math.sqrt(e / x.length);
    if (this.nivel > 0) this.ceros = this.intentos = 0; else if (!this.ceros) this.ceros = performance.now(); else if (performance.now() - this.ceros > 1500 && this.intentos < 2) this.revivir();
    const hz = detectarTono(x, this.ctx.sampleRate / p, piso);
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
      if (this.separar && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = { voz: -0.35, otra: -0.05 }[tipo] ?? 0.35; g.connect(p); p.connect(bus.g); } else g.connect(bus.g);
      s.start(a, ini); s.stop(a + trozo + 0.5); bus.nodos.push(s);
    }
  },
  // tipo: 'voz' (principal), 'otra' (tercera línea), 'guia' (tu línea), 'clic' y 'prueba' (tono para comprobar audífonos).
  // En notas deslizadas el piano toca la salida y la llegada, y la persona une.
  nota(m, t, d, vol = 0.3, tipo = 'voz', hasta = null, fuerza = 0.8) {
    if (this.teclas && (tipo === 'voz' || tipo === 'otra' || tipo === 'guia')) return this.piano(m, t, d, vol, tipo, fuerza);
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
  // Voz cantada de las muestras (CHiAKi, ver README). js/voces.js dice qué hay grabado: cada ejercicio
  // cada tres semitonos. Se toma la grabación más cercana y se ajusta hasta dos semitonos; si a esa
  // altura no hay, se usa la octava vecina, y si tampoco, null: entonces suena el piano.
  _voces: {},
  async traerVoz(id, m, octavas = [0, 12, -12]) {
    for (const oct of octavas) {
      const T = (VOCES[id] || []).reduce((a, b) => a == null || Math.abs(b - m - oct) < Math.abs(a - m - oct) ? b : a, null);
      if (T == null || Math.abs(T - m - oct) > 2) continue;
      const u = `audio/voz/${id}-${T}.mp3?v=${VOCES_V}`;
      const b = await Promise.race([this._voces[u] ||= fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(x => new OfflineAudioContext(1, 1, 44100).decodeAudioData(x)).catch(() => { delete this._voces[u]; return null; }), new Promise(r => setTimeout(r, 5000, null))]);
      return b && { b, oct, ritmo: 2 ** ((m + oct - T) / 12) };
    }
    return null;
  },
  // t es cuando debe caer la primera vocal: la consonante suena un poco antes.
  cantar(v, t, d = null, vol = 0.85) {
    const { ctx, bus } = this, s = ctx.createBufferSource(), g = ctx.createGain(), a = Math.max(ctx.currentTime, t - VOCES_ANTES / v.ritmo);
    s.buffer = v.b; s.playbackRate.value = v.ritmo; g.gain.setValueAtTime(vol, a);
    if (d != null) { g.gain.setValueAtTime(vol, t + d - 0.08); g.gain.linearRampToValueAtTime(0, t + d); }
    s.connect(g); g.connect(bus.g); s.start(a, Math.max(0, VOCES_ANTES - (t - a) * v.ritmo)); if (d != null) s.stop(t + d + 0.05);
    bus.nodos.push(s);
  },
  // Una frase de los ejemplos a dos y tres voces (js/ejemplos.js). t es cuando cae la primera vocal.
  async traerFrase(id) {
    const u = `audio/ejemplo/${id}.mp3?v=${EJEMPLOS_V}`;
    return Promise.race([this._voces[u] ||= fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(x => new OfflineAudioContext(1, 1, 44100).decodeAudioData(x)).catch(() => { delete this._voces[u]; return null; }), new Promise(r => setTimeout(r, 8000, null))]);
  },
  frase(b, t, lado = 0, vol = 0.85) {
    const { ctx, bus } = this, s = ctx.createBufferSource(), g = ctx.createGain(), a = Math.max(ctx.currentTime, t - VOCES_ANTES); let q = g;
    s.buffer = b; g.gain.value = vol; s.connect(g);
    if (ctx.createStereoPanner) { q = ctx.createStereoPanner(); q.pan.value = lado; g.connect(q); }
    q.connect(bus.g); s.start(a, Math.max(0, VOCES_ANTES - (t - a))); bus.nodos.push(s);
  },
  // Aire: una inspiración o una «s», hechas con ruido.
  aire(que, t, d) {
    const { ctx, bus } = this, n = Math.ceil(ctx.sampleRate * 2), b = this._ruido?.sampleRate === ctx.sampleRate ? this._ruido : (this._ruido = ctx.createBuffer(1, n, ctx.sampleRate));
    const x = b.getChannelData(0); if (!x[1]) for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), toma = que === 'Toma', v = toma ? 0.1 : 0.16, e = Math.min(0.12, d / 4);
    s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = toma ? 1500 : 6500; f.Q.value = toma ? 0.8 : 1.2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (toma ? d * 0.6 : e)); g.gain.setValueAtTime(v, t + d - e); g.gain.linearRampToValueAtTime(0, t + d);
    s.connect(f); f.connect(g); g.connect(bus.g); s.start(t); s.stop(t + d + 0.05); bus.nodos.push(s);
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
Audio_.cargarPiano(); Audio_.vigilar();
