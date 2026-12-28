// Dibujos: miniaturas de los ejercicios y la pista de notas que pasa.
const ROSA = '#ff8fab', AMA = '#ffd23f', BIEN = '#12a86b', FUERA = '#ff6a3d';
function colores(cv) { const s = getComputedStyle(cv); return { tinta: s.color, fondo: s.backgroundColor, tenue: s.borderTopColor }; }
function lienzo(cv) {
  const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  const c = cv.getContext('2d'), k = colores(cv);
  c.setTransform(r, 0, 0, r, 0, 0); c.fillStyle = k.fondo; c.fillRect(0, 0, w, h);
  c.font = '600 13px Figtree, sans-serif'; c.textBaseline = 'middle';
  return { c, w, h, ...k };
}
function pildora(c, x, y, w, h) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, Math.min(w, h) / 2) : c.rect(x, y, w, h); }

// Trazo de la voz, coloreado según si va afinada.
function trazo(c, puntos, x, y, grosor = 7) {
  c.lineWidth = grosor; c.lineJoin = c.lineCap = 'round';
  let prev = null, col = null;
  for (const p of puntos) {
    if (p.m == null || p.m !== p.m) { prev = null; continue; }
    const nuevo = p.c || '#8d8d99';
    if (!prev || Math.abs(p.m - prev.m) > 2 || p.t - prev.t > 0.2 || nuevo !== col) {
      if (col) c.stroke();
      c.beginPath(); c.strokeStyle = col = nuevo;
      if (prev && Math.abs(p.m - prev.m) <= 2 && p.t - prev.t <= 0.2) { c.moveTo(x(prev.t), y(prev.m)); c.lineTo(x(p.t), y(p.m)); }
      else { c.moveTo(x(p.t), y(p.m)); c.lineTo(x(p.t) + 0.1, y(p.m)); }
    } else c.lineTo(x(p.t), y(p.m));
    prev = p;
  }
  if (col) c.stroke();
}
// notas: { m, t, d, tipo: 'tu' | 'principal' | 'otra' | 'oye', silaba, hasta, mal }
function pista(cv, { t, notas = [], lineas = [], cuadros = [], lo, hi, marcas = [], arriba = 70, abajo = 40 }) {
  const { c, w, h, tinta, fondo, tenue } = lienzo(cv);
  const alto = (h - arriba - abajo) / (hi - lo), pps = Math.max(62, Math.min(130, w / 6)), xp = Math.max(84, w * 0.28);
  const x = s => xp + (s - t) * pps, y = m => arriba + (hi - m) * alto, g = Math.max(16, Math.min(30, alto * 1.6));
  marcas.forEach(s => { c.fillStyle = tenue; c.fillRect(x(s), 0, 1.5, h); });
  for (const { puntos, color, grosor } of lineas) {
    const a = Math.max(0, Math.floor((t - xp / pps) / SALTO)), b = Math.min(puntos.length, Math.ceil((t + (w - xp) / pps) / SALTO)), p = [];
    for (let i = a; i < b; i++) p.push({ t: i * SALTO, m: puntos[i], c: color === 'tinta' ? tinta : color });
    trazo(c, p, x, y, grosor);
  }
  for (let n of notas) {
    // Las notas por adivinar pasan abajo, sin altura, y se revelan al terminar de cantarlas.
    const tapada = n.oculta && t < n.t + n.d, fila = h - 74;
    const a = x(n.t), an = Math.max(6, n.d * pps - 3);
    if (a > w || a + an < 0) continue;
    if (n.hasta != null) { c.strokeStyle = n.tipo === 'oye' ? tenue : tinta; c.lineWidth = g; c.lineCap = 'round'; c.beginPath(); c.moveTo(a + g / 2, y(n.m)); c.lineTo(Math.max(a + g / 2, a + an - g / 2), y(n.hasta)); c.stroke(); continue; }
    const yn = tapada ? fila : y(n.m);
    if (n.oculta && !n.canta && tapada && t < n.t) continue;
    pildora(c, a, yn - g / 2, an, g);
    if (n.tipo === 'oye' || tapada) { c.fillStyle = fondo; c.fill(); c.strokeStyle = tinta; c.lineWidth = 2; c.stroke(); }
    else { c.fillStyle = n.tipo === 'principal' ? ROSA : n.tipo === 'otra' ? AMA : tinta; c.fill(); }
    const tx = n.silaba ?? nn(n.m, false);
    if (an > c.measureText(tx).width + 8) { c.textAlign = 'center'; c.fillStyle = n.tipo === 'oye' || tapada ? tinta : n.tipo === 'tu' ? fondo : '#2b0a14'; c.fillText(tx, a + an / 2, yn + 1); }
    // En notas angostas la sílaba va encima, para que siempre se lea qué cantar.
    else if (n.silaba && n.canta && !tapada && an > 17) { c.textAlign = 'center'; c.fillStyle = tinta; c.fillText(tx, a + an / 2, yn - g / 2 - 10); }
  }
  trazo(c, cuadros, x, y);
  // Columna de notas y punto de canto
  c.fillStyle = fondo; c.fillRect(0, 0, 46, h);
  c.textAlign = 'left';
  for (let m = Math.ceil(lo); m <= hi; m++) {
    if (alto < 15 && NOMBRES.c[mod(m, 12)].length > 1) continue;
    c.fillStyle = tenue; c.beginPath(); c.arc(xp, y(m), 2, 0, 7); c.fill();
    c.globalAlpha = 0.6; c.fillStyle = tinta; c.fillText(nn(m, alto > 15 || mod(m, 12) === 0), 10, y(m)); c.globalAlpha = 1;
  }
  const u = cuadros[cuadros.length - 1];
  if (u?.m != null && t - u.t < 0.4) { c.fillStyle = u.c || '#8d8d99'; c.beginPath(); c.arc(x(u.t), y(u.m), 8, 0, 7); c.fill(); }
}
function circulo(cv, ej, t) {
  const { c, w, h, tinta, tenue } = lienzo(cv), i = Math.max(0, ej.tramos.findIndex(q => t < q.t + q.d)), q = ej.tramos[i], f = Math.max(0, Math.min(1, (t - q.t) / q.d));
  const suelta = ej.tramos.filter(x => x.que === 'Suelta' || x.que === 'Ss');
  // Aire que queda en este ciclo
  let ini = i; while (ini > 0 && ej.tramos[ini].que !== 'Toma') ini--;
  let fin = ini + 1; while (fin < ej.tramos.length && ej.tramos[fin].que !== 'Toma') fin++;
  const gasta = x => x.que === 'Suelta' || x.que === 'Ss';
  const ciclo = ej.tramos.slice(ini, fin), total = ciclo.filter(gasta).reduce((a, x) => a + x.d, 0);
  const usado = ej.tramos.slice(ini, i).filter(gasta).reduce((a, x) => a + x.d, 0) + (gasta(q) ? q.d * f : 0);
  const aire = q.que === 'Toma' ? f : total ? 1 - usado / total : 0, R = Math.min(w * 0.4, h * 0.3), cy = h * 0.48;
  c.strokeStyle = tenue; c.lineWidth = 3; c.beginPath(); c.arc(w / 2, cy, R, 0, 7); c.stroke();
  c.fillStyle = q.que === 'Toma' ? ROSA : AMA; c.beginPath(); c.arc(w / 2, cy, R * (0.4 + 0.6 * aire), 0, 7); c.fill();
  c.fillStyle = '#17171c'; c.textAlign = 'center'; c.font = '700 26px Gabarito, sans-serif'; c.fillText(q.que === '·' ? '' : q.que, w / 2, cy - (q.d >= 1 ? 13 : 0));
  if (q.d >= 1) c.fillText(Math.max(1, Math.ceil(q.t + q.d - t)), w / 2, cy + 18);
  return q.que;
}
// Miniatura con la forma del ejercicio.
function mini(notas, ancho = 120, alto = 46) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', `0 0 ${ancho} ${alto}`); s.setAttribute('class', 'mini'); s.setAttribute('aria-hidden', 'true');
  if (!notas.length) return s;
  const t0 = Math.min(...notas.map(n => n.t)), t1 = Math.max(...notas.map(n => n.t + n.d)), ms = notas.flatMap(n => [n.m, n.hasta ?? n.m]), lo = Math.min(...ms), hi = Math.max(...ms);
  const uso = Math.min(ancho, Math.max(notas.length * 26, (t1 - t0) * 14)), x = t => (ancho - uso) / 2 + (t - t0) / (t1 - t0) * uso, paso = Math.min(4, (alto - 8) / Math.max(1, hi - lo)), y = m => alto / 2 + ((hi + lo) / 2 - m) * paso;
  s.donde = x;
  for (const n of notas) {
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', x(n.t) + 2); l.setAttribute('x2', Math.max(x(n.t) + 2.5, x(n.t + n.d) - 3)); l.setAttribute('y1', y(n.m)); l.setAttribute('y2', y(n.hasta ?? n.m));
    if (n.tipo === 'principal' || n.tipo === 'otra') l.setAttribute('class', n.tipo === 'otra' ? 'otra' : 'pri');
    s.append(l);
  }
  return s;
}
function miniLinea(lin) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 120 46'); s.setAttribute('class', 'mini fina'); s.setAttribute('aria-hidden', 'true');
  const a = lin ? lin.findIndex(v => v === v) : -1; if (a < 0) return s;
  const tr = lin.subarray(a, a + 480), v = [...tr].filter(x => x === x), lo = Math.min(...v), hi = Math.max(...v, lo + 6); let d = '', abierto = false;
  for (let i = 0; i < tr.length; i += 3) { if (tr[i] !== tr[i]) { abierto = false; continue; } d += `${abierto ? 'L' : 'M'}${(i / 4).toFixed(1)} ${(42 - (tr[i] - lo) / (hi - lo) * 38).toFixed(1)}`; abierto = true; }
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); s.append(p); return s;
}
