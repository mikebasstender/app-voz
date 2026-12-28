// Inicio guiado, una sola cosa por pantalla, y plan de hoy según el objetivo.

// ---------- Plan de hoy ----------
// La sesión se arma una vez al día y se queda fija, para que no cambie mientras se practica.
function sesionHoy() {
  const p = yo(); if (!p?.objetivo || !conRango()) return null;
  const s = p.sesion;
  if (s?.dia === dia() && s.meta === p.objetivo && s.low === p.low && s.high === p.high && s.cambio === cambioDe(p)) return s;
  const ya = s?.dia === dia() ? s.ya : [];
  p.sesion = { dia: dia(), meta: p.objetivo, low: p.low, high: p.high, cambio: cambioDe(p), ids: sesionDe(p), ya }; guardar();
  return p.sesion;
}
const hechoHoy = (s, id) => s.ya.includes(id) || (id === 'calentar' && calentoHoy());
const faltanHoy = () => { const s = sesionHoy(); return s ? s.ids.filter(id => !hechoHoy(s, id)) : []; };
const pendienteHoy = () => faltanHoy()[0];
// Anota un ejercicio hecho. Dice si era parte del plan de hoy.
function marcar(id) {
  const s = sesionHoy(); if (!s?.ids.includes(id)) return false;
  if (!s.ya.includes(id)) s.ya.push(id);
  return true;
}
function minutos(ids) {
  const s = ids.reduce((a, id) => a + (id === 'calentar' ? CALENTAMIENTO : [id]).reduce((b, x) => { const e = crear(x, yo()); return b + (e ? e.dur * (e.nivel ? 2 : 1.2) + 8 : 0); }, 0), 0);
  return Math.max(1, Math.round(s / 60));
}
// Pinta el plan en «Para ti». Devuelve lo que falta hoy, o null si no hay plan.
function verPlan() {
  const p = yo(), s = sesionHoy(), g = $('pt-guia'), falta = p && (!p.objetivo || !p.voz || !conRango() || p.provisional);
  g.hidden = !falta; $('pt-plan').hidden = !s;
  if (falta) {
    const solo = p.objetivo && p.voz;
    g.replaceChildren(el('span', { className: 'tipo', textContent: solo ? 'Te falta un paso' : 'Un minuto' }), el('b', { textContent: solo ? 'Mide tu rango' : 'Arma tu plan' }));
    g.onclick = () => abrirGuia();
  }
  if (!s) return null;
  const pl = planDe(p), quedan = faltanHoy();
  $('pt-plan').replaceChildren(
    el('h2', { textContent: 'Plan de hoy' }), el('p', { className: 'bajada', textContent: quedan.length ? `${s.ids.length} pasos. Te faltan unos ${minutos(quedan)} minutos.` : 'Completo. Mañana hay uno nuevo.' }), listaPlan(s),
    el('h2', { textContent: pl.meta.titulo }), el('p', { className: 'bajada', textContent: pl.completo ? 'Cumpliste todas las etapas. Sigue repasando o cambia de objetivo en Perfil.' : 'Pasas de etapa cuando te quede máximo un ejercicio pendiente.' }),
    el('ol', { className: 'etapas' }, ...pl.etapas.map((e, i) => { const li = el('li', { className: e.lista ? 'lista' : i === pl.actual ? 'actual' : '' }, el('span', { textContent: `${i + 1}. ${e.titulo}` }), el('small', { textContent: `${e.hechas} de ${e.ids.length}` })); if (i === pl.actual) li.setAttribute('aria-current', 'step'); return li; })));
  return quedan;
}
function listaPlan(s, tocar = true) {
  const sig = s.ids.find(id => !hechoHoy(s, id));
  return el('ol', { className: 'plan' }, ...s.ids.map((id, i) => {
    const it = itemDe(id), ya = hechoHoy(s, id);
    return el('li', {}, el(tocar ? 'button' : 'div', { className: ya ? 'ya' : id === sig ? 'sig' : '', ...(tocar ? { onclick: () => abrirFicha(id) } : {}) }, el('i', { textContent: ya ? '✓' : i + 1 }), el('b', { textContent: it.titulo }), el('small', { textContent: ya ? 'Hecho' : it.tipo?.split(',')[0] || 'Primero' })));
  }));
}

// ---------- Inicio guiado ----------
const G = { pasos: [], i: 0 };
function abrirGuia(todo = false) {
  const p = yo(); if (!p) return;
  pararAfinador(); callarFicha();
  const medir = todo || !conRango() || p.provisional;
  G.pasos = [...(todo || !p.voz ? ['voz'] : []), ...(todo || !p.objetivo ? ['meta'] : []), ...(medir ? [...(calentoHoy() ? [] : ['calentar']), 'rango'] : []), ...(medir ? ['cambio'] : []), 'listo'];
  G.i = 0; verGuia(); if (!$('d-guia').open) $('d-guia').showModal();
}
function avanzarGuia() { G.i = Math.min(G.pasos.length - 1, G.i + 1); verGuia(); }
$('gu-atras').onclick = () => { G.i = Math.max(0, G.i - 1); verGuia(); };
$('d-guia').addEventListener('close', () => { if (Audio_.ctx) Audio_.callar(); pintar(); });
const opciones = (l, act, f) => el('div', { className: 'opciones' }, ...l.map(([v, t, x]) => { const b = el('button', { onclick: () => f(v) }, el('b', { textContent: t }), x ? el('small', { textContent: x }) : ''); b.setAttribute('aria-pressed', v === act); return b; }));
function verGuia() {
  const p = yo(), cual = G.pasos[G.i], fin = cual === 'listo';
  $('gu-atras').style.visibility = G.i ? '' : 'hidden'; $('gu-n').textContent = fin ? '' : `Paso ${G.i + 1} de ${G.pasos.length - 1}`; $('gu-b').style.width = G.i / (G.pasos.length - 1) * 100 + '%';
  aviso('gu-aviso', '');
  const pon = (t, x, cuerpo = [], pie = []) => { $('gu-t').textContent = t; $('gu-x').textContent = x; $('gu-c').replaceChildren(...cuerpo); $('gu-pie').replaceChildren(...pie); $('gu-pie').hidden = !pie.length; };
  const boton = (t, f, fuerte) => el('button', { textContent: t, onclick: f, className: 'ancho' + (fuerte ? ' fuerte' : ' plano') });
  ({
    voz() {
      const pone = v => { p.voz = v; recalcularTipo(p); guardar(); avanzarGuia(); };
      pon('¿Eres hombre o mujer?', 'Así te propongo notas y ejercicios que le quedan bien a tu voz.', [opciones([['mujer', 'Mujer'], ['hombre', 'Hombre'], ['nd', 'Prefiero no decirlo']], p.voz === 'aguda' || p.voz === 'grave' ? 'nd' : p.voz, v => {
        if (v !== 'nd') return pone(v);
        pon('Cuando hablas, ¿cómo es tu voz?', 'Elige la que más se parezca.', [opciones([['aguda', 'Más bien aguda'], ['grave', 'Más bien grave']], p.voz, pone)]);
      })]);
    },
    meta() { pon('¿Qué quieres lograr?', 'Tu plan sale de aquí. Lo puedes cambiar cuando quieras.', [opciones(METAS.map(x => [x.id, x.titulo, x.texto]), p.objetivo, v => { p.objetivo = v; saltos = 0; guardar(); avanzarGuia(); })]); },
    calentar() {
      pon('Calienta la voz', 'Son unos tres minutos, suaves. Oyes cada ejercicio y luego lo cantas tú.', [el('ol', { className: 'plan' }, ...CALENTAMIENTO.map((id, i) => el('li', {}, el('div', {}, el('i', { textContent: i + 1 }), el('b', { textContent: itemDe(id).titulo }))))), el('p', { className: 'bajada', textContent: 'Si hoy te duele o tienes ronquera, déjalo para otro día.' })],
        [boton('Empezar a calentar', () => calentarY('Seguir', avanzarGuia), true), boton('Ya calenté', () => { p.calento = Date.now(); guardar(); avanzarGuia(); })]);
    },
    rango() {
      pon('Busca tus dos notas', 'Primero la más grave y luego la más aguda que te salgan cómodas. Sostén cada una 2 segundos.', [],
        [boton('Empezar', () => medirRango('gu-aviso'), true), conRango() && !p.provisional ? boton('Dejar el que tengo', avanzarGuia) : boton('Ahora no puedo cantar', () => { const { low, high } = rangoBase(p.voz); Object.assign(p, { low, high, provisional: true }); guardar(); G.i = G.pasos.length - 1; verGuia(); })]);
    },
    cambio() {
      const c = cambioDe({ ...p, cambio: null }), ini = esAguda(p) ? 57 : 52, usar = boton('Toca una tecla', () => { ponerCambio(G.tecla); avanzarGuia(); }, true); G.tecla = null; usar.disabled = true;
      pon('¿Dónde cambia tu voz?', 'Toca una tecla y canta esa nota suave, con «a». Ve subiendo. Elige la nota donde la voz se aliviana o se quiebra.', [el('div', { id: 'gu-piano', className: 'teclado' }), el('p', { className: 'bajada', textContent: `Lo marcado en amarillo es donde suele pasar en voces como la tuya, cerca de ${nn(c)}.` })],
        [usar, boton('No la encuentro', () => { delete p.cambio; recalcularTipo(p); guardar(); avanzarGuia(); })]);
      piano('gu-piano', ini, ini + 17, { avisa: 'gu-aviso', zona: n => Math.abs(n - c) < 3 ? 'z-cambio' : '', alTocar: n => { G.tecla = n; elegirTecla('gu-piano', n); usar.disabled = false; usar.textContent = `Cambia en ${nn(n)}`; } });
      requestAnimationFrame(() => centrar('gu-piano', c));
    },
    listo() {
      const s = sesionHoy(), dl = el('dl', { className: 'ficha' }), fila = (t, x) => dl.append(el('dt', { textContent: t }), el('dd', { textContent: x }));
      fila('Tu rango', `${nn(p.low)} a ${nn(p.high)}${p.provisional ? ' (provisional: mídelo cuando puedas cantar)' : ''}`);
      if (p.medido) fila('Tu tipo de voz', `${pareces(p)}. Lo calculo con tu nota grave, tu nota aguda${p.cambio == null ? '' : ' y tu zona de cambio'}. Es una guía: el timbre también cuenta y no lo mido.`);
      pon('Tu plan está listo', `${METAS.find(x => x.id === p.objetivo).titulo}. Hoy empiezas con esto:`, [listaPlan(s, false), dl], [boton('Ver mi plan', () => { $('d-guia').close(); location.hash = 'parati'; }, true)]);
    },
  })[cual]();
  $('d-guia').scrollTop = 0; $('gu-t').focus({ preventScroll: true });
}
$('vo-meta').append(...METAS.map(x => el('option', { value: x.id, textContent: x.titulo })));
