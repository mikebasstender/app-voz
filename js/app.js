// Secciones: Para ti, Ejercicios, Segundas voces, Afinador, Perfil y navegación.
const VISTAS = ['parati', 'ejercicios', 'segundas', 'canciones', 'afinador', 'perfil'];
let vista = null;
function ir() {
  let v = { hoy: 'parati', calentar: 'ejercicios', voz: 'perfil' }[location.hash.slice(1)] || location.hash.slice(1);
  if (!VISTAS.includes(v)) v = datos.perfiles.length ? 'parati' : 'perfil';
  if (vista && vista !== v) { pararAfinador(); callarFicha(); buscando = null; Audio_.cerrarMicro(); if (Audio_.ctx) Audio_.callar(); $('d-rango').close(); }
  vista = v;
  VISTAS.forEach(x => { $('v-' + x).hidden = x !== v; });
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  pintar(); scrollTo(0, 0);
}
function pintar() { ({ parati: verParaTi, ejercicios: verEjercicios, segundas: verSegundas, afinador: verAfinador, canciones: verCanciones, perfil: verVoz })[vista](); }
document.querySelectorAll('[data-cerrar]').forEach(b => { b.onclick = () => b.closest('dialog').close(); });

document.querySelectorAll('[data-calibrar]').forEach(b => { b.onclick = () => {
  pararAfinador(); buscando = null; if (C.f) suena(false); callarFicha();
  $('cl-e').textContent = ''; [...$('cl-puntos').children].forEach(p => p.classList.remove('si')); verRetraso(); $('d-calibrar').showModal();
}; });
$('cl-ir').onclick = calibrar;
document.querySelectorAll('[data-ms]').forEach(b => { b.onclick = async () => { try { await encender(); } catch (e) { $('cl-e').textContent = mensajeMicro(e); return; } if ($('d-calibrar').open) ponerRetraso(Audio_.retraso + b.dataset.ms / 1000); }; });
$('d-calibrar').addEventListener('close', () => { calibrando = null; $('cl-ir').disabled = false; Audio_.callar(); if (!C.mic) Audio_.cerrarMicro(); });

// ---------- Para ti ----------
let saltos = 0;
function seleccion() {
  const p = yo(), hechos = p?.hechos || {};
  const resto = VOCALIZOS.filter(v => !v.respira || v.id === 'siseo').sort((a, b) => (hechos[a.id] || 0) - (hechos[b.id] || 0));
  // Uno de cada tipo, los menos practicados primero.
  const uno = TIPOS_EJ.map(([c]) => resto.find(v => v.cat === c && (!conRango() || crearVocalizo(v.id, p)))).filter(Boolean).map(v => v.id);
  return [...(calentoHoy() ? [] : ['calentar']), ...uno];
}
function verParaTi() {
  const p = yo(), hoy = verPlan();
  $('pt-x').textContent = !p ? 'Crea tu perfil y los ejercicios quedan a tu medida' : hoy?.length ? `Plan de hoy de ${p.nombre}` : hoy ? 'Plan de hoy completo. Esto es extra, solo si tu voz sigue cómoda.' : `Elegidos para la voz de ${p.nombre}`;
  const ids = hoy?.length ? hoy : seleccion(), n = ids.length;
  const cola = Array.from({ length: Math.min(4, n) }, (_, i) => itemDe(ids[(saltos + i) % n]));
  $('mazo').replaceChildren(...cola.reverse().map((it, j) => {
    const i = cola.length - 1 - j, b = el(i ? 'div' : 'button', { className: 'carta', onclick: i ? null : () => abrirFicha(it.id) }, el('span', { className: 'tipo', textContent: it.tipo || 'Calentamiento' }), i ? '' : el('span', { className: 'dibujo' }, mini(formaDe(it.id), 220, 90)), i ? '' : el('b', { textContent: it.titulo }));
    b.style.setProperty('--i', i); return b;
  }));
}
$('pt-saltar').onclick = () => { saltos++; verParaTi(); };

// ---------- Ejercicios ----------
function tarjeta(id) {
  const p = yo(), act = empezoSegundas() ? pasoActual(p.pasos).id : PASOS[0].id;
   const it = itemDe(id), sup = p?.pasos?.[id]?.superado; return el('button', { className: 'tarjeta', onclick: () => abrirFicha(id) }, el('span', { className: 'dibujo' }, mini(formaDe(id))), el('b', { textContent: it.titulo }), sup || id === act ? el('small', { className: sup ? 'sup' : 'aqui', textContent: sup ? 'Superado' : 'Vas aquí' }) : '');
}
const grupo = (t, x, ids) => [el('h2', { textContent: t }), x ? el('p', { className: 'bajada', textContent: x }) : '', el('div', { className: 'rejilla' }, ...ids.map(tarjeta))];
const tarjetaLeccion = id => el('button', { className: 'tarjeta leccion', onclick: () => abrirLeccion(id) }, el('span', { className: 'dibujo', textContent: 'Aa' }), el('b', { textContent: LECCIONES[id].titulo }), el('small', { textContent: LECCIONES[id].nota }));
function verEjercicios() {
  $('catalogo').replaceChildren(...[
    grupo('Antes de cantar', '', ['calentar']),
    ...TIPOS_EJ.map(([c, t]) => {
      const g = grupo(t, { pecho: 'La de hablar: llena y cómoda, en tus graves y medios.', cabeza: 'Liviana y suave, en tus agudos.', mixta: 'Para cruzar la zona de cambio sin que se note.', oido: 'Suena un acorde y tú cantas sus notas, en tu octava.' }[c] || '', VOCALIZOS.filter(v => v.cat === c).map(v => v.id));
      g[0].id = 'g-' + c;
      const lec = { pecho: 'registros', oido: 'triadas' }[c]; if (lec) g[2].prepend(tarjetaLeccion(lec));
      return g;
    }),
  ].flat());
  $('saltos').replaceChildren(...TIPOS_EJ.map(([c, t]) => el('button', { textContent: t, onclick: () => $('g-' + c).scrollIntoView({ block: 'start' }) })));
}

// ---------- Segundas voces: recorrido aparte y opcional ----------
function verSegundas() {
  const ps = yo()?.pasos || {}, hechos = PASOS.filter(p => ps[p.id]?.superado).length, act = pasoActual(ps);
  $('sg-sigue').replaceChildren(el('span', { className: 'tipo', textContent: hechos === PASOS.length ? 'Recorrido completo' : hechos ? `${hechos} de ${PASOS.length} pasos superados` : `${PASOS.length} pasos en ${NIVELES.length} niveles` }),
    el('span', { className: 'dibujo' }, mini(formaDe(act.id), 200, 60)), el('b', { textContent: `${empezoSegundas() ? 'Seguir con' : 'Empezar por'} «${act.titulo}»` }));
  $('sg-sigue').onclick = () => abrirFicha(act.id);
  if (!$('sg-ej').firstChild) $('sg-ej').append(reproductor('intro', x => aviso('sg-aviso', x)));
  $('sg-niveles').replaceChildren(...NIVELES.flatMap((n, i) => [...(n.voces === 3 && !NIVELES[i - 1].voces ? [el('h2', { className: 'parte', textContent: 'Terceras voces' }), el('p', { className: 'bajada', textContent: 'Ahora suenan dos voces además de la tuya. Conviene llegar aquí con las terceras y sextas seguras.' })] : []), ...grupo(`Nivel ${n.n}: ${n.titulo}`, n.idea, PASOS.filter(q => q.nivel === n.n).map(q => q.id))]));
}

// ---------- Afinador ----------
const F = { raf: 0, on: false, cuadros: [], tramo: [], mudo: 0, centro: 60, ini: 0 };
// Pianito que suena al tocarlo. zona(n) da el color de cada tecla.
function piano(id, a, b, { avisa, zona, alTocar } = {}) {
  const teclas = [], negra = n => NOMBRES.c[mod(n, 12)].length > 1;
  for (let n = negra(a) ? a - 1 : a; n <= b; n++) {
    const k = el('button', { type: 'button', className: [negra(n) ? 'negra' : '', zona?.(n) || ''].join(' ').trim(), textContent: nn(n, !negra(n)), onclick: async () => {
      alTocar?.(n);
      try { await Audio_.listo(); aviso(avisa, ''); } catch (e) { aviso(avisa, mensajeMicro(e)); return; } Audio_.nuevoBus(); Audio_.separar = false; Audio_.nota(n, Audio_.ahora + 0.02, 1.4, 0.35, 'guia'); F.mudo = Audio_.ahora + 1.7;
    } });
    k.dataset.n = n; teclas.push(k);
  }
  $(id).replaceChildren(...teclas);
}
const elegirTecla = (id, n) => document.querySelectorAll(`#${id} button`).forEach(k => k.setAttribute('aria-pressed', +k.dataset.n === n));
const centrar = (id, n) => { const c = $(id), k = c.querySelector(`[data-n="${n}"]`); if (k) c.scrollLeft = k.offsetLeft - c.offsetLeft - c.clientWidth / 2 + k.offsetWidth / 2; };
function verAfinador() {
  const a = Math.min(yo()?.low ?? 48, 60);
  piano('teclado', a, Math.max(yo()?.high ?? 72, a + 12), { avisa: 'af-aviso' });
  $('af-ir').textContent = F.on ? 'Apagar micrófono' : 'Encender micrófono';
  dibAfinador(0);
}
function dibAfinador(ahora) {
  const { c, w, h, tinta, tenue } = lienzo($('af-cv')), filas = 10, alto = h / filas;
  const y = m => h / 2 - (m - F.centro) * alto, x = t => w - 18 - (ahora - t) / 8 * (w - 64);
  for (let m = Math.ceil(F.centro - filas / 2); m <= F.centro + filas / 2; m++) {
    const viva = F.nota === m;
    if (viva) { c.fillStyle = AMA; pildora(c, 6, y(m) - 13, w - 12, 26); c.fill(); } else { c.fillStyle = tenue; c.fillRect(56, y(m) - 0.5, w, 1); }
    c.fillStyle = viva ? '#17171c' : tinta; c.globalAlpha = viva ? 1 : 0.6; c.textAlign = 'left'; c.fillText(nn(m), 14, y(m)); c.globalAlpha = 1;
  }
  trazo(c, F.cuadros, x, y);
}
function pararAfinador() { if (!F.on) return; cancelAnimationFrame(F.raf); F.on = false; sumar(F.voz); F.voz = 0; F.nota = null; }
async function alternarAfinador() {
  if (F.on) { pararAfinador(); Audio_.cerrarMicro(); $('af-ir').textContent = 'Encender micrófono'; $('af-e').textContent = 'Micrófono apagado.'; $('af-a').style.opacity = 0; return; }
  if (!await encender('af-aviso') || vista !== 'afinador' || F.on) return;
  Object.assign(F, { on: true, cuadros: [], tramo: [], voz: 0, prev: null });
  $('af-ir').textContent = 'Apagar micrófono';
  let tex = '', ult = 0;
  const di = x => { if (x !== tex) { tex = x; $('af-e').textContent = x; } };
  const paso = () => {
    if (!F.on) return;
    const t = Audio_.ahora, m = t < F.mudo ? null : Audio_.leer();
    F.cuadros.push({ t, m, c: m == null ? null : Math.abs(m - Math.round(m)) < 0.2 ? BIEN : FUERA });
    while (F.cuadros[0].t < t - 9) F.cuadros.shift();
    if (m != null) {
      const cerca = F.nota != null && Math.abs(m - F.nota) < 0.65 ? F.nota : Math.round(m);
      if (cerca !== F.nota || !F.tramo.length) { F.nota = cerca; F.tramo = []; }
      F.tramo.push({ t, m }); ult = t;
      if (F.prev != null) F.voz += Math.min(0.1, t - F.prev);
      F.prev = t;
      const cs = Math.round(mediana(F.tramo.slice(-12).map(q => q.m)) * 100 - F.nota * 100);
      $('af-n').textContent = nn(F.nota);
      $('af-a').style.opacity = 1; $('af-a').style.left = 50 + Math.max(-50, Math.min(50, cs)) + '%';
      di(Math.abs(cs) <= 12 ? 'Afinado' : (Math.abs(cs) < 30 ? 'Un poco ' : 'Muy ') + (cs < 0 ? 'bajo' : 'alto'));
      const d = t - F.tramo[0].t; $('af-s').textContent = d.toFixed(1).replace('.', ',') + ' s';
      const e = d > 1 ? estabilidad(F.tramo.filter(q => q.t > F.tramo[0].t + 0.3 && q.t > t - 4)) : null;
      $('af-f').textContent = e == null ? '–' : e < 9 ? 'Muy pareja' : e < 18 ? 'Se mueve un poco' : 'Se mueve mucho';
    } else {
      F.prev = null;
      if (t - ult > 0.35) F.tramo = [];
      if (t - ult > 1.2) { F.nota = null; $('af-a').style.opacity = 0; di(t < F.mudo ? 'Escucha y luego iguálala' : Audio_.intentos > 1 ? microMudo() : 'Te escucho. Canta una nota.'); }
    }
    if (F.nota != null) F.centro += (F.nota - F.centro) * 0.08;
    document.querySelectorAll('#teclado button').forEach(k => k.classList.toggle('suena', +k.dataset.n === F.nota));
    dibAfinador(t);
    F.raf = requestAnimationFrame(paso);
  };
  paso();
}
$('af-ir').onclick = alternarAfinador;

// ---------- Mi voz ----------
let buscando = null;
function verLogros(p) {
  const cuenta = l => l.filter(x => p.pasos?.[x.id]?.superado).length;
  const filas = [...TIPOS_EJ.slice(1).map(([c, t]) => [t, VOCALIZOS.filter(v => v.cat === c && !v.libre)]), ...(empezoSegundas() ? [['Segundas voces', PASOS.filter(q => q.nivel < 5)], ['Terceras voces', PASOS.filter(q => q.nivel > 4)]] : [])];
  const tot = filas.reduce((a, [, l]) => a + cuenta(l), 0);
  $('logros').replaceChildren(el('p', {}, el('span', { textContent: 'Superados' }), el('b', { textContent: tot })), el('ul', {}, ...filas.map(([t, l]) => el('li', {}, el('span', { textContent: t }), el('b', { textContent: `${cuenta(l)} de ${l.length}` })))));
  $('meta-min').textContent = Math.floor((p.dias?.[dia()] || 0) / 60);
  const lunes = new Date(); lunes.setDate(lunes.getDate() - (lunes.getDay() + 6) % 7);
  $('semana').replaceChildren(...[...'LMXJVSD'].map((l, i) => { const d = new Date(lunes); d.setDate(lunes.getDate() + i); const s = p.dias?.[dia(d)] || 0; return el('span', { textContent: l, className: (s >= 300 ? 'lista' : s > 0 ? 'algo' : '') + (dia(d) === dia() ? ' hoy' : ''), title: `${Math.round(s / 60)} min` }); }));
}
$('duele').onclick = () => {
  yo().molestia = dia(); guardar();
  aviso('duele-aviso', 'Para por hoy. Descansa la voz, toma agua y evita gritar o susurrar. Si la ronquera dura más de dos semanas, o si el dolor es fuerte o pierdes la voz de golpe, consulta a un médico.');
};
function verVoz() {
  const p = yo();
  $('vo-t').textContent = p ? 'Perfil' : '¿Quién canta?';
  $('perfiles').replaceChildren(...datos.perfiles.map(q => { const b = el('button', { textContent: q.nombre, onclick: () => { buscando = null; Audio_.cerrarMicro(); datos.activo = q.id; guardar(); verVoz(); } }); b.setAttribute('aria-pressed', q.id === datos.activo); return b; }));
  $('vo-datos').hidden = !p;
  $('vo-notas').value = datos.notas;
  document.querySelector('label[for=vo-nombre]').textContent = p ? 'Agregar a otra persona en este aparato' : 'Nombre';
  if (!p) return;
  verLogros(p);
  for (const k of ['low', 'high']) $('vo-' + k).textContent = p[k] == null ? '–' : nn(p[k]);
  $('vo-rango').hidden = p.low == null && p.high == null; $('vo-detectar').lastChild.textContent = conRango() ? 'Detectar mi rango otra vez' : 'Detectar mi rango'; verTipos(p);
  $('vo-cambio').hidden = !conRango(); if (conRango()) { $('vo-c').textContent = nn(cambioDe(p)); $('vo-k').textContent = nn(cabezaDe(p)); } $('vo-cabeza').hidden = !conRango();
  $('vo-voz').value = p.voz || ''; $('vo-meta').value = p.objetivo || ''; verPianoVoz(p);
  document.querySelectorAll('[data-r]').forEach(b => { b.disabled = p.low == null && p.high == null; });
  $('vo-e').textContent = p.provisional ? 'Es un rango provisional, de notas medias. Mide el tuyo cuando puedas cantar.' : conRango() ? `Abarcas ${p.high - p.low} semitonos. Los ejercicios se quedan un poco adentro.` : '';
}
function ponerRango(k, v) {
  const p = yo(), n = { low: p.low, high: p.high, [k]: Math.max(36, Math.min(93, v)) };
  if (n.low != null && n.high != null && n.high - n.low < RANGO_MINIMO) { aviso('vo-aviso', 'Entre las dos notas debe haber por lo menos una quinta (7 semitonos). Prueba otra vez con calma.'); return false; }
  aviso('vo-aviso', ''); p.low = n.low; p.high = n.high; delete p.provisional; if (p.medido && p.tipo === p.medido.tipo) Object.assign(p.medido, n); recalcularTipo(p); guardar(); return true;
}
document.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { const [k, d] = b.dataset.r.split(','), p = yo(); if (p[k] == null) return; ponerRango(k, p[k] + +d); verVoz(); }; });
document.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { ponerCambio(cambioDe(yo()) + +b.dataset.c); verVoz(); }; });
document.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { yo().cabeza = Math.max(cambioDe(yo()) + 4, Math.min(88, cabezaDe(yo()) + +b.dataset.k)); guardar(); verVoz(); }; });
// ---------- Tipo de voz ----------
// Lo detectado se vuelve a calcular cada vez que cambia un dato. Si la persona eligió otro tipo, se respeta.
function recalcularTipo(p) {
  const z = p.medido; if (!z) return;
  const suyo = !p.tipo || p.tipo === z.tipo, t = tipoDe({ low: z.low, high: z.high, cambio: p.cambio, voz: p.voz });
  z.tipo = t.tipo; z.cerca = t.cerca; if (suyo) p.tipo = t.tipo;
}
function ponerCambio(n) { const p = yo(); p.cambio = Math.max(52, Math.min(74, n)); recalcularTipo(p); guardar(); }
// Las teclas de su voz: pecho, zona de cambio y cabeza.
function verPianoVoz(p) {
  $('vo-pianito').hidden = !conRango(); if (!conRango()) return;
  const c = cambioDe(p), izq = $('vo-piano').childElementCount ? $('vo-piano').scrollLeft : null;
  piano('vo-piano', Math.min(p.low, c - 5), Math.max(p.high, cabezaDe(p)), { avisa: 'vo-aviso', zona: n => Math.abs(n - c) < 2 ? 'z-cambio' : n < c ? 'z-pecho' : 'z-cabeza', alTocar: n => {
    elegirTecla('vo-piano', n); const b = $('vo-usar'); b.hidden = n < 52 || n > 74 || n === cambioDe(yo()); b.textContent = `Mi voz cambia en ${nn(n)}`; b.onclick = () => { ponerCambio(n); verVoz(); };
  } });
  $('vo-usar').hidden = true; if (izq == null) centrar('vo-piano', c); else $('vo-piano').scrollLeft = izq;
}
// Si elige otro tipo de la lista, el rango medido no se pierde: vuelve al tocar el detectado.
function verTipos(p) {
  const lista = p.voz === 'hombre' || p.voz === 'mujer' ? tiposDe(p) : TIPOS;
  const act = p.provisional || !conRango() ? null : lista.some(([n]) => n === p.tipo) ? p.tipo : tipoDe(p).tipo;
  $('vo-tipos').replaceChildren(...lista.map(([n, a, b]) => {
    const m = p.medido?.tipo === n ? p.medido : null, listo = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), l = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    listo.setAttribute('viewBox', '0 0 24 24'); l.setAttribute('d', 'M5 13l5 5 9-12'); listo.append(l);
    const x = el('button', { onclick: () => { Object.assign(p, { low: m?.low ?? a, high: m?.high ?? b, tipo: n }); delete p.provisional; guardar(); aviso('vo-aviso', ''); verVoz(); } }, el('span', { textContent: n }), ...(m ? [el('em', { textContent: 'Detectado' })] : []), el('small', { textContent: `${nn(m?.low ?? a)} a ${nn(m?.high ?? b)}` }), listo);
    x.setAttribute('aria-pressed', n === act); return x;
  }));
}

// ---------- Detectar el rango: 2 segundos en la nota más grave y 2 en la más aguda ----------
const SOSTEN = 2, PISO_BUSCA = 0.0015, ARCO = [36, 84];
const PIDE = { low: 'Canta «a» en tu nota más grave y sostenla 2 segundos', high: 'Ahora tu nota más aguda, sin forzar, 2 segundos' };
const CALMA = { low: 'Baja con calma, sin apretar.', high: 'Quédate en la última que te sale fácil. Si aprieta o raspa, para.' };
const enArco = (m, R) => { const g = ((Math.max(ARCO[0], Math.min(ARCO[1], m)) - ARCO[0]) / (ARCO[1] - ARCO[0]) * 250 - 125) * Math.PI / 180; return [160 + R * Math.sin(g), 150 - R * Math.cos(g)]; };
const trozo = (a, b) => { const [x, y] = enArco(a, 100), [u, v] = enArco(Math.max(b, a + 0.01), 100); return `M${x} ${y}A100 100 0 ${(b - a) / (ARCO[1] - ARCO[0]) * 250 > 180 ? 1 : 0} 1 ${u} ${v}`; };
function dibArco(a, b) {
  const puntas = a == null ? [] : a === b ? [a] : [a, b], letra = (m, viva) => { const [x, y] = enArco(m, 134); return `<text x="${x}" y="${y}" class="${viva ? 'viva' : ''}">${nn(m)}</text>`; };
  $('ra-arco').innerHTML = `<defs><linearGradient id="ra-color" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="260" y2="0"><stop stop-color="${ROSA}"/><stop offset="1" stop-color="${AMA}"/></linearGradient></defs><path d="${trozo(...ARCO)}"/>`
    + (a == null ? '' : `<path id="ra-tramo" d="${trozo(a, b)}"/>`)
    + [36, 48, 60, 72, 84].filter(m => puntas.every(p => Math.abs(p - m) > 4)).map(m => letra(m)).join('') + puntas.map(m => letra(m, true)).join('');
}
function detectar(low = null) {
  const k = low == null ? 'low' : 'high', q = buscando = { k, low, u: [], oyo: performance.now(), hecho: false };
  $('ra-t').textContent = PIDE[k]; $('ra-n').textContent = '–'; $('ra-otra').hidden = k === 'low'; $('ra-reloj').className = 'reloj'; $('ra-reloj').style.setProperty('--p', '0%');
  let tex = '', pintado = ''; const di = x => { if (x !== tex) { tex = x; $('ra-e').textContent = x; } }; di(CALMA[k]);
  const arco = v => { const a = low ?? v, b = v == null ? a : Math.max(a ?? v, v), c = `${a},${b}`; if (c !== pintado) { pintado = c; dibArco(a, b); } }; arco(null);
  const paso = () => {
    if (buscando !== q || q.hecho) return;
    requestAnimationFrame(paso);
    if (Audio_.ctx.state !== 'running') return;
    const ya = performance.now(), t = Audio_.ahora, m = Audio_.leer(PISO_BUSCA), db = 20 * Math.log10(Audio_.nivel + 1e-6);
    q.u.push({ t, m }); while (q.u[0].t < t - SOSTEN - 0.4) q.u.shift();
    const s = sostenida(q.u), v = s.nota == null ? null : Math.max(36, Math.min(93, s.nota)), cerca = low != null && v != null && v - low < RANGO_MINIMO, dur = cerca ? 0 : s.dur;
    $('ra-reloj').style.setProperty('--p', Math.min(100, dur / SOSTEN * 100) + '%');
    if (v != null) {
      q.oyo = ya; $('ra-n').textContent = nn(v); arco(v);
      if (dur >= SOSTEN) return fijar(q, v);
      di(cerca ? (s.dur > 0.8 ? `Esa está muy cerca de tu grave, ${nn(low)}. Sube más.` : tex) : dur > 0.4 ? 'Sostenla…' : CALMA[k]);
    } else if (ya - q.oyo > 500) {
      $('ra-n').textContent = '–'; arco(null);
      di(ya - q.oyo < 3000 ? CALMA[k] : db < -75 ? microMudo() : db < -50 ? 'Te oigo muy bajo. Acércate al micrófono o súbele la ganancia.' : 'Oigo sonido, pero no una nota clara. Canta una «a» larga, sin ruido de fondo.');
    }
  };
  requestAnimationFrame(paso);
}
function fijar(q, v) {
  q.hecho = true; $('ra-reloj').className = 'reloj listo';
  if (q.k === 'low') { $('ra-e').textContent = `Listo: ${nn(v)}. Respira.`; setTimeout(() => { if (buscando === q) detectar(v); }, 1300); return; }
  const p = yo(), enGuia = $('d-guia').open; q.listo = true; rangoHecho = true;
  Object.assign(p, { low: q.low, high: v, tipo: null, medido: { low: q.low, high: v, tipo: null } }); delete p.provisional; recalcularTipo(p); guardar(); Audio_.cerrarMicro(); aviso('vo-aviso', '');
  $('ra-otra').hidden = true; $('ra-t').textContent = `De ${nn(q.low)} a ${nn(v)}`; $('ra-e').textContent = enGuia ? 'Muy bien. Queda un paso para saber tu tipo de voz.' : `${pareces(p)}.`;
  setTimeout(() => { if (buscando === q) $('d-rango').close(); }, 2200);
}
let rangoHecho = false;
const pareces = p => `Te pareces más a: ${p.tipo}${p.medido?.cerca && p.tipo === p.medido.tipo ? `, cerca de ${p.medido.cerca}` : ''}`;
async function medirRango(avisa) {
  const lugar = () => $('d-guia').open || vista === 'perfil';
  if (buscando) return;
  if (!await encender(avisa) || !lugar() || $('d-rango').open) return;
  rangoHecho = false; detectar(); $('d-rango').showModal(); $('d-rango').scrollTop = 0;
}
$('vo-detectar').onclick = () => {
  if (buscando) return;
  if (calentoHoy()) return medirRango('vo-aviso');
  aviso('vo-aviso', 'Primero calienta: en frío tu rango sale más corto. Son tres minutos.', [['Calentar', () => { aviso('vo-aviso', ''); calentarY('Medir mi rango', () => medirRango('vo-aviso')); }], ['Ya calenté', () => { yo().calento = Date.now(); guardar(); medirRango('vo-aviso'); }]]);
};
$('vo-voz').onchange = e => { const p = yo(); p.voz = e.target.value; recalcularTipo(p); guardar(); verVoz(); };
$('vo-meta').onchange = e => { yo().objetivo = e.target.value; saltos = 0; guardar(); verVoz(); };
$('vo-guia').onclick = () => abrirGuia(true);
$('ra-otra').onclick = () => { if (buscando && !buscando.hecho) detectar(); };
$('d-rango').addEventListener('close', () => { buscando = null; Audio_.cerrarMicro(); if ($('d-guia').open) { if (rangoHecho) { rangoHecho = false; avanzarGuia(); } } else if (vista === 'perfil') verVoz(); });
$('vo-nuevo').onsubmit = e => {
  e.preventDefault();
  const nombre = $('vo-nombre').value.trim(); if (!nombre) return;
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  buscando = null; Audio_.cerrarMicro();
  datos.perfiles.push({ id, nombre, low: null, high: null, pasos: {}, dias: {} }); datos.activo = id; guardar();
  $('vo-nombre').value = ''; $('vo-nombre').blur(); verVoz(); abrirGuia();
  try { navigator.storage?.persist?.(); } catch {}
};
$('vo-notas').onchange = e => { datos.notas = e.target.value; guardar(); verVoz(); };
$('vo-copiar').onclick = async () => {
  const cod = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(yo()))));
  try { await navigator.clipboard.writeText(cod); $('vo-msg').textContent = 'Código copiado. Envíatelo y pégalo en el otro aparato.'; }
  catch { $('vo-codigo').value = cod; $('vo-codigo').select(); $('vo-msg').textContent = 'Copia el código que quedó en el cuadro.'; }
};
$('vo-pegar').onclick = () => {
  try {
    const q = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob($('vo-codigo').value.trim()), c => c.charCodeAt(0))));
    const nota = v => v === null || (Number.isInteger(v) && v >= 36 && v <= 93);
    if (typeof q.nombre !== 'string' || !q.nombre.trim() || typeof q.id !== 'string' || !nota(q.low) || !nota(q.high) || (q.low != null && q.high != null && q.high - q.low < RANGO_MINIMO)) throw 0;
    const pasos = {}, dias = {}, hechos = {};
    [...PASOS, ...VOCALIZOS].forEach(({ id }) => { if (q.hechos?.[id] > 0) hechos[id] = +q.hechos[id]; const x = q.pasos?.[id]; if (x) pasos[id] = { hist: (Array.isArray(x.hist) ? x.hist : []).slice(-5).map(v => v ? 1 : 0), superado: !!x.superado }; });
    Object.entries(q.dias || {}).forEach(([k, v]) => { if (/^\d{4}-\d\d-\d\d$/.test(k) && v >= 0) dias[k] = +v; });
    const limpio = { id: q.id, nombre: q.nombre.trim().slice(0, 24), low: q.low, high: q.high, pasos, dias, hechos, ...(Number.isInteger(q.cambio) && q.cambio >= 52 && q.cambio <= 74 ? { cambio: q.cambio } : {}), ...(Number.isInteger(q.cabeza) && q.cabeza >= 56 && q.cabeza <= 88 ? { cabeza: q.cabeza } : {}) };
    if (['mujer', 'hombre', 'aguda', 'grave'].includes(q.voz)) limpio.voz = q.voz;
    if (METAS.some(x => x.id === q.objetivo)) limpio.objetivo = q.objetivo;
    if (q.provisional === true) limpio.provisional = true;
    const esTipo = x => TIPOS.some(([n]) => n === x), z = q.medido;
    if (esTipo(q.tipo)) limpio.tipo = q.tipo;
    if (z && esTipo(z.tipo) && Number.isInteger(z.low) && Number.isInteger(z.high) && nota(z.low) && nota(z.high) && z.high - z.low >= RANGO_MINIMO) limpio.medido = { low: z.low, high: z.high, tipo: z.tipo, cerca: esTipo(z.cerca) ? z.cerca : null };
    const poner = () => { datos.perfiles = [...datos.perfiles.filter(x => x.id !== q.id), limpio]; datos.activo = q.id; guardar(); $('vo-codigo').value = ''; verVoz(); $('vo-msg').textContent = `Perfil de ${limpio.nombre} listo en este aparato.`; };
    if (datos.perfiles.some(x => x.id === q.id)) { $('vo-msg').replaceChildren(`${limpio.nombre} ya está aquí. `, el('button', { textContent: 'Reemplazar con el código', onclick: poner })); } else poner();
  } catch { $('vo-msg').textContent = 'Ese código no está completo. Cópialo otra vez entero.'; }
};
$('vo-borrar').onclick = () => {
  const p = yo();
  $('vo-msg').replaceChildren(`Se borra el progreso de ${p.nombre} en este aparato. `, el('button', { className: 'duele', textContent: 'Sí, borrar', onclick: () => {
    buscando = null; Audio_.cerrarMicro(); datos.perfiles = datos.perfiles.filter(x => x !== p); datos.activo = datos.perfiles[0]?.id || null; guardar(); $('vo-msg').textContent = ''; verVoz(); scrollTo(0, 0);
  } }));
};

// ---------- Arranque ----------
const alto = () => { pararAfinador(); callarEjemplo(); buscando = null; $('d-rango').close(); if (S.corre) { parar(); hoja('Se detuvo', 'La práctica se corta si sales de la app o se pierde el micrófono.', [['Empezar otra vez', empezar, true], ['Salir', salir]]); } if (C.f) { suena(false); C.mic = false; mandos(); } Audio_.cerrarMicro(); pintar(); };
addEventListener('micro-perdido', alto);
addEventListener('audio-trabado', () => { const e = mensajeMicro({ name: 'AudioTrabado' }); alto(); if ($('d-guia').open) return aviso('gu-aviso', e); if (vista === 'afinador') aviso('af-aviso', e); if (vista === 'perfil') aviso('vo-aviso', e); });
// Al crear el audio de nuevo, su reloj empieza en cero.
addEventListener('audio-nuevo', () => { F.cuadros = []; F.tramo = []; F.mudo = 0; if (buscando) buscando.u = []; if (C.motor) { const f = C.f; C.motor.cerrar(); C.motor = null; abrirCancion(f); } });
addEventListener('hashchange', ir);
document.addEventListener('visibilitychange', () => { if (document.hidden && (S.corre || ejSuena || F.on || buscando || (C.f && C.mic))) alto(); });
addEventListener('resize', () => { if (vista === 'afinador' && !F.on) dibAfinador(0); if (C.f && !C.suena) dibCancion(); });
const lista = d => { ir(); if (d?.nombre) $('vo-nombre').value = d.nombre; };
window.claude?.hot?.snapshot?.(() => ({ nombre: $('vo-nombre').value }));
window.claude?.hot?.ready ? window.claude.hot.ready(lista) : lista();
