// Ficha del ejercicio y práctica a pantalla completa.
const S = { item: null, ej: null, corre: null, res: null, cuadros: [], libre: false, desde: 0, cola: [], saltarCal: false };
const RANGO_EJEMPLO = { low: 48, high: 69 };
const pasoDe = id => PASOS.find(p => p.id === id);
const CAL = { id: 'calentar', cat: 'calentar', titulo: 'Calentamiento completo', objetivo: 'Preparar la voz antes de cantar, en unos tres minutos.', texto: 'Respiración, boca cerrada, trino de labios y escala, seguidos y suaves.' };
function itemDe(id) {
  if (!id) return null;
  if (id === 'calentar') return CAL;
  const p = pasoDe(id);
  if (p) return { id, cat: 'nivel', tipo: `${p.nivel > 4 ? 'Terceras' : 'Segundas'} voces, nivel ${p.nivel}`, titulo: p.titulo, objetivo: p.teoria, texto: p.texto };
  const v = VOCALIZOS.find(x => x.id === id);
  return v && { ...v, tipo: TIPOS_EJ.find(t => t[0] === v.cat)[1] };
}
const crear = (id, rango, antes) => pasoDe(id) ? crearEjercicio(id, rango, Math.random, antes) : crearVocalizo(id, rango);
// Lo que se dibuja en la tarjeta: solo la primera vuelta.
function formaDe(id) {
  if (id === 'calentar') return [0, 1, 2, 3].map(i => ({ m: 60 + i * 2, t: i, d: 1 }));
  if (pasoDe(id)) { let s = 7; const e = crearEjercicio(id, RANGO_EJEMPLO, () => (s = s * 16807 % 2147483647) / 2147483647), corte = e.nombre.startsWith('Canon') ? e.segunda[7].t + 1 : Infinity; return [...e.principal.map(n => ({ ...n, tipo: 'principal' })), ...e.otra.map(n => ({ ...n, tipo: 'otra' })), ...e.segunda].filter(n => n.t < corte); }
  const o = VOCALIZOS.find(v => v.id === id);
  if (o.acorde) { const f = ACORDES[o.acorde[o.acorde.length > 2 ? 2 : o.acorde.length - 1]]; return [...f.map(x => ({ m: 60 + x, t: 0, d: 1.6, tipo: 'principal' })), ...o.canta.map((k, i) => ({ m: 60 + f[k], t: 2 + i, d: 1 }))]; }
  const e = crearVocalizo(id, RANGO_EJEMPLO);
  if (e.tramos) { const f = e.tramos.slice(1).findIndex(x => x.que === 'Toma') + 1; return e.tramos.slice(0, f || undefined).filter(x => /Suelta|Ss/.test(x.que)).map(x => ({ m: 60, t: x.t, d: x.d })); }
  return e.segunda.filter(n => n.t < (e.acordes[1]?.t ?? Infinity));
}

// ---------- Ficha ----------
function abrirFicha(id) {
  if (!conRango()) { location.hash = 'perfil'; return; }
  if (S.item?.id !== id) S.ej = null;
  S.item = itemDe(id); S.res = null;
  if (id !== 'calentar' && !S.ej) S.ej = crear(id, yo());
  const it = S.item, cabe = id === 'calentar' || S.ej, aire = S.ej?.tramos;
  $('fi-c').textContent = it.tipo || 'Calentamiento'; $('fi-t').textContent = it.titulo; $('fi-o').textContent = it.objetivo; $('fi-x').textContent = it.texto;
  $('fi-m').replaceChildren(mini(formaDe(id), 200, 74));
  $('fi-oir').disabled = !cabe || id === 'calentar'; $('fi-ot').textContent = 'Escuchar';
  $('fi-aud').hidden = !!aire || !!S.ej?.oido || id === 'calentar' || pasoDe(id)?.nivel === 1;
  const h = yo().pasos?.[id]?.hist || [], cuenta = id !== 'calentar' && !aire && !S.ej?.libre;
  $('fi-hist').hidden = !cuenta;
  $('fi-hist').replaceChildren(...[0, 1, 2, 3, 4].map(i => el('i', { className: h[i] ? 'si' : '' })), el('span', { textContent: yo().pasos?.[id]?.superado ? 'Superado' : 'Lo superas con 4 logros en 5 intentos' }));
  $('fi-cal').hidden = !!aire || id === 'calentar';
  $('fi-ir').disabled = !cabe;
  avisosFicha(cabe);
  if (!$('d-ficha').open) $('d-ficha').showModal();
  $('d-ficha').scrollTop = 0;
}
function avisosFicha(cabe = true) {
  const id = S.item.id, act = pasoActual(yo().pasos);
  const zo = VOCALIZOS.find(v => v.id === id)?.zona;
  if (!cabe && zo) aviso('fi-aviso', { pecho: 'Tu rango guardado deja poco espacio para la voz de pecho. Vuelve a medir tu nota más grave.', cabeza: 'Entre tu zona de cambio y tu nota aguda de cabeza hay muy poco espacio. Corrígelas en Perfil.', mixta: 'Tu rango guardado no cubre la zona de cambio. Revísala en Perfil.' }[zo], [['Ir a mi rango', () => { $('d-ficha').close(); location.hash = 'perfil'; }]]);
  else if (!cabe) aviso('fi-aviso', 'Este ejercicio pide más notas de las que cubre tu rango actual. Vuelve a medirlo cuando la voz se abra.');
  else if (yo().molestia === dia()) aviso('fi-aviso', 'Hoy marcaste dolor o ronquera. Lo mejor es descansar la voz y volver mañana.', [['Ya estoy bien', () => { yo().molestia = null; guardar(); avisosFicha(); }]]);
  else if (!calentoHoy() && !S.saltarCal && !['calentar', 'cuatro-ocho', 'siseo', 'soplos', 'pausas', 'boca', 'trino'].includes(id) && !S.ej?.oido) aviso('fi-aviso', 'Todavía no has calentado. Son tres minutos y cuida tu voz.', [['Calentar', () => { S.luego = id; abrirFicha('calentar'); }], ['Ya calenté', () => { S.saltarCal = true; avisosFicha(); }]]);
  else if (pasoDe(id) && PASOS.indexOf(pasoDe(id)) > PASOS.indexOf(act)) aviso('fi-aviso', `Este paso va más adelante. Si se complica, vuelve a «${act.titulo}».`, [['Ir a ese paso', () => abrirFicha(act.id)]]);
  else aviso('fi-aviso', '');
}
// Intención: apoya la entrada de cada vuelta y la nota más alta, y suelta el resto.
function acento(e, n) {
  const a = e.acordes?.findLast?.(x => x.t <= n.t), v = a ? e.segunda.filter(x => x.t > a.t && x.t <= a.t + (n.t - a.t)) : [];
  if (!e.acordes?.length) return 0.85;
  if (v.length === 1) return 1;
  const fin = e.acordes[e.acordes.indexOf(a) + 1]?.t ?? Infinity, alto = Math.max(...e.segunda.filter(x => x.t > a.t && x.t < fin).map(x => x.m));
  return n.m === alto ? 0.95 : 0.72;
}
// ---------- Muestra cantada ----------
// Junta las voces que hacen falta y ajusta los tiempos a la grabación elegida.
async function prepararMuestra(id, ej) {
  const d = { ...crearMuestra(id, ej, yo()) };
  if (d.tramos) return d;
  if (d.oido) {
    // Todas las notas en la misma octava.
    for (const oct of [0, 12, -12]) {
      const vs = await Promise.all(d.segunda.map(n => Audio_.traerVoz('na', n.m, [oct])));
      if (vs.every(Boolean)) { d.voces = vs; d.oct = oct; break; }
    }
    return d;
  }
  const v = d.voz = await Audio_.traerVoz(id, d.acordes[0].m), t1 = d.segunda[0].t;
  if (v) { d.oct = v.oct; d.segunda = d.segunda.map(n => ({ ...n, t: t1 + (n.t - t1) / v.ritmo, d: n.d / v.ritmo })); d.dur = t1 + (d.dur - t1) / v.ritmo; }
  return d;
}
function sonarMuestra(d, t0) {
  if (d.tramos) return d.tramos.forEach(x => { if (/Toma|Suelta|Ss/.test(x.que)) Audio_.aire(x.que, t0 + x.t, x.d); });
  if (d.oido) Audio_.acordeOido(d.acordes[0], t0); else Audio_.acorde(d.acordes[0].m, t0, 1.1, 0.14, d.acordes[0].menor);
  if (d.voz) return Audio_.cantar(d.voz, t0 + d.segunda[0].t);
  d.segunda.forEach((n, i) => d.voces ? Audio_.cantar(d.voces[i], t0 + n.t, n.d) : Audio_.nota(n.m, t0 + n.t, n.hasta != null ? n.d : n.d * 0.97, 0.32, 'guia', n.hasta, acento(d, n)));
}
const otraOctava = d => d.oct ? ` (la voz suena una octava más ${d.oct > 0 ? 'arriba' : 'abajo'})` : '';
// Tu línea en segundas y terceras voces, cantada. Solo si toda cabe en la voz grabada, a la altura
// exacta y sin notas más largas que la grabación; si no, la toca el piano.
async function vocesDe(notas) {
  if (notas.some(n => n.d > 3)) return null;
  const v = await Promise.all(notas.map(n => Audio_.traerVoz('na', n.m, [0]))); return v.every(Boolean) ? v : null;
}
// Antes de cada ejercicio: se oye y se ve una vuelta completa. Termina sola o al tocar «Saltar».
async function demostrar(c, sigue) {
  const d = await prepararMuestra(S.item.id === 'calentar' ? S.ej.id : S.item.id, S.ej); if (!sigue()) return;
  const A = Audio_; A.nuevoBus(); A.separar = false;
  const t0 = A.ahora + 0.3, notas = d.tramos ? [] : d.segunda.map(n => ({ ...n, tipo: 'tu', canta: true })), ms = notas.flatMap(n => [n.m, n.hasta ?? n.m]), lo = Math.min(...ms) - 5, hi = Math.max(...ms) + 5, linea = [];
  sonarMuestra(d, t0); $('pl-sal').hidden = false; c.muestra = d;
  await new Promise(listo => {
    $('pl-sal').onclick = listo;
    const paso = () => {
      if (!sigue()) return listo();
      c.raf = requestAnimationFrame(paso);
      if (A.ctx.state !== 'running') return;
      const s = A.ahora - t0 - A.salida; $('pl-b').style.width = Math.max(0, Math.min(100, s / d.dur * 100)) + '%';
      diE(`Así se hace${otraOctava(d)}`);
      if (d.tramos) circulo($('pl-cv'), d, Math.max(0, Math.min(d.dur - 0.01, s)));
      else {
        const n = notas.find(n => s >= n.t && s < n.t + n.d); linea.push({ t: s, m: n ? n.hasta != null ? n.m + (n.hasta - n.m) * (s - n.t) / n.d : n.m : null, c: ROSA });
        pista($('pl-cv'), { notas, lo, hi, arriba: d.oct ? 110 : 70, t: Math.max(0, s), cuadros: linea.slice(-600) });
      }
      if (s > d.dur + 0.4) listo();
    };
    paso();
  });
  cancelAnimationFrame(c.raf); $('pl-sal').hidden = true; if (sigue()) { A.callar(); $('pl-b').style.width = 0; }
}
let sonando = 0;
$('fi-oir').onclick = async () => {
  if (!sonando) try { await Audio_.listo(); } catch (e) { aviso('fi-aviso', mensajeMicro(e)); return; }
  if (!$('d-ficha').open) return;
  if (sonando) { sonando = 0; Audio_.callar(); $('fi-ot').textContent = 'Escuchar'; return; }
  const e = S.ej, mia = S.toque = (S.toque || 0) + 1; sonando = mia; $('fi-ot').textContent = 'Detener';
  const d = e.nivel ? { dur: e.dur, vs: await vocesDe(e.segunda) } : await prepararMuestra(S.item.id, e);
  if (sonando !== mia) return;
  const t0 = Audio_.ahora + 0.15;
  Audio_.nuevoBus(); Audio_.separar = e.principal.length > 0;
  if (e.nivel) {
    e.principal.forEach(n => Audio_.nota(n.m, t0 + n.t, n.d * 0.97, 0.26));
    e.otra?.forEach(n => Audio_.nota(n.m, t0 + n.t, n.d * 0.97, 0.22, 'otra'));
    e.segunda.forEach((n, i) => d.vs ? Audio_.cantar(d.vs[i], t0 + n.t, n.d * 0.97) : Audio_.nota(n.m, t0 + n.t, n.d * 0.97, 0.32, 'guia', null, acento(e, n)));
  } else sonarMuestra(d, t0);
  setTimeout(() => { if (sonando === mia) { sonando = 0; $('fi-ot').textContent = 'Escuchar'; } }, d.dur * 1000 + 400);
};
const callarFicha = () => { if (sonando) { sonando = 0; Audio_.callar(); $('fi-ot').textContent = 'Escuchar'; } };
$('d-ficha').addEventListener('close', () => { callarFicha(); S.luego = null; pintar(); });

// ---------- Práctica ----------
let pantalla = null;
$('fi-ir').onclick = () => {
  callarFicha();
  arrancar();
};
// Antes de medir el rango se calienta con notas medias.
const rangoPractica = () => conRango() ? yo() : rangoBase(yo().voz);
function arrancar() {
  S.cola = S.item.id === 'calentar' ? [...CALENTAMIENTO] : [];
  S.deCal = S.cola.length > 0; S.hechos = 0;
  if (S.deCal) S.ej = crear(S.cola.shift(), rangoPractica());
  S.visto = false; $('d-play').showModal(); hoja(); empezar();
}
// Calienta y al terminar ofrece un solo botón, que sigue con lo que la persona estaba haciendo.
function calentarY(texto, f) { S.item = CAL; S.tras = [texto, f]; arrancar(); }
function hoja(titulo, texto, botones = []) {
  const h = $('pl-hoja'); h.hidden = !titulo; h.replaceChildren();
  if (titulo) { h.append(el('h2', { textContent: titulo }), el('p', { textContent: texto || '' }), ...botones.map(([t, f, fuerte]) => el('button', { textContent: t, onclick: f, className: 'ancho' + (fuerte ? ' fuerte' : '') }))); h.querySelector('button')?.focus(); }
  $('pl-p').hidden = !!titulo;
}
const salir = () => $('d-play').close();
$('d-play').addEventListener('close', () => { S.tras = null; parar(); Audio_.cerrarMicro(); if (Audio_.ctx?.state === 'suspended') Audio_.ctx.resume(); if ($('d-ficha').open) abrirFicha(S.item.id); });
function parar() {
  if (!S.corre) return;
  cancelAnimationFrame(S.corre.raf); Audio_.callar();
  if (S.corre.ini != null) sumar(Math.max(0, Audio_.ahora - S.corre.ini));
  S.corre = null;
  try { pantalla?.release(); } catch {} pantalla = null;
}
async function pausar() {
  if (!S.corre) return;
  await Audio_.ctx.suspend();
  hoja('En pausa', '', [['Seguir', async () => { hoja(); await Audio_.ctx.resume(); }, true], ['Terminar', salir]]);
}
$('pl-p').onclick = pausar;
$('d-play').addEventListener('cancel', e => { if (S.corre && $('pl-hoja').hidden) { e.preventDefault(); pausar(); } });

const diE = x => { if ($('pl-e').textContent !== x) $('pl-e').textContent = x; };
const pideMicro = () => !S.ej.tramos && !S.deCal;
async function empezar() {
  parar(); hoja(); S.res = null; S.cuadros = []; diE('');
  if (S.ej.oido) S.ej = crear(S.item.id, yo());
  $('pl-sal').hidden = true;
  lienzo($('pl-cv')); $('pl-b').style.width = 0;
  const c = S.corre = { raf: 0, ini: null }, sigue = () => S.corre === c;
  try {
    if (pideMicro()) {
      await encender();
      if (!sigue()) { if (!$('d-play').open) Audio_.cerrarMicro(); return; }
      if (S.ej.nivel !== 1 && !S.ej.oido && oido !== 'ok' && !S.libre) {
        diE('Un momento de silencio: compruebo tus audífonos');
        const r = await probarOido(sigue);
        if (!sigue()) return;
        if (r === 'fuga') { S.corre = null; diE(''); return hoja('El micrófono está oyendo la app', 'Conecta los audífonos o baja el volumen. Si no, la app podría aprobar su propia voz y no la tuya.', [['Comprobar otra vez', empezar, true], ['Practicar sin que cuente', () => { S.libre = true; empezar(); }], ['Salir', salir]]); }
      }
    }
    diE(Audio_.teclas ? '' : 'Trayendo el piano…'); await Audio_.listo(); diE('');
    // En segundas voces la muestra ya va dentro de cada ejercicio: «Escucha tu línea».
    if (S.ej.nivel) c.vs = S.ej.sinMuestra ? null : await vocesDe(S.ej.corta ? [{ ...S.ej.segunda[0], d: 1.8 }] : S.ej.segunda);
    else if (!S.visto) { if (!sigue()) return; await demostrar(c, sigue); if (sigue()) S.visto = c.vio = true; }
  } catch (e) { if (sigue()) { S.corre = null; diE(''); hoja(e.name === 'AudioTrabado' ? 'Sin sonido' : 'Sin micrófono', mensajeMicro(e), [['Probar otra vez', empezar, true], ['Salir', salir]]); } return; }
  if (!sigue()) return;
  try { navigator.wakeLock?.request('screen').then(w => { if (sigue()) pantalla = w; else w.release(); }, () => {}); } catch {}
  c.ini = Audio_.ahora; correr(c);
}
// Arma una sola línea de tiempo: primero escuchas, después cantas.
function correr(c) {
  const e = S.ej, A = Audio_, notas = [], marcas = [];
  A.nuevoBus(); A.separar = e.principal.length > 0;
  const t0 = A.ahora + 0.3; let t = 0.6, tc, dice;
  if (e.tramos) tc = 0.6;
  else if (e.nivel) {
    // Si la persona entra tarde, la muestra arranca en su primera nota y los golpes la avisan.
    const corta = e.corta, espera = corta ? 0 : e.segunda[0].t, ultima = e.segunda[e.segunda.length - 1];
    if (e.acorde != null) { A.acorde(e.acorde, t0, 1.3, 0.14, e.menor); t = 1.7; }
    const tm = t, muestra = e.sinMuestra ? [] : corta ? [{ ...e.segunda[0], t: 0, d: 1.8 }] : e.segunda.map(n => ({ ...n, t: n.t - espera }));
    muestra.forEach((n, i) => { if (c.vs) A.cantar(c.vs[i], t0 + tm + n.t, n.d * 0.97); else A.nota(n.m, t0 + tm + n.t, n.d * 0.97, 0.3, 'guia'); notas.push({ ...n, t: tm + n.t, tipo: 'oye' }); });
    t += (e.sinMuestra ? 0 : corta ? 2 : ultima.t + ultima.d - espera) + 0.3;
    const cl = e.nivel === 1 ? 2 : 4;
    for (let i = 0; i < cl; i++) A.nota(88, t0 + t + i * 0.6, 0.05, 0.12, 'clic');
    if (!corta && !espera) A.nota(e.segunda[0].m, t0 + t, 1, 0.22, 'guia');
    marcas.push(t); tc = t + cl * 0.6;
    if (espera) for (let i = 4; i > 0; i--) A.nota(88, t0 + tc + espera - i * e.pulso, 0.05, 0.1, 'clic');
    [[e.principal, 'voz', 1], [e.otra, 'otra', 0.85]].forEach(([l, tipo, f]) => l.forEach(n => { const v = (e.volP[0] + (e.volP[1] - e.volP[0]) * n.t / e.dur) * f; A.nota(n.m, t0 + tc + n.t, n.d * 0.97, v, tipo, null, 0.6 + 0.4 * v); }));
    if (e.guia) e.segunda.forEach(n => A.nota(n.m, t0 + tc + n.t, n.d * 0.97, e.guia, 'guia'));
    dice = a => a < tm && e.acorde != null ? 'Este es el tono' : a < marcas[0] ? (e.nivel > 4 || e.nombre.includes('Canon') || PIEZAS.some(z => z.nombre === e.nombre) ? e.nombre : corta ? 'Escucha tu nota' : 'Escucha tu línea') : e.sinMuestra ? 'Escucha las dos voces' : 'Toma aire';
  } else if (e.oido) {
    tc = 0.6;
    e.acordes.forEach(a => A.acordeOido(a, t0 + tc + a.t));
    e.clics.forEach(q => A.nota(88, t0 + tc + q, 0.05, 0.12, 'clic'));
    e.respuestas.forEach(n => { A.nota(n.m, t0 + tc + n.t, n.d, 0.26, 'guia'); notas.push({ ...n, t: tc + n.t, tipo: 'oye', oculta: true }); });
    dice = () => c.vio ? 'Ahora tú' : 'Prepárate';
  } else {
    tc = 0.6;
    e.acordes.forEach(a => A.acorde(a.m, t0 + tc + a.t, 1.1, 0.14, a.menor));
    e.segunda.forEach(n => A.nota(n.m, t0 + tc + n.t, n.hasta != null ? n.d : n.d * 0.97, 0.32, 'guia', n.hasta, acento(e, n)));
    dice = () => c.vio ? 'Ahora tú' : 'Prepárate';
  }
  if (!e.tramos) {
    e.principal.forEach(n => notas.push({ ...n, t: tc + n.t, tipo: 'principal' }));
    e.otra?.forEach(n => notas.push({ ...n, t: tc + n.t, tipo: 'otra' }));
    e.segunda.forEach(n => notas.push({ ...n, t: tc + n.t, tipo: 'tu', oculta: !!e.oido, canta: true }));
  }
  const ms = notas.map(n => n.m), lo = Math.min(...ms) - 5, hi = Math.max(...ms) + 5, fin = tc + e.dur, conMicro = pideMicro();
  c.canta0 = t0 + tc;
  S.vista = { notas, marcas, lo, hi };
  const paso = () => {
    if (S.corre !== c) return;
    c.raf = requestAnimationFrame(paso);
    if (A.ctx.state !== 'running') return;
    const a = A.ahora - t0 - A.salida, s = a - tc;
    $('pl-b').style.width = Math.max(0, Math.min(100, a / fin * 100)) + '%';
    if (e.tramos) { const q = circulo($('pl-cv'), e, Math.max(0, Math.min(e.dur - 0.01, s))); diE(S.deCal ? e.titulo : ''); }
    else {
      const lec = conMicro ? A.leer() : null;
      const n = e.segunda.find(n => s >= n.t && s < n.t + n.d);
      let d = n && lec != null ? lec - (n.hasta != null ? n.m + (n.hasta - n.m) * (s - n.t) / n.d : n.m) : null;
      if (conMicro) {
        const tv = A.momento - t0 - tc, o = lec == null ? null : e.segunda.find(q => tv >= q.t && tv < q.t + q.d), crudo = o ? lec - (o.hasta != null ? o.m + (o.hasta - o.m) * (tv - o.t) / o.d : o.m) : null, dv = crudo != null && e.octava ? mod(crudo + 6, 12) - 6 : crudo;
        S.cuadros.push({ t: tv, m: lec, c: dv == null ? null : Math.abs(dv) * 100 <= e.tol ? BIEN : FUERA, v: crudo != null && e.octava ? o.m + dv : lec, fin: o ? o.t + o.d : 0 });
      }
      if (s < 0) diE(dice(a));
      else if (e.oido) {
        const ac = e.acordes.find(q => s >= q.t && s < q.t + q.d + 0.3), re = e.respuestas.find(q => s >= q.t && s < q.t + q.d + (q.fin ? 0.4 : 0));
        diE(n ? `Canta la ${NOTAS_ACORDE[n.k]}` : ac ? 'Escucha el acorde' : re ? (re.fin ? `Así era. ${re.tipo[0].toUpperCase()}${re.tipo.slice(1)}` : 'Escucha sus notas') : 'Toma aire');
      }
      else if (!conMicro) diE(n ? `${e.titulo}: ${e.texto}` : 'Toma aire');
      else diE(!n ? (s < e.segunda[0].t && e.segunda[0].t - s < 3 ? `Entras en ${Math.ceil(e.segunda[0].t - s)}` : e.sinMuestra ? 'Busca tu nota de oído' : 'Escucha y toma aire') : d == null ? 'Canta' : Math.abs(Math.abs(d) - 12) < 0.6 ? (d < 0 ? 'Estás una octava más abajo' : 'Estás una octava más arriba') : Math.abs(d) * 100 <= e.tol ? 'Ahí es' : d < 0 ? 'Un poco más arriba' : 'Un poco más abajo');
      pista($('pl-cv'), { ...S.vista, abajo: e.oido ? 125 : 40, t: Math.max(0, a), cuadros: S.cuadros.slice(-600).map(q => ({ t: q.t + tc, m: q.v, c: e.oido && s < q.fin ? null : q.c })) });
    }
    if (a > fin + (conMicro ? 0.45 : 0.2)) { cancelAnimationFrame(c.raf); parar(); terminar(); }
  };
  c.raf = requestAnimationFrame(paso);
}
function terminar() {
  const p = yo(), id = S.item.id;
  if (S.deCal) {
    if (S.cola.length) { S.ej = crear(S.cola.shift(), rangoPractica()); S.visto = false; return empezar(); }
    p.calento = Date.now(); p.molestia = null; marcar('calentar'); guardar(); diE('');
    if (S.tras) { const [tx, f] = S.tras; return hoja('Voz lista', 'Muy bien. Toma un poco de agua.', [[tx, () => { salir(); f(); }, true]]); }
    // Vuelve al ejercicio que la persona iba a hacer, si venía de uno.
    const sig = itemDe(S.luego || pendienteHoy()); S.luego = null;
    return hoja('Voz lista', 'Ya puedes practicar.', [...(sig ? [[`Seguir con «${sig.titulo}»`, () => { salir(); abrirFicha(sig.id); }, true]] : []), ['Salir', () => { salir(); $('d-ficha').close(); }]]);
  }
  const otra = ['Repetir', empezar], fuera = ['Salir', salir]; diE('');
  p.hechos = p.hechos || {}; p.hechos[id] = (p.hechos[id] || 0) + 1;
  // Si es parte del plan de hoy, ofrece el paso siguiente.
  const delPlan = marcar(id), prox = delPlan && itemDe(pendienteHoy()); guardar();
  const seguir = fuerte => prox ? [[`Seguir con «${prox.titulo}»`, () => { salir(); abrirFicha(prox.id); }, fuerte]] : [];
  const cierre = delPlan && !prox ? ' Terminaste tu plan de hoy.' : '';
  if (S.ej.tramos) return hoja('Hecho', 'Fíjate si los hombros siguen sueltos.' + cierre, [...seguir(true), otra, fuera]);
  if (S.ej.libre) return hoja('Hecho', 'Este va muy rápido o deslizado para calificar cada nota. Guíate por el trazo: que siga la forma sin escalones ni tirones.' + (S.item.revisa ? ` Yo no puedo medir el registro. Revísate: ${S.item.revisa}` : '') + cierre, [...seguir(true), otra, fuera]);
  const r = S.res = evaluar(S.ej, S.cuadros); let sube = false;
  if (!S.libre) { p.pasos = p.pasos || {}; const antes = p.pasos[id]?.superado; p.pasos[id] = registrar(p.pasos[id], r.logrado); guardar(); sube = !antes && p.pasos[id].superado; }
  const bot = [], sig = pasoDe(id) && PASOS[PASOS.indexOf(pasoDe(id)) + 1];
  if (delPlan) bot.push(...seguir(r.logrado)); else if (sube && sig) bot.push([`Seguir con «${sig.titulo}»`, () => { salir(); abrirFicha(sig.id); }, true]);
  if (pasoDe(id)) bot.push(['Siguiente ejercicio', () => { S.ej = crear(id, p, S.ej.clave); empezar(); }, r.logrado && !sube && !prox]);
  bot.push([...otra, !r.logrado], fuera);
  const rev = S.item.revisa ? ` Yo solo mido la nota, no el registro. Revísate: ${S.item.revisa}` : '';
  let tx = `${r.consejo}${rev}${S.libre ? ' Este intento no cuenta.' : ''}${cierre}`;
  if (sube) tx = `Superaste «${S.item.titulo}». ${tx}`;
  S.desde = S.desde || Date.now();
  if (Date.now() - S.desde > 15 * 60e3) { S.desde = 0; tx += ' Llevas 15 minutos cantando: descansa cinco y toma agua.'; }
  hoja(`${r.logrado ? 'Logrado' : 'Todavía no'}${r.total > 1 ? `: ${r.bien} de ${r.total} notas` : ''}`, tx, bot);
}
