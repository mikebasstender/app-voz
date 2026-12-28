// Ejemplos cantados de segundas y terceras voces: cada voz sola y al final todas juntas.
const PAUSA_EJ = 0.8, LADO = { p: -0.4, o: 0, tu: 0.4 }, TIPO_EJ = { p: 'principal', o: 'otra', tu: 'tu' };
const notasEjemplo = e => ['p', 'o', 'tu'].flatMap(k => e[k].map(n => ({ ...n, voz: k, tipo: TIPO_EJ[k] })));
async function cargarEjemplo(e) {
  await Audio_.listo();
  const l = await Promise.all(['p', 'o', 'tu'].map(k => e[k].length ? Audio_.traerFrase(`${e.id}-${k}`) : null));
  return { p: l[0], o: l[1], tu: l[2] };
}
// Programa las partes pedidas, una detrás de otra. Una voz sola empieza en su primera nota.
// Si una grabación no llegó, esa voz la toca el piano.
function sonarEjemplo(e, audios, partes, t0) {
  Audio_.nuevoBus(); Audio_.separar = true; let t = 0;
  return partes.map(q => {
    const l = q.voces.flatMap(k => e[k]), ini = Math.min(...l.map(n => n.t)), fin = Math.max(...l.map(n => n.t + n.d)), r = { ...q, a: t, ini, dur: fin - ini };
    q.voces.forEach(k => {
      const en = t0 + t + e[k][0].t - ini;
      if (audios[k]) Audio_.frase(audios[k], en, LADO[k], q.voces.length > 2 ? 0.7 : q.voces.length > 1 ? 0.8 : 0.95);
      else e[k].forEach(n => Audio_.nota(n.m, en + n.t - e[k][0].t, n.d * 0.97, 0.28, { p: 'voz', o: 'otra', tu: 'guia' }[k]));
    });
    t += r.dur + PAUSA_EJ; return r;
  });
}
let ejSuena = null;
const callarEjemplo = () => { if (ejSuena) { const f = ejSuena; ejSuena = null; Audio_.callar(); f(); } };
// El recuadro de la ficha y de la portada de segundas voces.
function reproductor(id, avisa = () => {}, alOir = () => {}) {
  const e = ejemploDe(id), dibujo = mini(notasEjemplo(e), 300, 120), que = el('p', { className: 'que', textContent: e.oye }), tx = el('span', { textContent: 'Escuchar el ejemplo' }), todo = el('button', { className: 'oir' }, icono('play'), tx);
  const raya = document.createElementNS('http://www.w3.org/2000/svg', 'line'); raya.setAttribute('class', 'raya'); raya.setAttribute('y1', 4); raya.setAttribute('y2', 116); dibujo.append(raya); que.setAttribute('aria-live', 'polite');
  const chips = e.partes.length > 1 ? e.partes.map(q => el('button', { className: 'chica', onclick: () => tocar([q]) }, ...q.voces.map(k => el('i', { className: 'v-' + k })), q.corto)) : [];
  const marcar = q => { chips.forEach((b, i) => b.setAttribute('aria-pressed', !!q && e.partes[i].corto === q.corto)); if (q) dibujo.dataset.suena = q.voces.join('-'); else delete dibujo.dataset.suena; };
  const quieto = () => { marcar(null); raya.style.opacity = 0; que.textContent = e.oye; tx.textContent = 'Escuchar el ejemplo'; todo.firstChild.firstChild.setAttribute('href', '#i-play'); };
  async function tocar(partes) {
    const era = ejSuena; callarEjemplo(); callarFicha(); if (era === quieto && partes === e.partes) return;
    ejSuena = quieto; const mia = Ej_.n = (Ej_.n || 0) + 1, sigue = () => ejSuena === quieto && Ej_.n === mia; tx.textContent = 'Cargando…';
    let audios; try { audios = await cargarEjemplo(e); } catch (x) { if (sigue()) { ejSuena = null; quieto(); avisa(mensajeMicro(x)); } return; }
    if (!sigue()) return;
    avisa(''); tx.textContent = 'Detener'; todo.firstChild.firstChild.setAttribute('href', '#i-pausa'); const t0 = Audio_.ahora + 0.4, l = sonarEjemplo(e, audios, partes, t0), fin = l[l.length - 1]; let va = null;
    const paso = () => {
      if (!sigue()) return;
      const s = Audio_.ahora - t0 - Audio_.salida, q = l.findLast?.(x => s >= x.a - 0.3) || l.filter(x => s >= x.a - 0.3).pop() || l[0];
      if (q !== va) { va = q; marcar(q); que.textContent = partes.length > 1 ? `${partes.indexOf(partes[l.indexOf(q)]) + 1} de ${partes.length}. ${q.texto}` : q.texto; }
      const x = dibujo.donde(q.ini + Math.max(0, Math.min(q.dur, s - q.a))); raya.setAttribute('x1', x); raya.setAttribute('x2', x); raya.style.opacity = 1;
      if (s > fin.a + fin.dur + 0.3) { ejSuena = null; quieto(); if (fin.voces.length === e.partes[e.partes.length - 1].voces.length) alOir(); return; }
      requestAnimationFrame(paso);
    };
    paso();
  }
  todo.onclick = () => tocar(e.partes); quieto();
  return el('div', { className: 'ejemplo' }, ...(e.nombre ? [el('b', { textContent: e.nombre })] : []), dibujo, que, todo, el('div', { className: 'partes' }, ...chips));
}
const Ej_ = {};
// Lo mismo a pantalla completa, antes de la primera vuelta. Termina solo o al tocar «Saltar».
async function demostrarEjemplo(c, sigue, id) {
  const e = ejemploDe(id), audios = await cargarEjemplo(e); if (!sigue()) return;
  const A = Audio_, t0 = A.ahora + 0.5, l = sonarEjemplo(e, audios, e.partes, t0), fin = l[l.length - 1], todas = notasEjemplo(e), ms = todas.map(n => n.m), lo = Math.min(...ms) - 5, hi = Math.max(...ms) + 5;
  $('pl-sal').hidden = false; c.ejemplo = e;
  await new Promise(listo => {
    $('pl-sal').onclick = listo;
    const paso = () => {
      if (!sigue()) return listo();
      c.raf = requestAnimationFrame(paso);
      if (A.ctx.state !== 'running') return;
      const s = A.ahora - t0 - A.salida, i = Math.max(0, l.filter(x => s >= x.a - 0.4).length - 1), q = l[i];
      $('pl-b').style.width = Math.max(0, Math.min(100, s / (fin.a + fin.dur) * 100)) + '%';
      diE(`Ejemplo${l.length > 1 ? `, ${i + 1} de ${l.length}` : ''}. ${q.texto}`);
      pista($('pl-cv'), { notas: todas.filter(n => q.voces.includes(n.voz)), lo, hi, arriba: 150, abajo: 110, t: q.ini + s - q.a });
      if (s > fin.a + fin.dur + 0.4) listo();
    };
    paso();
  });
  cancelAnimationFrame(c.raf); $('pl-sal').hidden = true; if (sigue()) { A.callar(); $('pl-b').style.width = 0; }
}
