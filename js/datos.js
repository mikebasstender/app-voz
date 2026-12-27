// Todo lo que se guarda pasa por aquí. Hoy vive en el aparato: perfiles en localStorage y
// canciones en IndexedDB. Para usar cuentas basta con cambiar este archivo.
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
const icono = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#i-' + n); s.append(u); return s; };

const CLAVE = 'segunda-voz.v1';
let datos = { perfiles: [], activo: null, notas: 'do' };
try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (Array.isArray(g?.perfiles)) datos = { ...datos, ...g }; } catch {}
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch {} };
const yo = () => datos.perfiles.find(p => p.id === datos.activo);
const conRango = () => yo()?.low != null && yo()?.high != null;
const empezoSegundas = () => PASOS.some(p => yo()?.pasos?.[p.id]);
const nn = (m, oct) => nombreNota(m, datos.notas, oct);
const dia = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
const sumar = s => { const p = yo(); if (p && s > 0) { p.dias = p.dias || {}; p.dias[dia()] = (p.dias[dia()] || 0) + s; guardar(); } };
const calentoHoy = () => Date.now() - (yo()?.calento || 0) < 3 * 3600e3;

const Canciones = {
  bd() {
    return this._bd ||= new Promise((ok, mal) => {
      const r = indexedDB.open('segunda-voz', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('fichas', { keyPath: 'id' }); r.result.createObjectStore('audios'); };
      r.onsuccess = () => ok(r.result); r.onerror = () => { this._bd = null; mal(r.error); };
    });
  },
  async hacer(modo, f) {
    const tx = (await this.bd()).transaction(['fichas', 'audios'], modo);
    return new Promise((ok, mal) => { const r = f(tx.objectStore('fichas'), tx.objectStore('audios')); tx.oncomplete = () => ok(r?.result); tx.onerror = tx.onabort = () => mal(tx.error); });
  },
  lista() { return this.hacer('readonly', f => f.getAll()); },
  audio(id, cual) { return this.hacer('readonly', (f, a) => a.get(`${id}/${cual}`)); },
  guardar(ficha, audios = {}) { return this.hacer('readwrite', (f, a) => { Object.entries(audios).forEach(([k, v]) => a.put(v, `${ficha.id}/${k}`)); return f.put(ficha); }); },
  borrar(id) { return this.hacer('readwrite', (f, a) => { ['canto', 'coros', 'inst'].forEach(k => a.delete(`${id}/${k}`)); return f.delete(id); }); },
};

// ---------- Calibrar el tiempo ----------
// Suenan ocho golpes. El micrófono los oye, o la persona da una palmada con cada uno, y se
// mide cuánto tardan en llegar por el mismo camino que usa la app para leer la voz.
let calibrando = null;
function medirRetraso(rec, sr, golpes) {
  const H = Math.round(sr * 0.002), n = Math.floor(rec.length / H), e = new Float32Array(n);
  for (let i = 0; i < n; i++) { let p = 0; for (let j = 0; j < H; j++) p = Math.max(p, Math.abs(rec[i * H + j])); e[i] = p; }
  const piso = [...e].sort((a, b) => a - b)[n >> 1], ds = [];
  for (const g of golpes) {
    const a = Math.max(0, Math.round((g - 0.12) * sr / H)), b = Math.min(n, Math.round((g + 0.55) * sr / H));
    let pico = 0; for (let i = a; i < b; i++) pico = Math.max(pico, e[i]);
    const u = Math.max(piso * 5, pico * 0.3); if (pico < 0.006 || pico < piso * 8) continue;
    let i = a; while (i < b && e[i] < u) i++;
    ds.push(i * H / sr - g);
  }
  if (ds.length < 5) return { falla: 'poco' };
  const m = mediana(ds), dispersion = mediana(ds.map(d => Math.abs(d - m)));
  return dispersion > 0.04 || m < -0.06 || m > 0.5 ? { falla: 'disparejo' } : { retraso: Math.max(0, m), dispersion };
}
async function calibrar() {
  if (calibrando) return;
  const c = calibrando = {}, di = t => { $('cl-e').textContent = t; }; $('cl-ir').disabled = true;
  try {
    await encender(); if (calibrando !== c) return;
    Audio_.nuevoBus(); const sr = Audio_.ctx.sampleRate, t0 = Audio_.ahora + 0.7, golpes = Array.from({ length: 8 }, (_, i) => 0.6 + i * 0.8), rec = new Float32Array(Math.round(sr * 7.4));
    golpes.forEach(g => Audio_.nota(93, t0 + g, 0.05, 0.6, 'clic')); di('Escuchando los golpes…');
    while (Audio_.ahora < t0 + 7.3) {
      await new Promise(r => requestAnimationFrame(r)); if (calibrando !== c) return;
      const ah = Audio_.ahora, b = Audio_.buf; Audio_.analizador.getFloatTimeDomainData(b);
      const i = Math.round((ah - t0) * sr) - b.length; for (let j = Math.max(0, -i); j < b.length && i + j < rec.length; j++) rec[i + j] = b[j];
      const k = golpes.filter(g => ah - t0 - Audio_.salida >= g).length; [...$('cl-puntos').children].forEach((p, q) => p.classList.toggle('si', q < k));
    }
    const r = medirRetraso(rec, sr, golpes);
    if (r.falla) di(r.falla === 'poco' ? 'No alcancé a oír los golpes. Sube el volumen, pega más el audífono al micrófono o da palmadas más fuertes.' : 'Los golpes llegaron muy disparejos. Repítelo en un lugar silencioso.');
    else { ponerRetraso(r.retraso); di(`Listo: el sonido tarda ${Math.round(r.retraso * 1000)} milésimas en ir y volver, y ya quedó compensado.`); }
  } catch (e) { di(mensajeMicro(e)); }
  finally { if (calibrando === c) { calibrando = null; $('cl-ir').disabled = false; Audio_.callar(); verRetraso(); } }
}
function ponerRetraso(s) { datos.retrasos = { ...datos.retrasos, [Audio_.micro]: Math.max(0, Math.min(0.6, Math.round(s * 1000) / 1000)) }; guardar(); verRetraso(); }
function verRetraso() { const hay = datos.retrasos?.[Audio_.micro] != null; $('cl-v').textContent = Audio_.stream ? `${Math.round(Audio_.retraso * 1000)} milésimas${hay ? '' : ' (aproximado)'}` : '–'; }

function aviso(id, texto, botones = []) {
  const c = $(id);
  c.hidden = !texto; c.replaceChildren();
  if (texto) c.append(el('p', { textContent: texto }), ...botones.map(([t, f]) => el('button', { textContent: t, onclick: f })));
}
const mensajeMicro = e => ({
  NotAllowedError: 'El navegador no dio permiso para usar el micrófono. Si acabas de aceptarlo, toca otra vez. Si abriste esto dentro de otra app, ábrelo en Chrome o Safari.',
  NotFoundError: 'No encontré ningún micrófono en este aparato.',
  AudioTrabado: `El aparato dejó en pausa el audio de la app. Toca otra vez. Si sigue igual, cierra la app del todo y vuelve a abrirla. (${Audio_.estado})`,
  NotReadableError: 'Otra app está usando el micrófono. Ciérrala y prueba de nuevo.',
}[e.name] || 'Este navegador no deja usar el micrófono aquí. Prueba con Chrome o Safari.');
const microMudo = () => `No llega sonido de «${Audio_.micro}». Revisa que no esté silenciado y que sea el micrófono que usas. Si sigue igual, cierra la app del todo y vuelve a abrirla. (${Audio_.estado})`;
async function encender(idAviso) {
  try { await Audio_.abrirMicro(); if (idAviso) aviso(idAviso, ''); return true; }
  catch (e) { if (idAviso) aviso(idAviso, mensajeMicro(e)); else throw e; return false; }
}
// ¿El micrófono oye la app? Suena una nota mientras la persona calla.
let oido = null;
async function probarOido(sigue) {
  Audio_.nuevoBus();
  const n = conRango() ? Math.round((yo().low + yo().high) / 2) : 60, t0 = Audio_.ahora + 0.4; let si = 0, total = 0;
  Audio_.nota(n, t0, 1.6, 0.4, 'prueba');
  while (Audio_.ahora < t0 + 1.9) {
    await new Promise(r => requestAnimationFrame(r));
    if (!sigue()) return null;
    const t = Audio_.ahora - t0;
    if (t > 0.4 && t < 1.6) { total++; const m = Audio_.leer(); if (m != null && Math.abs(m - n) < 0.6) si++; }
  }
  Audio_.callar();
  return oido = si / (total || 1) > 0.3 ? 'fuga' : 'ok';
}
