// Canciones: cargar pistas separadas y aprenderlas por frases.
const PISTAS = { canto: 'Canto', coros: 'Coros', inst: 'Instrumental' };
const SR = 32000;
let nueva = {};
const C = { f: null, motor: null, pos: 0, en: 0, suena: false, i: 0, bucle: true, vel: 1, tono: 0, vol: {}, linea: null, mic: false, cuadros: [], raf: 0, libre: false };

async function verCanciones() {
  const mas = el('button', { className: 'tarjeta mas', onclick: abrirNueva }, el('span', { className: 'dibujo', textContent: '+' }), el('b', { textContent: 'Agregar canción' }));
  let l = [];
  try { l = await Canciones.lista(); $('ca-msg').textContent = ''; } catch { $('ca-msg').textContent = 'Este navegador no deja guardar canciones aquí. Prueba fuera del modo privado.'; }
  $('ca-lista').replaceChildren(mas, ...l.sort((a, b) => b.creada - a.creada).map(f => el('button', { className: 'tarjeta', onclick: () => abrirCancion(f) },
    el('span', { className: 'dibujo' }, miniLinea(f.lineas.canto || f.lineas.coros)), el('b', { textContent: f.nombre }), el('small', { textContent: Object.keys(f.pistas).map(k => PISTAS[k]).join(', ') }))));
}

// ---------- Agregar ----------
function abrirNueva() { nueva = {}; $('nu-nombre').value = ''; $('nu-e').textContent = ''; $('nu-ir').textContent = 'Guardar canción'; pistasNuevas(); $('d-nueva').showModal(); }
function pistasNuevas(quieto) {
  $('nu-pistas').replaceChildren(...Object.entries(PISTAS).map(([k, n]) => {
    const i = el('input', { type: 'file', accept: 'audio/*,.mp3,.wav,.m4a,.aac,.flac,.ogg', className: 'oculto', id: 'nu-' + k, disabled: !!quieto, onchange: e => { if (e.target.files[0]) { nueva[k] = e.target.files[0]; pistasNuevas(); } } });
    const lab = el('label', { className: 'soltar fila-pista' + (nueva[k] ? ' llena' : '') }, el('b', { textContent: n }), el('span', { textContent: nueva[k]?.name || 'Elegir archivo' })); lab.htmlFor = 'nu-' + k;
    const fila = el('div', { className: 'fila pista-nueva' }, i, lab);
    if (nueva[k] && !quieto) { const s = el('select', { ariaLabel: `Qué es ${nueva[k].name}`, onchange: e => { const d = e.target.value, a = nueva[k]; if (d === 'quitar') delete nueva[k]; else { nueva[k] = nueva[d]; nueva[d] = a; if (!nueva[k]) delete nueva[k]; } pistasNuevas(); } }, ...Object.entries(PISTAS).map(([v, t]) => el('option', { value: v, textContent: `Es ${t.toLowerCase()}`, selected: v === k })), el('option', { value: 'quitar', textContent: 'Quitar' })); fila.append(s); }
    return fila;
  }));
  $('nu-varias').disabled = !!quieto; $('nu-ir').disabled = !!quieto || !Object.keys(nueva).length;
}
const repartir = nombre => { const s = nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return /instrum|karaoke|backing.?track|minus|sin.?voz/.test(s) ? 'inst' : /coro|back|bgv|harmon|armon|choir|segunda/.test(s) ? 'coros' : /canto|voz|vocal|lead|voice|sing/.test(s) ? 'canto' : null; };
$('nu-varias').onchange = e => {
  const fs = [...e.target.files].slice(0, 3), sueltas = [];
  fs.forEach(f => { const k = repartir(f.name); if (k && !nueva[k]) nueva[k] = f; else sueltas.push(f); });
  sueltas.forEach(f => { const k = ['inst', 'canto', 'coros'].find(k => !nueva[k]); if (k) nueva[k] = f; });
  if (!$('nu-nombre').value && fs[0]) $('nu-nombre').value = fs[0].name.replace(/\.[^.]+$/, '').replace(/[\[(_-]*\s*(instrumental|coros?|backing vocals?|lead vocals?|vocals?|canto|voz|karaoke)[\])]*/gi, '').replace(/[_]+/g, ' ').replace(/[\s-]+$/, '').trim().slice(0, 60);
  e.target.value = ''; $('nu-e').textContent = fs.length > 1 ? 'Revisa que cada archivo quedó en su lugar.' : ''; pistasNuevas();
};
// 32 000 muestras por segundo y 16 bits: suena bien y cabe en la memoria de un celular.
async function decodificar(ab, estereo) {
  const b = await new OfflineAudioContext(1, 1, SR).decodeAudioData(ab), a = x => { const s = new Int16Array(x.length); for (let i = 0; i < x.length; i++) s[i] = Math.max(-32768, Math.min(32767, x[i] * 32767)); return s; };
  if (b.numberOfChannels < 2) return { L: a(b.getChannelData(0)) };
  const l = b.getChannelData(0), r = b.getChannelData(1);
  if (estereo) return { L: a(l), R: a(r) };
  for (let i = 0; i < l.length; i++) l[i] = (l[i] + r[i]) / 2;
  return { L: a(l) };
}
$('nu-ir').onclick = async () => {
  const di = t => { $('nu-e').textContent = t; }, tomadas = { ...nueva }, turno = nueva; let k;
  pistasNuevas(true); $('nu-ir').textContent = 'Preparando…';
  try {
    const f = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nombre: $('nu-nombre').value.trim() || 'Sin nombre', creada: Date.now(), pistas: {}, lineas: {}, dudosa: {}, duras: {}, dur: 0 }, audios = {}, inicios = {};
    for (k of Object.keys(PISTAS)) {
      if (!tomadas[k]) continue;
      di(`Abriendo ${PISTAS[k].toLowerCase()}…`);
      const ab = await tomadas[k].arrayBuffer(); audios[k] = ab.slice(0); f.pistas[k] = tomadas[k].name;
      const { L } = await decodificar(ab, false); inicios[k] = muestraInicio(L, SR); f.duras[k] = L.length / SR;
      if (k !== 'inst') { const r = await sacarLinea(L, SR, p => di(`Sacando la melodía de ${PISTAS[k].toLowerCase()}: ${Math.round(p * 100)} %`)); if (!r.vacia) f.lineas[k] = r.linea; f.dudosa[k] = r.dudosa; }
    }
    k = null;
    if (nueva !== turno || !$('d-nueva').open) return;
    di('Buscando el preconteo…'); await new Promise(r => setTimeout(r, 30));
    acomodar(f, alinear(inicios));
    di('Guardando…'); await Canciones.guardar(f, audios);
    try { navigator.storage?.persist?.(); } catch {}
    $('d-nueva').close(); verCanciones(); abrirCancion(f);
  } catch (e) {
    di(k ? `No pude abrir el archivo de ${PISTAS[k].toLowerCase()}. Prueba exportarlo en MP3 o WAV.` : e?.name === 'QuotaExceededError' ? 'No hay espacio en este aparato. Borra otra canción o usa archivos MP3.' : 'No se pudo guardar la canción en este navegador.');
    $('nu-ir').textContent = 'Guardar canción'; pistasNuevas();
  }
};
$('d-nueva').addEventListener('close', () => { nueva = {}; });

// ---------- Alinear ----------
const duraEn = f => Math.max(...Object.keys(f.pistas).map(k => f.duras[k] - f.corre[k]));
const lineaDe = (f, k) => correrLinea(f.lineas[k], f.corre[k], f.dur);
function acomodar(f, r) {
  f.corre = r.corre; f.golpes = r.golpes; f.pulso = r.pulso; f.dudas = r.dudas; f.sinConteo = !!r.sin; f.dur = duraEn(f);
  for (const k of Object.keys(f.lineas)) sinGolpes(f.lineas[k], r.golpes.map(t => t + r.corre[k]));
  const k = f.lineas.canto ? 'canto' : 'coros', l = lineaDe(f, k); f.guia = k;
  f.frases = sacarFrases(l, f.dur); if (!f.frases.length) f.frases = sacarFrases(null, f.dur);
}
// Canciones guardadas antes de que existiera la alineación.
function completar(f) { if (!f.corre) { f.corre = Object.fromEntries(Object.keys(f.pistas).map(k => [k, 0])); f.duras = Object.fromEntries(Object.keys(f.pistas).map(k => [k, f.dur])); f.golpes = []; f.pulso = 0.5; f.dudas = []; f.nueva = true; } return f; }
const y = l => l.map(k => PISTAS[k].toLowerCase()).join(' y ');
function estadoAlinear(f) {
  if (claves().length < 2) return '';
  if (f.nueva) return 'Esta canción se cargó antes de que la app alineara las pistas. Toca «Alinear con el preconteo».';
  if (f.sinConteo) return 'No encontré un preconteo claro. Ajusta las pistas a mano, comparándolas con el instrumental.';
  if (f.dudas.length) return `No estoy seguro de haber alineado bien ${y(f.dudas)}. Compruébalo oyendo el preconteo.`;
  return 'Alineé las pistas con el preconteo.';
}
function verAlinear() {
  const f = C.f, ks = claves(); $('so-alinear').hidden = ks.length < 2; if (ks.length < 2) return;
  $('so-ae').textContent = estadoAlinear(f); $('so-conteo').disabled = !f.golpes.length || !C.listo; $('so-auto').disabled = !C.listo;
  $('so-mover').replaceChildren(...ks.map(k => el('div', { className: 'mover' }, el('b', { textContent: PISTAS[k] }), ...[[f.pulso, 'Un tiempo antes'], [0.02, 'Antes'], [-0.02, 'Después'], [-f.pulso, 'Un tiempo después']].map(([d, t]) => el('button', { textContent: t, ariaLabel: `${PISTAS[k]}: ${t.toLowerCase()}`, onclick: () => mover(k, d) })))));
}
function mover(k, d) {
  const f = C.f, t = posAhora(); f.corre[k] += d; f.dudas = f.dudas.filter(x => x !== k); f.dur = duraEn(f);
  if (k === f.guia) f.frases = f.frases.map(([a, b]) => [Math.max(0, a - d), Math.min(f.dur, Math.max(1, b - d))]);
  C.pos = t; C.en = Audio_.ahora; tras();
}
function tras() {
  const f = C.f; C.lin = { canto: lineaDe(f, 'canto'), coros: lineaDe(f, 'coros') }; C.clave = null; C.cuadros = [];
  C.motor?.orden({ corre: claves().map(k => f.corre[k]) }); if (C.motor && C.bucle && !C.conteo) C.motor.orden({ bucle: f.frases[C.i] });
  Canciones.guardar(f).catch(() => {}); verAlinear(); dibCancion();
}
$('so-auto').onclick = async () => {
  const f = C.f; suena(false); $('so-ae').textContent = 'Buscando el preconteo…'; $('so-auto').disabled = true;
  try {
    const ini = {}; for (const k of claves()) { const { L } = await decodificar(await Canciones.audio(f.id, k), false); if (C.f !== f) return; ini[k] = muestraInicio(L, SR); f.duras[k] = L.length / SR; }
    const r = alinear(ini); if (r.sin) { f.nueva = false; f.sinConteo = true; } else { f.nueva = false; acomodar(f, r); }
    tras(); irFrase(0);
  } catch { $('so-ae').textContent = 'No pude abrir las pistas para alinearlas.'; $('so-auto').disabled = false; }
};
$('so-conteo').onclick = async () => {
  if (!await despierto() || !C.motor) return; const f = C.f; suena(false);
  const fin = f.golpes[f.golpes.length - 1] + f.pulso * 0.9; C.conteo = true; C.cuadros = [];
  claves().forEach(k => { C.vol[k] = 0.8; }); vols(); mandos();
  C.motor.orden({ bucle: [0, fin], ir: 0 }); C.pos = 0; suena(true);
  $('so-e').textContent = 'Cada golpe debe sonar como uno solo. Si lo oyes doble, mueve la pista que suena corrida.';
};

// ---------- Reproductor ----------
async function despierto() { try { await Audio_.abrir(); return true; } catch (e) { $('so-e').textContent = mensajeMicro(e); return false; } }
const claves = () => Object.keys(PISTAS).filter(k => C.f.pistas[k]);
async function abrirCancion(f) {
  completar(f);
  Object.assign(C, { f, lin: {}, conteo: false, pos: 0, suena: false, i: 0, bucle: true, vel: 1, tono: 0, mic: false, cuadros: [], linea: (empezoSegundas() ? ['coros', 'canto'] : ['canto', 'coros']).find(k => f.lineas[k]) || null, vol: Object.fromEntries(Object.keys(f.pistas).map(k => [k, 0.8])), listo: false });
  C.lin = { canto: lineaDe(f, 'canto'), coros: lineaDe(f, 'coros') }; C.clave = null;
  $('so-t').textContent = f.nombre; mandos(); $('d-cancion').showModal(); $('d-cancion').scrollTop = 0; dibCancion();
  const di = t => { $('so-e').textContent = t; }; di('Abriendo las pistas…');
  try {
    const ctx = await Audio_.abrir(), pistas = [];
    for (const k of claves()) { const p = await decodificar(await Canciones.audio(f.id, k), k === 'inst'); if (C.f !== f) return; pistas.push({ ...p, v: C.vol[k] }); }
    const m = await crearMotor(ctx, recibir); if (C.f !== f) return m.cerrar();
    C.motor = m; C.motor.orden({ pistas, sr: SR, corre: claves().map(k => f.corre[k]) }); C.listo = true; irFrase(0);
    di(claves().length > 1 && (f.nueva || f.sinConteo || f.dudas.length) ? `${estadoAlinear(f)} Está más abajo, en «Alinear pistas».` : f.dudosa[C.linea] ? 'En esta pista parecen sonar varias voces a la vez, así que la línea puede salir mal en algunas partes.' : C.linea ? 'Toca reproducir. La línea negra es la que vas a cantar.' : 'Toca reproducir.');
  } catch (e) { di(e?.name === 'AudioTrabado' ? mensajeMicro(e) : 'No pude abrir esta canción. Bórrala y vuelve a cargarla.'); }
  mandos();
}
function cerrarCancion() {
  cancelAnimationFrame(C.raf); if (C.suena) sumar((performance.now() - C.desde) / 1000);
  C.motor?.cerrar(); Object.assign(C, { motor: null, f: null, suena: false, mic: false }); Audio_.callar(); Audio_.cerrarMicro();
}
$('d-cancion').addEventListener('close', () => { cerrarCancion(); verCanciones(); });
const posEn = t => C.suena ? Math.max(0, Math.min(C.f.dur, C.pos + (t - C.en) * C.vel)) : C.pos;
const posAhora = () => C.suena ? posEn(Math.max(C.en, Audio_.ahora)) : C.pos;
function recibir(d) {
  if (!C.f || d.pos == null) return;
  C.pos = d.pos; C.en = d.t;
  for (const a of d.avisos) { if (a === 'vuelta') calificar(); if (a === 'fin') { calificar(); suena(false); } }
}
function suena(si) {
  if (!C.motor || C.suena === si) return;
  if (si) { C.desde = performance.now(); C.cuadros = []; } else { sumar((performance.now() - C.desde) / 1000); C.pos = posAhora(); }
  C.en = Audio_.ahora; C.suena = si; C.motor.orden({ suena: si });
  $('so-play').replaceChildren(icono(si ? 'pausa' : 'play')); $('so-play').setAttribute('aria-label', si ? 'Pausar' : 'Reproducir');
  cancelAnimationFrame(C.raf); if (si) cuadro(); else dibCancion();
}
function irFrase(i) {
  C.conteo = false;
  C.i = Math.max(0, Math.min(C.f.frases.length - 1, i)); C.cuadros = [];
  const f = C.f.frases[C.i]; C.pos = f[0]; C.en = Audio_.ahora;
  C.motor?.orden({ bucle: C.bucle ? f : null, ir: f[0] }); frases(); dibCancion();
}
function frases() {
  $('so-frases').replaceChildren(...C.f.frases.map((_, i) => { const b = el('button', { textContent: i + 1, ariaLabel: `Frase ${i + 1}`, onclick: () => irFrase(i) }); b.setAttribute('aria-pressed', i === C.i); return b; }));
  const b = $('so-frases').children[C.i], c = $('so-frases'); if (b) c.scrollLeft = b.offsetLeft - c.clientWidth / 2;
}
function calificar() {
  const f = C.f.frases[C.i], l = C.lin[C.linea], q = C.cuadros; C.cuadros = [];
  if (C.conteo || !C.mic || !l || !C.bucle) return;
  const r = evaluarFrase(l, C.tono, q, ...f); if (!r) return;
  const p = Math.round(r.parte * 100);
  $('so-e').textContent = `Frase ${C.i + 1}: ${p} % afinada. ` + (r.oida < 0.35 ? 'Casi no te oí; acércate al micrófono.' : p >= 80 ? 'Muy bien. Pasa a la siguiente cuando quieras.' : r.desvio < -0.2 ? 'Tiendes a quedarte bajo.' : r.desvio > 0.2 ? 'Tiendes a quedarte alto.' : 'Baja la velocidad y repítela.') + (C.libre ? ' Sin audífonos esta cifra no es confiable.' : '');
}
function cuadro() {
  if (!C.suena) return;
  C.raf = requestAnimationFrame(cuadro);
  if (C.mic) {
    const m = Audio_.leer(), t = posEn(Audio_.momento), o = C.lin[C.linea]?.[Math.round(t / SALTO)];
    // La voz se dibuja en la octava de la línea: así también sirve cantarla una octava aparte.
    let mm = m, c = null; if (m != null && o === o && o != null) { const d = mod(m - o - C.tono + 6, 12) - 6; mm = o + C.tono + d; c = Math.abs(d) < 0.5 ? BIEN : FUERA; }
    C.cuadros.push({ t, m, v: mm, c }); if (C.cuadros.length > 6000) C.cuadros.shift();
  }
  if (!C.bucle) { const i = C.f.frases.findLastIndex?.(f => f[0] <= C.pos + 0.05) ?? C.i; if (i >= 0 && i !== C.i) { C.i = i; frases(); } }
  dibCancion();
}
function dibCancion() {
  if (!C.f) return;
  const t = posAhora() - (C.suena ? Audio_.salida * C.vel : 0), otra = C.linea === 'coros' ? 'canto' : 'coros', L = k => C.lin[k], sube = l => C.tono ? l.map(v => v + C.tono) : l;
  const clave = `${C.f.id},${C.linea},${C.tono},${C.i}`;
  if (C.clave !== clave) {
    C.clave = clave; C.dib = [];
    if (L(otra)) C.dib.push({ puntos: sube(L(otra)), color: ROSA, grosor: 6 });
    if (L(C.linea)) C.dib.push({ puntos: sube(L(C.linea)), color: 'tinta', grosor: 12 });
    const [a, b] = C.f.frases[C.i].map(x => Math.round(x / SALTO)), v = C.dib.flatMap(x => [...x.puntos.subarray(a, b)]).filter(x => x === x).sort((p, q) => p - q);
    const lo = v[Math.floor(v.length * 0.02)] ?? 55, hi = v[Math.floor(v.length * 0.98)] ?? 67, mitad = (lo + hi) / 2, m = Math.max(7, (hi - lo) / 2 + 3); C.lo = mitad - m; C.hi = mitad + m;
  }
  pista($('so-cv'), { t, lineas: C.dib, lo: C.lo, hi: C.hi, marcas: C.f.frases[C.i], cuadros: C.cuadros.slice(-500).map(q => ({ t: q.t, m: q.v, c: q.c })), arriba: 18, abajo: 18 });
}
function mandos() {
  if (!C.f) return;
  ['so-play', 'so-ant', 'so-sig', 'so-bucle', 'so-mic'].forEach(i => { $(i).disabled = !C.listo; });
  $('so-play').replaceChildren(icono(C.suena ? 'pausa' : 'play'));
  $('so-bucle').setAttribute('aria-pressed', C.bucle); $('so-mic').setAttribute('aria-pressed', C.mic); $('so-mic').textContent = C.mic ? 'Micrófono encendido' : 'Ver mi afinación';
  verAlinear();
  $('so-tono').textContent = C.tono ? `${C.tono > 0 ? '+' : '−'}${Math.abs(C.tono)} semitono${Math.abs(C.tono) > 1 ? 's' : ''}` : 'Original';
  $('so-vel').replaceChildren(...[0.5, 0.65, 0.8, 0.9, 1].map(v => { const b = el('button', { textContent: `${v * 100} %`, onclick: () => { C.pos = posAhora(); C.en = Audio_.ahora; C.vel = v; C.motor?.orden({ vel: v }); mandos(); } }); b.setAttribute('aria-pressed', C.vel === v); return b; }));
  $('so-mezcla').replaceChildren(...claves().map(k => { const r = el('input', { type: 'range', min: 0, max: 100, value: C.vol[k] * 100, id: 'mz-' + k, oninput: e => { C.vol[k] = e.target.value / 100; vols(); } }), l = el('label', { textContent: PISTAS[k] }); l.htmlFor = r.id;
    return el('div', { className: 'canal' }, l, r, el('button', { textContent: 'Solo', onclick: () => { const solo = claves().every(x => x === k ? C.vol[x] > 0 : C.vol[x] === 0); claves().forEach(x => { C.vol[x] = solo || x === k ? 0.8 : 0; }); vols(); mandos(); } })); }));
  const cs = ['canto', 'coros'].filter(k => C.f.lineas[k]);
  $('so-linea').replaceChildren(...(cs.length ? cs.map(k => { const b = el('button', { textContent: PISTAS[k], onclick: () => { C.linea = k; C.cuadros = []; mandos(); dibCancion(); if (C.f.dudosa[k]) $('so-e').textContent = 'En esta pista parecen sonar varias voces a la vez, así que la línea puede salir mal en algunas partes.'; } }); b.setAttribute('aria-pressed', C.linea === k); return b; }) : [el('p', { className: 'bajada', textContent: 'Sin una pista de voz no puedo mostrar la melodía ni medir tu afinación.' })]));
}
const vols = () => C.motor?.orden({ vol: claves().map(k => C.vol[k]) });
$('so-play').onclick = async () => { if (await despierto()) suena(!C.suena); };
$('so-ant').onclick = () => irFrase(C.i - (posAhora() - C.f.frases[C.i][0] > 2 ? 0 : 1));
$('so-sig').onclick = () => irFrase(C.i + 1);
$('so-bucle').onclick = () => { C.bucle = !C.bucle; C.conteo = false; C.motor.orden({ bucle: C.bucle ? C.f.frases[C.i] : null }); mandos(); };
const tono = d => { C.tono = Math.max(-6, Math.min(6, C.tono + d)); C.cuadros = []; C.motor?.orden({ tono: C.tono }); mandos(); dibCancion(); };
$('so-tmenos').onclick = () => tono(-1); $('so-tmas').onclick = () => tono(1);
document.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => {
  const [q, d] = b.dataset.f.split(',').map(Number), f = [...C.f.frases[C.i]]; f[q] = Math.max(0, Math.min(C.f.dur, f[q] + d));
  if (f[1] - f[0] < 1) return; C.f.frases[C.i] = f; C.cuadros = []; Canciones.guardar(C.f).catch(() => {}); if (C.bucle) C.motor?.orden({ bucle: f, ...(q === 0 || posAhora() > f[1] ? { ir: f[0] } : {}) }); C.clave = null; dibCancion();
}; });
$('so-mic').onclick = async () => {
  if (C.mic) { C.mic = false; Audio_.cerrarMicro(); C.cuadros = []; mandos(); dibCancion(); return; }
  const f = C.f, di = t => { $('so-e').textContent = t; }; suena(false);
  try { await encender(); } catch (e) { return di(mensajeMicro(e)); }
  if (C.f !== f) return Audio_.cerrarMicro();
  if (oido !== 'ok') { di('Un momento de silencio: compruebo tus audífonos'); if (await probarOido(() => C.f === f) == null) return; }
  C.mic = true; C.libre = oido === 'fuga'; mandos();
  di(C.libre ? 'El micrófono está oyendo la canción. Ponte audífonos y vuelve a encenderlo; sin ellos la medida no sirve.' : 'Listo. Reproduce y canta la línea negra; vale en tu octava.');
};
$('so-borrar').onclick = () => { const f = C.f; $('so-e').replaceChildren(`¿Borrar «${f.nombre}» de este aparato? `, el('button', { textContent: 'Sí, borrar', className: 'duele', onclick: async () => { await Canciones.borrar(f.id); $('d-cancion').close(); } })); $('d-cancion').scrollTop = 0; };
