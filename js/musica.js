// Teoría y ejercicios. Funciones puras: no tocan la pantalla ni el sonido.
// Las notas son números MIDI (La4 = 69 = 440 Hz); los decimales son centésimas de semitono.
const NOMBRES = {
  do: ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'],
  c: ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
};
const mod = (a, n) => ((a % n) + n) % n;
const aHz = m => 440 * 2 ** ((m - 69) / 12);
const aMidi = hz => 69 + 12 * Math.log2(hz / 440);
const nombreNota = (m, estilo = 'do', octava = true) => {
  const r = Math.round(m);
  return NOMBRES[estilo][mod(r, 12)] + (octava ? Math.floor(r / 12) - 1 : '');
};
// Grado de la escala mayor: 0 = tónica, 2 = tercera, 7 = tónica de la octava siguiente.
const grado = d => 12 * Math.floor(d / 7) + [0, 2, 4, 5, 7, 9, 11][mod(d, 7)];

const RANGO_MINIMO = 7;
// Zona de trabajo: deja margen con los extremos, sobre todo arriba.
function zona({ low, high }) {
  const s = high - low;
  if (s >= 12) return { low: low + 2, high: high - 3 };
  if (s >= 9) return { low, high: high - 1 };
  return { low, high };
}

const NIVELES = [
  { n: 1, titulo: 'Iguala y sostén', idea: 'Escuchas una nota, se calla y la cantas tú.' },
  { n: 2, titulo: 'Tu nota contra otra', idea: 'Una nota queda sonando y tú cantas otra.' },
  { n: 3, titulo: 'Terceras y sextas', idea: 'Las dos distancias más usadas para hacer segundas.' },
  { n: 4, titulo: 'Sostén la segunda', idea: 'La voz principal suena cada vez más fuerte y tú no te mueves.' },
  { n: 5, voces: 3, titulo: 'Tu lugar en el acorde', idea: 'Suenan dos voces y tú completas el acorde.' },
  { n: 6, voces: 3, titulo: 'Tres voces a la vez', idea: 'Cantas tu línea entre la principal y otra voz.' },
];
const PASOS = [
  { id: '1.1', nivel: 1, titulo: 'Notas cortas', texto: 'Escucha la nota, respira y cántala tres segundos.', teoria: 'Escucha antes de cantar. Imagina la nota en silencio y entra justo ahí, sin subir deslizando.' },
  { id: '1.2', nivel: 1, titulo: 'Notas largas', texto: 'Igual que antes, pero sostenla seis segundos sin que baje.', teoria: 'Una nota larga suele bajar al final, cuando queda poco aire. Empieza con menos volumen y guarda aire para el cierre.' },
  { id: '1.3', nivel: 1, titulo: 'Repite la melodía', texto: 'Escucha una melodía corta y cántala igual, sin ayuda.', teoria: 'Antes de armonizar hay que poder retener una línea. Escúchala completa y cántala por dentro una vez antes de abrir la boca.' },
  { id: '2.1', nivel: 2, titulo: 'Quinta y cuarta por arriba', texto: 'Tu nota va por encima de la nota fija.', teoria: 'Una quinta son las dos primeras notas distintas de «Estrellita». Cuando está afinada, las dos voces suenan quietas, como una sola.' },
  { id: '2.2', nivel: 2, titulo: 'También por abajo', texto: 'Tu nota puede ir por encima o por debajo de la nota fija.', teoria: 'Hacer segunda no siempre es ir arriba. Por debajo cuesta más oírse, así que busca tu nota antes de entrar.' },
  { id: '2.3', nivel: 2, titulo: 'La otra voz se mueve', texto: 'Sostén una sola nota mientras la principal sube y baja.', teoria: 'El oído quiere seguir a lo que se mueve. Piensa que tu nota es el piso y que la otra voz camina encima.' },
  { id: '2.4', nivel: 2, titulo: 'Ahora te mueves tú', texto: 'La nota fija se queda quieta y tú cantas una melodía sobre ella.', teoria: 'Cada nota se siente distinta contra la fija: unas descansan y otras tiran. Aprende a reconocer esa tensión sin apurarte.' },
  { id: '3.1', nivel: 3, titulo: 'Terceras sueltas', texto: 'Tres notas lentas, siempre a una tercera de la principal.', teoria: 'La tercera da el color: la mayor suena abierta y la menor, más oscura. En una melodía se van alternando.' },
  { id: '3.2', nivel: 3, titulo: 'Terceras en melodía', texto: 'Una melodía corta. Te mueves igual que la principal, a una tercera.', teoria: 'Tu línea también es una melodía. Apréndela sola primero; si la tarareas sin la principal, después no te arrastra.' },
  { id: '3.3', nivel: 3, titulo: 'Sextas sueltas', texto: 'Una sexta es una tercera con una de las voces cambiada de octava.', teoria: 'Una sexta es una tercera con una voz cambiada de octava. Deja más espacio entre las voces y se mezcla muy bien.' },
  { id: '3.4', nivel: 3, titulo: 'Sextas en melodía', texto: 'La misma idea, ahora con melodías cortas.', teoria: 'Las sextas ayudan cuando la tercera queda muy aguda o muy grave para ti: el acorde es el mismo y cambia la altura.' },
  { id: '3.5', nivel: 3, titulo: 'De tercera a sexta', texto: 'La distancia cambia dentro de la misma melodía. A veces tú te quedas cerca y la principal se aleja.', teoria: 'Las buenas segundas no copian la forma de la principal. Cambian entre terceras y sextas para moverse poco y sonar naturales.' },
  { id: '3.6', nivel: 3, titulo: 'Terceras en tono menor', texto: 'Melodías cortas a una tercera, con color menor.', teoria: 'En tono menor cambian de lugar las terceras mayores y las menores. Oye primero el acorde y deja que ese color te guíe.' },
  { id: '3.7', nivel: 3, titulo: 'Frases largas', texto: 'Dos frases seguidas a una tercera. Respira en la nota larga del medio.', teoria: 'Planea el aire: si llegas sin aire al final de la primera frase, la segunda empieza baja.' },
  { id: '4.1', nivel: 4, titulo: 'Principal suave', texto: 'La principal suena suave y tu voz te acompaña bajita.', teoria: 'Escucha a la principal como si fuera una base, y piensa en tu línea como si fuera la melodía.' },
  { id: '4.2', nivel: 4, titulo: 'Principal al medio', texto: 'La principal sube de volumen y ya no oyes tu guía.', teoria: 'Las notas de reposo son tu ancla. Si te pierdes, espera a la siguiente nota larga y vuelve a entrar.' },
  { id: '4.3', nivel: 4, titulo: 'Principal fuerte', texto: 'La principal empieza suave y termina fuerte. Quédate en tu línea.', teoria: 'Cuando la otra voz crece, dan ganas de cantar más fuerte. Quédate en tu volumen: subirlo suele desafinar y cansa.' },
  { id: '4.4', nivel: 4, titulo: 'Entra a mitad', texto: 'La principal empieza sola y tú entras después. Los golpes te avisan.', teoria: 'Mientras esperas, canta tu primera nota por dentro. Así entras justo en ella y no buscándola.' },
  { id: '4.5', nivel: 4, titulo: 'Canon', texto: 'Cantas la misma melodía que la principal, pero empiezas más tarde.', teoria: 'En un canon cada voz es independiente. Es la mejor prueba de que sostienes tu línea y no sigues a la otra.' },
  { id: '5.1', nivel: 5, titulo: 'Completa el acorde', texto: 'Suenan dos voces y tú agregas la nota que falta. La principal va en rosa y la otra voz en amarillo.', teoria: 'Un acorde de tres voces tiene fundamental, tercera y quinta. Cuando la tuya cae en su sitio, el acorde se siente lleno y quieto.' },
  { id: '5.2', nivel: 5, titulo: 'Mayor o menor', texto: 'Igual que antes, pero el acorde puede ser mayor o menor.', teoria: 'Solo la tercera cambia entre mayor y menor. Si te toca esa nota, el color del acorde depende de ti.' },
  { id: '5.3', nivel: 5, titulo: 'Encuéntrala tú', texto: 'Suenan dos voces y tu nota no suena antes. La ves en pantalla: búscala de oído y entra.', teoria: 'Canta por dentro las dos notas que oyes y busca el hueco. En un ensayo real nadie te da tu nota.' },
  { id: '5.4', nivel: 5, titulo: 'El acorde cambia', texto: 'Cuatro o cinco acordes seguidos, lentos. Tu voz se mueve lo menos posible.', teoria: 'Al cambiar de acorde, la tercera voz busca la nota más cercana. A veces ni se mueve: quedarte en la misma nota también es cantar tu parte.' },
  { id: '6.1', nivel: 6, titulo: 'Tres voces, lento', texto: 'Tres notas lentas. Tú haces una de las dos voces que acompañan a la principal.', teoria: 'Escucha primero a la principal y luego el espacio que te deja la otra voz. Las tres deben oírse parejas.' },
  { id: '6.2', nivel: 6, titulo: 'Tres voces en melodía', texto: 'Melodías cortas a tres. Tu línea puede ser muy distinta de la principal.', teoria: 'La tercera voz suele repetir notas y dar saltos raros. Apréndela como una melodía propia, no como sombra de la principal.' },
  { id: '6.3', nivel: 6, titulo: 'Canciones a tres voces', texto: 'Canciones conocidas, con las otras voces suaves y tu guía bajita.', teoria: 'No subas el volumen para encontrarte. Si cantas suave oyes mejor las otras dos voces y afinas con ellas.' },
  { id: '6.4', nivel: 6, titulo: 'A tres y sin guía', texto: 'Las otras dos voces suenan más fuerte y ya no oyes tu guía.', teoria: 'Si te pierdes, busca la nota larga siguiente: ahí el acorde descansa y es más fácil volver a entrar.' },
  { id: '6.5', nivel: 6, titulo: 'Canon a tres', texto: 'Entras de último, cuando las otras dos voces ya van cantando.', teoria: 'Tres entradas de la misma melodía forman los acordes solas. Cuenta los golpes y no te dejes llevar por las otras.' },
];

// Melodías [grado, tiempos]. Con "bajas" la segunda va a la tercera de arriba (o su sexta
// de abajo); con "altas", a la tercera de abajo (o su sexta de arriba). Así cada pareja
// cae en acordes de tónica, subdominante o dominante, y no en terceras mecánicas.
const m = s => s.split(' ').map(x => { const [g, t] = x.split(':'); return [+g, +(t || 1)]; });
const BAJAS = ['0 1 2 1 0:2', '2 1 0 1 2:2', '0 1 2 3 2:2', '2 2 1 1 0:2', '0 0 1 1 2 1 0:2'].map(m);
const ALTAS = ['2 3 4 3 2:2', '4 3 2 3 4:2', '2 3 4 5 4:2', '4 4 3 3 2:2', '2 1 2 3 2:2'].map(m);
const SUELTAS_BAJAS = ['0 1 2', '2 1 0', '0 3 2'].map(m);
const SUELTAS_ALTAS = ['2 3 4', '4 3 2', '2 1 2'].map(m);
const LARGAS_BAJAS = ['0 1 2 3 2:2 2 1 0 1 0:2', '2 2 1 0 1:2 1 1 2 1 0:2'].map(m);
const LARGAS_ALTAS = ['4 4 3 2 3:2 3 2 3 4 2:2', '2 3 4 5 4:2 4 3 2 3 2:2'].map(m);
const voces = l => l.map(x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === 'string' && k !== 'nombre' ? m(v) : v])));
// La principal alrededor de una nota quieta (la quinta del tono) y melodías sobre una nota fija.
const SOBRE_QUIETA = ['0 1 2 1 0:2', '2 1 0 1 2:2', '0 2 1 2 0:2'].map(m);
const SOBRE_FIJA = ['0 1 2 1 0:2', '2 3 4 3 2:2', '4 3 2 1 0:2'].map(m);
// p: principal. s y t: segunda y tercera voz. Cada momento es una tercera, una sexta o un acorde completo.
const MIXTAS = voces([
  { p: '4 4 2 1 2:2', s: '2 -1 0 -1 0:2' }, { p: '2 4 5 4 2:2', s: '0 -1 0 2 0:2' },
  { p: '4 5 4 3 2:2', s: '2 0 -1 1 0:2' }, { p: '2 1 0 0 1 0:2', s: '4 3 5 2 3 2:2' },
]);
const PROGRESIONES = voces([
  { p: '4 5 4 4', s: '2 3 1 2', t: '0 0 -1 0' }, { p: '4 5 5 4 4', s: '2 2 3 1 2', t: '0 0 0 -1 0' }, { p: '4 4 5 5 4', s: '2 1 2 3 2', t: '0 -1 0 0 0' },
]);
const TRES_SUELTAS = voces([
  { p: '0 1 2', s: '-3 -1 0', t: '-5 -3 -3' }, { p: '2 1 0', s: '0 -1 -3', t: '-3 -3 -5' }, { p: '2 3 4', s: '0 1 2', t: '-3 -1 0' },
  { p: '0 3 2', s: '-3 0 0', t: '-5 -2 -3' }, { p: '2 1 2', s: '4 4 4', t: '0 -1 0' },
]);
const TRES_MELODIAS = voces([
  { p: '0 1 2 1 0:2', s: '-3 -1 0 -1 -3:2', t: '-5 -3 -3 -3 -5:2' }, { p: '2 3 4 3 2:2', s: '0 1 2 1 0:2', t: '-3 -1 0 -1 -3:2' },
  { p: '4 3 2 1 0:2', s: '2 1 0 -1 -3:2', t: '0 -1 -3 -3 -5:2' }, { p: '2 1 2 3 2:2', s: '4 4 4 5 4:2', t: '0 -1 0 0 0:2' },
]);
// Canon: la misma melodía («Martinillo»), con entradas cada ocho tiempos.
const MARTINILLO = ['0 1 2 0 0 1 2 0', '2 3 4:2 2 3 4:2', '4:.5 5:.5 4:.5 3:.5 2 0 4:.5 5:.5 4:.5 3:.5 2 0', '0 -3 0:2 0 -3 0:2'];
// Piezas de los niveles 4 y 6, escritas a mano. Las canciones son de dominio público.
// "entra": nota en la que empieza la segunda cuando la principal arranca sola.
const PIEZAS = [
  { nombre: 'Estrellita', p: '0 0 4 4 5 5 4:2 3 3 2 2 1 1 0:2', s: '0 0 2 2 3 3 2:2 1 1 0 0 -1 -1 0:2', entra: 7 },
  { nombre: 'Himno a la alegría', p: '2 2 3 4 4 3 2 1 0 0 1 2 1 0 0:2', s: '0 0 1 2 2 1 0 -1 -3 -3 -1 0 -1 -3 -3:2', t: '-3 -3 -1 0 0 -1 -3 -3 -5 -5 -3 -3 -3 -5 -5:2', entra: 4 },
  { nombre: 'Noche de paz', p: '4:1.5 5:.5 4 2:3 4:1.5 5:.5 4 2:3 8:2 8 6:3 7:2 7 4:3', s: '2:1.5 3:.5 2 0:3 2:1.5 3:.5 2 0:3 4:2 4 4:3 4:2 4 2:3', t: '0:1.5 0:.5 0 -3:3 0:1.5 0:.5 0 -3:3 -1:2 -1 1:3 2:2 2 0:3', entra: 4 },
  { nombre: 'Cuando los santos', p: '0 2 3 4:3 0 2 3 4:2 2:2 0:2 2:2 1:3', s: '-3 0 1 2:3 -3 0 1 2:2 0:2 -3:2 0:2 -1:3', t: '-5 -3 -1 0:3 -5 -3 -1 0:2 -3:2 -5:2 -3:2 -3:3', entra: 4 },
  { nombre: 'Navidad, Navidad', p: '2 2 2:2 2 2 2:2 2 4 0:1.5 1:.5 2:3', s: '0 0 0:2 0 0 0:2 0 0 -3:1.5 -1:.5 0:3', t: '-3 -3 -3:2 -3 -3 -3:2 -3 -5 -5:1.5 -3:.5 -3:3', entra: 3 },
  { nombre: 'Voz casi quieta', p: '0 1 2 3 2 1 0:2', s: '-3 -3 -3 -2 -3 -3 -3:2' },
  { nombre: 'Terceras y reposo', p: '2 3 4 3 2 1 2:2', s: '0 1 2 1 0 -1 0:2' },
  { nombre: 'Por encima', p: '0 1 2 3 2 1 0:2', s: '2 3 4 5 4 3 2:2' },
];
PIEZAS.forEach(x => { for (const k of ['p', 's', 't']) if (x[k]) x[k] = m(x[k]); });

const elegir = (a, rnd) => a[Math.floor(rnd() * a.length)];

// Tónicas en las que la voz del usuario cabe en su zona y la principal se oye bien.
function tonicas(seg, pri, rango) {
  const caben = (z, piso) => {
    const r = [];
    for (let t = 24; t < 96; t++) {
      if (seg.every(x => t + x >= z.low && t + x <= z.high) &&
          pri.every(x => t + x >= piso && t + x <= 84)) r.push(t);
    }
    return r;
  };
  for (const [z, piso] of [[zona(rango), 43], [rango, 43], [rango, 28]]) {
    const a = caben(z, piso);
    if (a.length) return a;
  }
  return [];
}

function crearEjercicio(pasoId, rango, rnd = Math.random, distintoDe = '') {
  let ultimo = null;
  for (let i = 0; i < 80; i++) {
    const e = intentar(pasoId, rango, rnd);
    if (!e) continue;
    ultimo = e;
    if (e.clave !== distintoDe) return e;
  }
  return ultimo;
}

function intentar(pasoId, rango, rnd) {
  const [nivel, sub] = pasoId.split('.').map(Number);
  const e = { paso: pasoId, nivel, tol: 35, principal: [], segunda: [], otra: [], guia: 0, volP: [0.4, 0.4], acorde: null };
  // La persona canta "tu"; "pri" y "otra" suenan. "entra" y "van" retrasan a cada voz, en tiempos.
  const armar = (tu, pri = [], otra = [], { pulso = 0.85, hueco = 0, modo = 'mayor', entra = 0, van = 0 } = {}) => {
    const alt = l => l.map(x => gradoEn(x[0], modo)), ts = tonicas(alt(tu), alt([...pri, ...otra]), rango);
    if (!ts.length) return false;
    const base = elegir(ts, rnd), linea = (l, t) => l.map(([g, d]) => { const n = { m: base + gradoEn(g, modo), t, d: d * pulso }; t += d * pulso + hueco; return n; });
    Object.assign(e, { segunda: linea(tu, entra * pulso), principal: linea(pri, 0), otra: linea(otra, van * pulso), acorde: base, menor: modo === 'menor', pulso, tol: 40 });
    return true;
  };
  const sobre = () => rnd() < 0.5;
  if (nivel === 1 && sub < 3) {
    const t = elegir(tonicas([0], [], rango), rnd);
    e.segunda = [{ m: t, t: 0, d: sub === 1 ? 3 : 6 }];
    e.corta = true; e.nombre = 'Una nota';
  } else if (nivel === 1) {
    if (!armar(elegir([...BAJAS, ...ALTAS], rnd))) return null;
    e.nombre = 'Melodía';
  } else if (nivel === 2 && sub < 3) {
    const inter = elegir(sub === 1 ? [7, 5] : [7, 5, -7, -5], rnd);
    const ts = tonicas([0], [-inter], rango);
    if (!ts.length) return null;
    const t = elegir(ts, rnd);
    e.segunda = [{ m: t, t: 1.5, d: 5 }];
    e.principal = [{ m: t - inter, t: 0, d: 6.5 }];
    e.corta = true; e.nombre = `${Math.abs(inter) === 7 ? 'Quinta' : 'Cuarta'} por ${inter > 0 ? 'arriba' : 'abajo'}`;
  } else if (nivel === 2) {
    const quieta = sub === 3, mel = elegir(quieta ? SOBRE_QUIETA : SOBRE_FIJA, rnd), fija = [[quieta ? (sobre() ? 4 : -3) : (sobre() ? 0 : -7), mel.reduce((a, x) => a + x[1], 0)]];
    if (!(quieta ? armar(fija, mel) : armar(mel, fija))) return null;
    e.nombre = quieta ? `Nota quieta por ${fija[0][0] > 0 ? 'arriba' : 'abajo'}` : 'Melodía sobre una nota fija';
  } else if (nivel === 3 && sub === 5) {
    const x = elegir(MIXTAS, rnd);
    if (!armar(x.s, x.p)) return null;
    e.nombre = 'Terceras y sextas';
  } else if (nivel === 3) {
    const sexta = sub === 3 || sub === 4, suelta = sub === 1 || sub === 3, bajas = sobre();
    const p = elegir(suelta ? (bajas ? SUELTAS_BAJAS : SUELTAS_ALTAS) : sub === 7 ? (bajas ? LARGAS_BAJAS : LARGAS_ALTAS) : (bajas ? BAJAS : ALTAS), rnd);
    const salto = sexta ? (bajas ? -5 : 5) : (bajas ? 2 : -2);
    if (!armar(p.map(([g, d]) => [g + salto, d]), p, [], { modo: sub === 6 ? 'menor' : 'mayor', ...(suelta ? { pulso: 2.4, hueco: 0.8 } : {}) })) return null;
    e.nombre = `${sexta ? 'Sexta' : 'Tercera'} por ${salto > 0 ? 'arriba' : 'abajo'}`;
  } else if ((nivel === 4 || nivel === 6) && sub === 5) {
    // El canon completo pide una sexta; si no cabe, se canta hasta la segunda frase.
    const tres = nivel === 6, frases = n => m(MARTINILLO.slice(0, n).join(' ')), op = { pulso: 0.6, entra: tres ? 16 : 8, van: 8 };
    if (!(!tres && armar(frases(3), frases(3), [], op)) && !armar(frases(2), frases(tres ? 4 : 2), tres ? frases(3) : [], op)) return null;
    e.volP = [0.3, 0.3]; e.nombre = 'Canon de Martinillo';
  } else if (nivel === 4) {
    const z = elegir(sub === 4 ? PIEZAS.filter(x => x.entra) : PIEZAS, rnd), k = sub === 4 ? z.entra : 0;
    if (!armar(z.s.slice(k), z.p, [], { pulso: 0.8, entra: z.p.slice(0, k).reduce((a, x) => a + x[1], 0) })) return null;
    e.nombre = z.nombre; e.volP = [0.3, 0.3];
    if (sub === 1) { e.volP = [0.16, 0.16]; e.guia = 0.13; }
    if (sub === 2) e.volP = [0.42, 0.42];
    if (sub === 3) e.volP = [0.2, 0.8];
  } else if (nivel === 5 && sub < 4) {
    const f = ACORDES[sub === 1 || sobre() ? 'mayor' : 'menor'], k = Math.floor(rnd() * 3), r = f.filter((_, i) => i !== k).map(x => x - f[k]);
    const ts = tonicas([0], r, rango);
    if (!ts.length) return null;
    const t = elegir(ts, rnd), ini = sub === 3 ? 3.5 : 1.5;
    e.segunda = [{ m: t, t: ini, d: 5 }];
    e.principal = [{ m: t + r[1], t: 0, d: ini + 5 }]; e.otra = [{ m: t + r[0], t: 0, d: ini + 5 }];
    e.volP = [0.3, 0.3]; e.corta = true; e.sinMuestra = sub === 3; e.nombre = `Te toca la ${NOTAS_ACORDE[k]} del acorde`;
  } else {
    const suelta = nivel === 5 || sub === 1, x = elegir(nivel === 5 ? PROGRESIONES : sub === 1 ? TRES_SUELTAS : sub === 2 ? TRES_MELODIAS : PIEZAS.filter(q => q.t), rnd);
    const soy = rnd() < 0.65 ? 't' : 's';
    if (!armar(x[soy], x.p, x[soy === 't' ? 's' : 't'], suelta ? { pulso: 2.4, hueco: 0.4 } : { pulso: 0.8 })) return null;
    e.volP = [0.3, 0.3];
    if (nivel === 6 && sub === 3) { e.volP = [0.16, 0.16]; e.guia = 0.13; }
    if (nivel === 6 && sub === 4) e.volP = [0.42, 0.42];
    e.nombre = `${x.nombre ? x.nombre + ', ' : 'Te toca la '}${soy === 't' ? 'tercera' : 'segunda'} voz`;
  }
  e.dur = Math.max(...[...e.principal, ...e.otra, ...e.segunda].map(n => n.t + n.d));
  e.clave = [e.nombre, ...e.segunda.map(n => n.m)].join();
  return e;
}

// Suaviza el vibrato: promedia unos 180 ms, sin mezclar notas distintas.
function suavizar(fr) {
  return fr.map((f, i) => {
    if (f.m == null) return f;
    let s = 0, n = 0;
    for (let j = i; j >= 0 && f.t - fr[j].t <= 0.09; j--) if (fr[j].m != null && Math.abs(fr[j].m - f.m) < 1.5) { s += fr[j].m; n++; }
    for (let j = i + 1; j < fr.length && fr[j].t - f.t <= 0.09; j++) if (fr[j].m != null && Math.abs(fr[j].m - f.m) < 1.5) { s += fr[j].m; n++; }
    return { t: f.t, m: s / n };
  });
}
const mediana = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : null; };

// Aunque el retraso del aparato ya viene compensado, nadie entra exacto: se prueban varios
// corrimientos y se usa el mejor. Por eso la app califica la afinación y no el ritmo.
function evaluar(ej, cuadros) {
  const fr = suavizar(cuadros);
  let mejor = null;
  for (const ret of [0, -0.08, 0.08, 0.16, 0.24]) {
    // En percepción vale cantar en tu octava.
    const dif = (a, b) => ej.octava ? mod(a - b + 6, 12) - 6 : a - b;
    const notas = ej.segunda.map(n => {
      const q = fr.filter(f => f.t - ret >= n.t + Math.min(0.5, n.d * 0.28) && f.t - ret <= n.t + n.d - 0.08);
      const voz = q.filter(f => f.m != null);
      const dentro = voz.filter(f => Math.abs(dif(f.m, n.m)) * 100 <= ej.tol).length;
      const med = voz.length ? n.m + mediana(voz.map(f => dif(f.m, n.m))) : null;
      const parte = q.length ? dentro / q.length : 0;
      const r = { parte, ok: parte >= 0.6, desvio: med == null ? null : Math.round((med - n.m) * 100) };
      if (!r.ok) {
        const suena = l => (l || []).find(p => p.t <= n.t + n.d / 2 && p.t + p.d > n.t + n.d / 2), pr = suena(ej.principal), ot = suena(ej.otra);
        const cerca = (a, b) => Math.abs(mod(a - b + 6, 12) - 6) < 0.6;
        if (!q.length || voz.length / q.length < 0.35) r.causa = 'silencio';
        else if (cerca(med, n.m) && Math.abs(med - n.m) > 6) r.causa = med < n.m ? 'octava-abajo' : 'octava-arriba';
        else if (pr && !cerca(pr.m, n.m) && cerca(med, pr.m)) r.causa = 'principal';
        else if (ot && !cerca(ot.m, n.m) && cerca(med, ot.m)) r.causa = 'otra';
        else if (Math.abs(r.desvio) <= ej.tol) r.causa = 'inestable';
        else r.causa = r.desvio < 0 ? 'bajo' : 'alto';
      }
      return r;
    });
    const suma = notas.reduce((a, n) => a + n.parte, 0);
    if (!mejor || suma > mejor.suma + 0.02) mejor = { suma, notas };
  }
  const bien = mejor.notas.filter(n => n.ok).length;
  return { notas: mejor.notas, bien, total: mejor.notas.length, logrado: bien / mejor.notas.length >= 0.75, consejo: ej.oido ? consejoOido(ej, mejor.notas) : consejo(mejor.notas) };
}

function consejoOido(ej, notas) {
  const mal = notas.map((r, i) => ({ r, n: ej.segunda[i] })).filter(x => !x.r.ok);
  if (!mal.length) return 'Oíste y cantaste todas las notas del acorde.';
  if (mal.filter(x => x.r.causa === 'silencio').length > notas.length / 2) return consejo(notas);
  const alReves = mal.filter(x => x.n.k === 1 && ((x.n.tipo === 'menor' && Math.abs(x.r.desvio - 100) < 45) || (x.n.tipo === 'mayor' && Math.abs(x.r.desvio + 100) < 45)));
  if (alReves.length) return alReves[0].n.tipo === 'menor' ? 'El acorde era menor y cantaste la tercera mayor. Bájala medio tono.' : 'El acorde era mayor y cantaste la tercera menor. Súbela medio tono.';
  const c = [0, 0, 0]; mal.forEach(x => c[x.n.k]++);
  const k = c.indexOf(Math.max(...c));
  return ej.canta.length > 1 ? `La ${NOTAS_ACORDE[k]} es la que más se te escapa. Tararéala en silencio antes de cantarla.` : `Te faltó la ${NOTAS_ACORDE[k]} en ${c[k] === 1 ? 'un acorde' : `${c[k]} acordes`}. Canta por dentro las tres notas y quédate con esa.`;
}
function consejo(notas) {
  const cuenta = {};
  notas.forEach(n => { if (n.causa) cuenta[n.causa] = (cuenta[n.causa] || 0) + 1; });
  const [causa, n] = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0] || [];
  const en = notas.length > 1 ? (n === 1 ? ' en una nota' : ` en ${n} notas`) : '';
  return {
    silencio: `Casi no te oí${en}. Acércate un poco al micrófono, sin cantar más fuerte.`,
    'octava-abajo': `Cantaste la nota correcta, pero una octava más grave${en}.`,
    'octava-arriba': `Cantaste la nota correcta, pero una octava más aguda${en}.`,
    principal: `Te fuiste con la voz principal${en}. Vuelve a oír solo tu línea antes de repetir.`,
    otra: `Te fuiste con la otra voz que acompaña${en}. Vuelve a oír solo tu línea antes de repetir.`,
    inestable: `Llegas a la nota, pero se te mueve${en}. Canta más suave y con aire parejo.`,
    bajo: `Sonaste un poco bajo${en}. Piensa la nota antes de cantarla, sin empujar.`,
    alto: `Sonaste un poco alto${en}. Afloja el volumen y escucha antes de entrar.`,
  }[causa] || 'Afinado de principio a fin.';
}

// Un paso se supera con 4 logros en los últimos 5 intentos.
function registrar(prog = {}, ok) {
  const hist = [...(prog.hist || []), ok ? 1 : 0].slice(-5);
  return { hist, superado: prog.superado || hist.reduce((a, b) => a + b, 0) >= 4 };
}
const pasoActual = (pasos = {}) => PASOS.find(p => !pasos[p.id]?.superado) || PASOS[PASOS.length - 1];

// ---------- Vocalizaciones por tipo ----------
const TIPOS_EJ = [['respiracion', 'Respiración'], ['tono', 'Tono'], ['articulacion', 'Articulación'], ['pecho', 'Voz de pecho'], ['cabeza', 'Voz de cabeza'], ['mixta', 'Voz mixta'], ['rango', 'Rango'], ['agilidad', 'Agilidad'], ['escalas', 'Escalas'], ['oido', 'Percepción auditiva']];
const MODOS = { mayor: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], pmayor: [0, 2, 4, 7, 9], pmenor: [0, 3, 5, 7, 10] };
const gradoEn = (g, modo) => { const e = MODOS[modo]; return 12 * Math.floor(g / e.length) + e[mod(g, e.length)]; };
// respira: [qué, segundos]. patron: [grado, tiempos]; «_» es silencio. liso: se desliza entre notas.
// libre: muy rápido o deslizado para calificar nota por nota; se muestra el trazo y ya.
const VOCALIZOS = [
  { id: 'cuatro-ocho', cat: 'respiracion', titulo: 'Cuatro y ocho', objetivo: 'Hombros sueltos y una salida de aire pareja.', texto: 'Toma aire en 4 tiempos y suéltalo en 8 con una «s» pareja.', respira: [['Toma', 4], ['Suelta', 8]], veces: 3 },
  { id: 'siseo', cat: 'respiracion', titulo: 'Siseo largo', objetivo: 'Repartir el aire para que alcance hasta el final.', texto: 'La «s» debe sonar igual de fuerte al principio y al final. Si te mareas, para y respira normal.', respira: [['Toma', 4], ['Suelta', 14], ['Descansa', 4]], veces: 3 },
  { id: 'soplos', cat: 'respiracion', titulo: 'Soplos cortos', objetivo: 'Sentir cómo trabaja el abdomen.', texto: 'Seis «s» cortas y separadas. El abdomen rebota y el pecho queda quieto.', respira: [['Toma', 3], ...Array.from({ length: 6 }, () => [['Ss', 0.45], ['·', 0.45]]).flat(), ['Descansa', 2]], veces: 4 },
  { id: 'pausas', cat: 'respiracion', titulo: 'Suelta y espera', objetivo: 'Controlar el aire sin apretar la garganta.', texto: 'En la espera deja la garganta abierta, como en un suspiro detenido.', respira: [['Toma', 4], ['Suelta', 3], ['Espera', 2], ['Suelta', 3], ['Espera', 2], ['Suelta', 3], ['Descansa', 3]], veces: 2 },
  { id: 'boca', cat: 'tono', titulo: 'Boca cerrada', objetivo: 'Despertar la voz sin esfuerzo.', texto: 'Con «mm», suave. Busca un cosquilleo en labios y nariz.', silabas: 'mm', patron: '4 3 2 1 0:2', pulso: 0.55, veces: 6 },
  { id: 'trino', cat: 'tono', titulo: 'Trino de labios', objetivo: 'Unir graves y agudos sin apretar.', texto: 'Con «brr», deslizando sin cortes. Si el trino se para, afloja los labios.', silabas: 'brr', patron: '0:2 4:2 0', pulso: 0.7, veces: 6, liso: true, libre: true },
  { id: 'nam', cat: 'tono', titulo: 'Ñam que baja', objetivo: 'Un sonido claro y adelante.', texto: 'Exagera un poco la «ñ», como saboreando algo, y conserva ese brillo en la «a».', silabas: 'ñam', patron: '4 3 2 1 0:2', pulso: 0.6, veces: 5 },
  { id: 'mua', cat: 'tono', titulo: 'Mua en arco', objetivo: 'Pasar de la «m» a la vocal sin perder vibración.', texto: 'Abre la boca hacia abajo y deja la lengua quieta.', silabas: 'mua', patron: '0 2 4 2 0:2', pulso: 0.6, veces: 5 },
  { id: 'nota-larga', cat: 'tono', titulo: 'Nota larga', objetivo: 'Mantener el mismo color de principio a fin.', texto: 'Una sola «o» por nota. Empieza suave y no la empujes al final.', silabas: 'o', patron: '0:4', pulso: 1, veces: 5 },
  { id: 'mom', cat: 'tono', titulo: 'Mom que ondula', objetivo: 'Labios y vocal con la misma vibración.', texto: 'Cierra en cada «m» sin apretar los labios y abre redondo en la «o».', silabas: 'mom mo', patron: '0 1 2 1 0 1 2 1 0', pulso: 0.45, veces: 5 },
  { id: 'num', cat: 'tono', titulo: 'Ñum en escala', objetivo: 'Llevar el brillo de la «ñ» a la «u».', texto: 'La boca se mueve poco. Busca el cosquilleo cerca de la nariz.', silabas: 'ñum', patron: '0 1 2 3 4 3 2 1 0', pulso: 0.45, veces: 5 },
  { id: 'mum', cat: 'tono', titulo: 'Mum con salto', objetivo: 'Saltar a la quinta sin cambiar de color.', texto: 'La nota del salto va igual de suave que las otras.', silabas: 'mum', patron: '0 1 2 1 0 4 2 1 0', pulso: 0.45, veces: 5 },
  { id: 'mei', cat: 'tono', titulo: 'Mei en zigzag', objetivo: 'Afinar cuando la melodía cambia de dirección.', texto: 'Piensa cada nota antes de cantarla y conserva la sonrisa de la «ei».', silabas: 'mei', patron: '0 2 1 3 2 4 3 1 0', pulso: 0.45, veces: 5 },
  { id: 'yam', cat: 'tono', titulo: 'Yam ya', objetivo: 'Abrir la vocal sin perder el sonido adelante.', texto: 'Alterna «yam» y «ya». La mandíbula cae suelta, sin empujar.', silabas: 'yam ya', patron: '0 1 2 1 0 2 4 2 0', pulso: 0.45, veces: 5 },
  { id: 'nam-nom', cat: 'tono', titulo: 'Ñam ñom', objetivo: 'Emparejar una vocal clara y una redonda.', texto: 'Que la «a» y la «o» suenen como la misma voz.', silabas: 'ñam ñom', patron: '0 1 2 1 0 1 2 3 4 3 2 1 0', pulso: 0.42, veces: 5 },
  { id: 'mim', cat: 'tono', titulo: 'Mim mi', objetivo: 'Un sonido enfocado al bajar y al saltar.', texto: 'La «i» va estrecha, con los dientes separados. Las últimas cinco notas son más largas.', silabas: 'mim mi', patron: '4 3 2 1 0:2 2:2 4:2 2:2 0:2', pulso: 0.4, veces: 5 },
  { id: 'gli', cat: 'tono', titulo: 'Gli en escala', objetivo: 'Una «i» liviana y con brillo.', texto: 'La «gl» arranca clara y la lengua vuelve rápido a su lugar.', silabas: 'gli', patron: '0 1 2 3 4 3 2 1 0', pulso: 0.45, veces: 5 },
  { id: 'cachetes', cat: 'tono', titulo: 'Cachetes inflados', objetivo: 'Quitar presión de la garganta.', texto: 'Con «bu», labios casi cerrados y cachetes llenos de aire. Sale poco sonido, y está bien.', silabas: 'bu', patron: '0 1 2 3 4 3 2 1 0', pulso: 0.45, veces: 5 },
  { id: 'hu-du', cat: 'tono', titulo: 'Hu y du', objetivo: 'Entrar con aire y luego conectar.', texto: 'Un «hu» corto y después grupos de tres con «du». Respira solo si lo necesitas.', silabas: 'hu du du du du du du du du du du du du', patron: '0:0.5 _:1.5 0 1 2 _ 2 3 4 _ 4 3 2 _ 2 1 0', pulso: 0.32, veces: 5 },
  { id: 'mm-ma', cat: 'tono', titulo: 'De mm a ma', objetivo: 'Conservar la vibración al abrir la boca.', texto: 'Primera subida con la boca cerrada. En la segunda abre a «ma», sin subir el volumen.', silabas: 'mm mm mm mm mm mm ma ma ma ma ma ma ma', patron: '0 2 4 7 4 2 0 2 4 7 4 2 0', pulso: 0.42, veces: 4 },
  { id: 'vocales', cat: 'articulacion', titulo: 'Cinco vocales', objetivo: 'Cambiar de vocal sin que se mueva la nota.', texto: 'Mueve los labios y deja quieta la mandíbula.', silabas: 'ma me mi mo mu', patron: '0 0 0 0 0:2', pulso: 0.6, veces: 5 },
  { id: 'consonantes', cat: 'articulacion', titulo: 'Ta que ti', objetivo: 'Consonantes rápidas y claras, sin golpear la garganta.', texto: 'La punta de la lengua hace el trabajo. El aire no se corta.', silabas: 'ta que ti co tu', patron: '0 1 2 1 0:2', pulso: 0.5, veces: 5 },
  { id: 'bla', cat: 'articulacion', titulo: 'Bla ble bli', objetivo: 'Soltar labios y lengua.', texto: 'Dilo primero hablado. Luego cántalo con la misma claridad.', silabas: 'bla ble bli blo blu blo bla', patron: '0 1 2 3 2 1 0:2', pulso: 0.45, veces: 5 },
  { id: 'mima', cat: 'articulacion', titulo: 'Mi mamá me mima', objetivo: 'Labios ágiles en una frase completa.', texto: 'Canta «mi mamá me mima mucho más» con cada «m» bien cerrada.', silabas: 'mi ma má me mi ma mu cho más', patron: '0 1 2 3 4 3 2 1 0', pulso: 0.45, veces: 5 },
  { id: 'muchacho', cat: 'articulacion', titulo: 'Che, muchacho', objetivo: 'Una «ch» precisa que no corte el aire.', texto: 'Canta «che, muchacho, echa leche ya». Dilo antes hablado, despacio.', silabas: 'che mu cha cho e cha le che ya', patron: '0 1 2 3 4 3 2 1 0', pulso: 0.45, veces: 5 },
  { id: 'pepe', cat: 'articulacion', titulo: 'Pepe pide pan', objetivo: 'Una «p» que suena sin gastar aire.', texto: 'Canta «Pepe Pino pide papa y pan». Los labios explotan suave.', silabas: 'pe pe pi no pi de pa pay pan', patron: '0 1 2 3 4 3 2 1 0', pulso: 0.45, veces: 5 },
  { id: 'bra', cat: 'articulacion', titulo: 'Bra bre bri', objetivo: 'Dos consonantes juntas mientras la voz salta.', texto: 'La «r» es un solo toque de lengua. Sube sin subir el volumen.', silabas: 'bra bre bri bro bri bre bra', patron: '0 2 4 7 4 2 0', pulso: 0.5, veces: 4 },
  { id: 'ne-noi', cat: 'articulacion', titulo: 'Ne noi', objetivo: 'Cambiar de vocal a lo largo de una octava.', texto: 'Alterna «ne» y «noi» sin que la mandíbula se ponga dura.', silabas: 'ne noi', patron: '0 1 2 3 4 5 6 7 6 5 4 3 2 1 0', pulso: 0.36, veces: 4 },
  { id: 'abejorro', cat: 'articulacion', titulo: 'Abejorro', objetivo: 'Consonantes veloces en terceras cruzadas.', texto: 'Es difícil. Con «bi di», muy ligero. Si se enreda, vuelve a «Ne noi».', silabas: 'bi di', patron: '0 2 1 3 2 4 3 5 4 6 5 7 6 8 7:2 9 7 8 6 7 5 6 4 5 3 4 2 3 1 0:2', pulso: 0.2, veces: 3, libre: true },
  { id: 'octava', cat: 'rango', titulo: 'Subir por escalones', objetivo: 'Llegar a la octava sin cargar peso.', texto: 'La nota más alta va igual de suave que la primera. Si aprieta, detente ahí.', silabas: 'gu', patron: '0 2 4 7 4 2 0:2', pulso: 0.5, veces: 4 },
  { id: 'salto', cat: 'rango', titulo: 'Salto de octava', objetivo: 'Cambiar de registro sin quiebre.', texto: 'Piensa la nota alta antes de saltar y no subas el mentón.', silabas: 'ne', patron: '0:2 7 7 4 2 0:2', pulso: 0.55, veces: 4 },
  { id: 'nei-arriba', cat: 'rango', titulo: 'Nei que insiste', objetivo: 'Repetir la nota alta sin cansarla.', texto: 'Las cuatro notas de arriba van iguales y livianas. Si la última aprieta, detente.', silabas: 'nei', patron: '0 2 4 7 7 7 7 4 2 0', pulso: 0.42, veces: 4 },
  { id: 'i-alterna', cat: 'rango', titulo: 'I que va y viene', objetivo: 'Volver a la nota alta con la misma facilidad.', texto: 'Con «i», sin estirar el cuello al subir.', silabas: 'i', patron: '0 2 4 7 4 7 4 7 4 2 0', pulso: 0.42, veces: 4 },
  { id: 'ya-sube', cat: 'rango', titulo: 'Yo hacia arriba', objetivo: 'Subir la escala y quedarte arriba con calma.', texto: 'Con «yo». Deja que la vocal se redondee a medida que subes.', silabas: 'yo', patron: '0 1 2 3 4 5 6 7:2', pulso: 0.45, veces: 4 },
  { id: 'e-rebota', cat: 'rango', titulo: 'E que rebota', objetivo: 'Pasar un poco más allá de la octava.', texto: 'Con «e», ligero. El rebote sale del aire, no de la garganta.', silabas: 'e', patron: '0 2 4 7 8 7 8 7 8 7:2', pulso: 0.4, veces: 3 },
  { id: 'ga-salta', cat: 'rango', titulo: 'Ga que salta', objetivo: 'Moverte arriba sin cargar peso.', texto: 'La «g» ayuda a soltar cada nota. Volumen de conversación.', silabas: 'ga', patron: '0 2 4 7 8 7 8 9 8 7 8 7:2', pulso: 0.4, veces: 3 },
  { id: 'octava-media', cat: 'rango', titulo: 'Octava y media', objetivo: 'Recorrer casi toda tu voz en un solo aire.', texto: 'Con «go». Es el que más rango pide: hazlo ya caliente y para si aprieta.', silabas: 'go', patron: '0 2 4 7 9 11 10 8 6 4 3 1 0:2', pulso: 0.4, veces: 3 },
  { id: 'sirena', cat: 'rango', titulo: 'Sirena', objetivo: 'Recorrer la voz completa sin escalones.', texto: 'Con «u», como una sirena lejana. Muy suave.', silabas: 'u', patron: '0:3 7:3 0', pulso: 0.7, veces: 4, liso: true, libre: true },
  { id: 'nu', cat: 'agilidad', titulo: 'Escala con «nu»', objetivo: 'Pasar por tu zona media con ligereza.', texto: 'Volumen de conversación. Si una nota aprieta, no la cantes.', silabas: 'nu', patron: '0 1 2 3 4 3 2 1 0:2', pulso: 0.42, veces: 7 },
  { id: 'tres', cat: 'agilidad', titulo: 'Vueltas de tres', objetivo: 'Mover la voz rápido y sin tensión.', texto: 'Ligero, casi riendo. Si se emborrona, piensa cada nota por separado.', silabas: 'a', patron: '0 1 2 1 0 1 2 1 0:3', pulso: 0.24, veces: 6, libre: true },
  { id: 'escalera', cat: 'agilidad', titulo: 'Escalera doble', objetivo: 'Precisión cuando la melodía va y vuelve.', texto: 'Marca apenas la primera de cada tres notas.', silabas: 'a', patron: '0 1 2 1 2 3 2 3 4 3 2 1 0:3', pulso: 0.26, veces: 5, libre: true },
  { id: 'arpegio', cat: 'agilidad', titulo: 'Arpegio ligero', objetivo: 'Saltar entre notas del acorde sin arrastrar.', texto: 'Cae en el centro de cada nota, sin deslizar.', silabas: 'la', patron: '0 2 4 2 0 2 4 2 0:2', pulso: 0.4, veces: 5 },
  { id: 'baja-tres', cat: 'agilidad', titulo: 'Tres que bajan', objetivo: 'Repetir un giro rápido siempre igual.', texto: 'Cinco vueltas de tres notas. Marca apenas la primera de cada una.', silabas: 'a', patron: '2 1 0 2 1 0 2 1 0 2 1 0 2 1 0:2', pulso: 0.24, veces: 5, libre: true },
  { id: 'crece', cat: 'agilidad', titulo: 'Giro que crece', objetivo: 'Agregar una nota en cada vuelta.', texto: 'Sube una nota más cada vez y vuelve siempre a la primera.', silabas: 'a', patron: '0 1 0 1 2 1 0 1 2 3 2 1 0 1 2 3 4 3 2 1 0:2', pulso: 0.24, veces: 5, libre: true },
  { id: 'trinos', cat: 'agilidad', titulo: 'Trino pequeño', objetivo: 'Alternar dos notas vecinas con claridad.', texto: 'Empieza tranquilo. Las cuatro notas del centro van al doble de rápido.', silabas: 'a', patron: '0:2 1:2 2:2 1:2 2 3 2 3 2:2 1:2 0:2', pulso: 0.24, veces: 5, libre: true },
  { id: 'septima', cat: 'agilidad', titulo: 'Arpegio con séptima', objetivo: 'Oír la séptima mayor justo antes de la octava.', texto: 'Cinco vueltas con «a». Practícalo suave hasta que cada nota se distinga.', silabas: 'a', patron: '0 2 4 6 7 6 4 2 0 2 4 6 7 6 4 2 0 2 4 6 7 6 4 2 0 2 4 6 7 6 4 2 0 2 4 6 7 6 4 2 0:2', pulso: 0.2, veces: 3, libre: true },
  { id: 'corrida-sube', cat: 'agilidad', titulo: 'Corrida hacia arriba', objetivo: 'Subir más de una octava en grupos de tres.', texto: 'Tres pasos adelante y uno atrás. Ligero, sin empujar las últimas.', silabas: 'a', patron: '0 1 2 1 2 3 2 3 4 3 4 5 4 5 6 5 6 7 6 7 8 7:3', pulso: 0.22, veces: 3, libre: true },
  { id: 'corrida-baja', cat: 'agilidad', titulo: 'Corrida hacia abajo', objetivo: 'Bajar con cada nota en su sitio.', texto: 'No la dejes resbalar: la primera de cada tres manda.', silabas: 'a', patron: '9 8 7 8 7 6 7 6 5 6 5 4 5 4 3 4 3 2 3 2 1 0:3', pulso: 0.22, veces: 3, libre: true },
  { id: 'galope', cat: 'agilidad', titulo: 'Galope hacia abajo', objetivo: 'Un ritmo de larga y dos cortas.', texto: 'Apóyate en la nota larga y deja caer las dos cortas.', silabas: 'a', patron: '9:2 8 7 8:2 7 6 7:2 6 5 6:2 5 4 5:2 4 3 4:2 3 2 3:2 2 1 0:3', pulso: 0.18, veces: 3, libre: true },
  { id: 'mayor-sube', cat: 'escalas', titulo: 'Mayor hacia arriba', objetivo: 'Fijar la escala mayor en el oído.', texto: 'Cuida la séptima nota: suele quedar baja.', silabas: 'na', patron: '0 1 2 3 4 5 6 7:2', pulso: 0.5, veces: 3 },
  { id: 'mayor-baja', cat: 'escalas', titulo: 'Mayor hacia abajo', objetivo: 'Bajar sin que se caiga la afinación.', texto: 'Al bajar, piensa que cada paso es más chico de lo que parece.', silabas: 'na', patron: '7 6 5 4 3 2 1 0:2', pulso: 0.5, veces: 3 },
  { id: 'menor-sube', cat: 'escalas', titulo: 'Menor hacia arriba', objetivo: 'Reconocer el color menor.', texto: 'La tercera nota es la que cambia el ánimo: escúchala bien.', silabas: 'na', patron: '0 1 2 3 4 5 6 7:2', pulso: 0.5, veces: 3, modo: 'menor' },
  { id: 'menor-baja', cat: 'escalas', titulo: 'Menor hacia abajo', objetivo: 'Afinar la sexta y la tercera menores.', texto: 'Canta suave y deja que cada nota suene completa.', silabas: 'na', patron: '7 6 5 4 3 2 1 0:2', pulso: 0.5, veces: 3, modo: 'menor' },
  { id: 'pent-mayor', cat: 'escalas', titulo: 'Pentatónica mayor', objetivo: 'La base de muchos adornos en pop y góspel.', texto: 'Cinco notas, sube y baja sin prisa.', silabas: 'na', patron: '0 1 2 3 4 5 4 3 2 1 0:2', pulso: 0.48, veces: 3, modo: 'pmayor' },
  { id: 'pent-menor', cat: 'escalas', titulo: 'Pentatónica menor', objetivo: 'La base de muchos adornos en rock y blues.', texto: 'Cinco notas, sube y baja sin prisa.', silabas: 'na', patron: '0 1 2 3 4 5 4 3 2 1 0:2', pulso: 0.48, veces: 3, modo: 'pmenor' },
  { id: 'pmayor-sube', cat: 'escalas', titulo: 'Pentatónica mayor, sube', objetivo: 'Reconocer los dos saltos de la escala.', texto: 'Los saltos están después de la tercera y de la quinta nota.', silabas: 'na', patron: '0 1 2 3 4 5:2', pulso: 0.5, veces: 3, modo: 'pmayor' },
  { id: 'pmenor-sube', cat: 'escalas', titulo: 'Pentatónica menor, sube', objetivo: 'Afinar el salto con que empieza.', texto: 'El primer salto es una tercera menor: escúchalo antes de cantarlo.', silabas: 'na', patron: '0 1 2 3 4 5:2', pulso: 0.5, veces: 3, modo: 'pmenor' },
  { id: 'pmayor-baja', cat: 'escalas', titulo: 'Pentatónica mayor, baja', objetivo: 'Bajar por saltos sin quedarte corto.', texto: 'Piensa la nota siguiente antes de soltar la anterior.', silabas: 'na', patron: '5 4 3 2 1 0:2', pulso: 0.5, veces: 3, modo: 'pmayor' },
  { id: 'pmenor-baja', cat: 'escalas', titulo: 'Pentatónica menor, baja', objetivo: 'Un giro muy usado en rock y blues.', texto: 'Termina con calma en la última nota, sin dejarla caer.', silabas: 'na', patron: '5 4 3 2 1 0:2', pulso: 0.5, veces: 3, modo: 'pmenor' },
  { id: 'mayor-ancla', cat: 'escalas', titulo: 'Mayor con ancla abajo', objetivo: 'Medir cada distancia desde la primera nota.', texto: 'Vuelves siempre a la misma nota. Que suene idéntica cada vez.', silabas: 'na', patron: '0 1 0 2 0 3 0 4 0 5 0 6 0 7:2', pulso: 0.42, veces: 3 },
  { id: 'menor-ancla', cat: 'escalas', titulo: 'Menor con ancla abajo', objetivo: 'Medir las distancias de la escala menor.', texto: 'La nota de abajo no se mueve; la de arriba sube de a una.', silabas: 'na', patron: '0 1 0 2 0 3 0 4 0 5 0 6 0 7:2', pulso: 0.42, veces: 3, modo: 'menor' },
  { id: 'mayor-techo', cat: 'escalas', titulo: 'Mayor con ancla arriba', objetivo: 'Volver a la nota alta sin empujar.', texto: 'La nota de arriba va suave cada vez. Si cansa, descansa.', silabas: 'na', patron: '7 6 7 5 7 4 7 3 7 2 7 1 7 0:2', pulso: 0.42, veces: 3 },
  { id: 'menor-techo', cat: 'escalas', titulo: 'Menor con ancla arriba', objetivo: 'Oír la escala menor desde la octava.', texto: 'Suelta la nota alta y busca la siguiente con calma.', silabas: 'na', patron: '7 6 7 5 7 4 7 3 7 2 7 1 7 0:2', pulso: 0.42, veces: 3, modo: 'menor' },
  // Registros. "zona" ubica el ejercicio respecto a la zona de cambio de cada persona.
  { id: 'hey', cat: 'pecho', zona: 'pecho', titulo: 'Llamar a alguien', objetivo: 'Partir de tu voz hablada, sin fabricar un sonido.', texto: 'Di «ey» como si llamaras a alguien cerca. Luego canta igual, sin empujar.', revisa: '¿Sonó como cuando hablas con ganas?', silabas: 'ey', patron: '0 0 0 0:2', pulso: 0.7, veces: 4 },
  { id: 'da', cat: 'pecho', zona: 'pecho', titulo: 'Tres notas firmes', objetivo: 'Un sonido lleno a volumen normal.', texto: 'Con «da», cada nota empieza clara y sin golpe en la garganta.', revisa: 'Pon la mano en el pecho: ¿sentiste vibrar?', silabas: 'da', patron: '0 1 2 1 0:2', pulso: 0.55, veces: 5 },
  { id: 'ya-baja', cat: 'pecho', zona: 'pecho', titulo: 'Ya que baja', objetivo: 'Ganar cuerpo en los graves sin hundir la voz.', texto: 'Baja con «ya» y deja que el sonido se asiente solo. No bajes el mentón.', revisa: '¿La última nota salió fácil, sin aire de más?', silabas: 'ya', patron: '4 3 2 1 0:2', pulso: 0.55, veces: 4 },
  { id: 'pecho-larga', cat: 'pecho', zona: 'pecho', titulo: 'Nota con cuerpo', objetivo: 'Sostener un sonido lleno con aire parejo.', texto: 'Una «a» por nota, a volumen de conversación. Si raspa, baja el volumen.', revisa: '¿Terminaste con la garganta suelta?', silabas: 'a', patron: '0:3', pulso: 1, veces: 4 },
  { id: 'buho', cat: 'cabeza', zona: 'cabeza', titulo: 'Búho', objetivo: 'Encontrar la voz de cabeza sin esfuerzo.', texto: 'Con «hu», como un búho: entra suave arriba y deslízate hacia abajo.', revisa: '¿Salió liviano, sin apretar el cuello?', silabas: 'hu', patron: '4:2 0:2', pulso: 0.7, veces: 4, liso: true, libre: true },
  { id: 'u-baja', cat: 'cabeza', zona: 'cabeza', titulo: 'U que baja', objetivo: 'Llevar la ligereza de arriba hacia abajo.', texto: 'Con «u» pequeña y suave. No dejes que la voz engorde al bajar.', revisa: '¿Se mantuvo igual de liviana hasta el final?', silabas: 'u', patron: '4 3 2 1 0:2', pulso: 0.6, veces: 4 },
  { id: 'lu', cat: 'cabeza', zona: 'cabeza', titulo: 'Lu suave', objetivo: 'Moverte arriba con precisión.', texto: 'Con «lu», casi como un arrullo. Labios sueltos y mentón quieto.', revisa: '¿Pudiste hacerlo sin subir el volumen?', silabas: 'lu', patron: '0 1 2 1 0:2', pulso: 0.55, veces: 5 },
  { id: 'hilo', cat: 'cabeza', zona: 'cabeza', titulo: 'Hilo de voz', objetivo: 'Afinar y sostener sin peso.', texto: 'Una «u» larga y fina, sin que se escape el aire.', revisa: '¿Sonó clara o con mucho aire?', silabas: 'u', patron: '0:3', pulso: 1, veces: 4 },
  { id: 'nei', cat: 'mixta', zona: 'mixta', titulo: 'Nei burlón', objetivo: 'Juntar claridad y ligereza en la zona de cambio.', texto: 'Con «nei», un poco burlón y poco volumen. Ese brillo ayuda a no empujar.', revisa: '¿Pasaste sin un salto brusco de sonido?', silabas: 'nei', patron: '0 2 4 2 0:2', pulso: 0.55, veces: 5 },
  { id: 'gug', cat: 'mixta', zona: 'mixta', titulo: 'Gug por la escala', objetivo: 'Cruzar la zona de cambio con la garganta estable.', texto: 'Con «gug». La «g» ordena el sonido y la «u» evita que grites.', revisa: '¿El volumen fue parecido en todas las notas?', silabas: 'gug', patron: '0 1 2 3 4 3 2 1 0:2', pulso: 0.45, veces: 5 },
  { id: 'dos-voces', cat: 'mixta', zona: 'mixta', titulo: 'Una nota, dos colores', objetivo: 'Pasar de liviano a lleno sin mover la nota.', texto: 'Empieza con «u» suave y abre a «o» y «a», sin subir de golpe el volumen.', revisa: '¿El cambio de color fue gradual?', silabas: 'u o a', patron: '0:2 0:2 0:2', pulso: 0.65, veces: 5 },
  { id: 'puente', cat: 'mixta', zona: 'mixta', titulo: 'Puente hacia abajo', objetivo: 'Conectar cabeza y pecho sin escalón.', texto: 'Deslízate de arriba abajo con «u» y ve abriendo a «o». Muy suave al cruzar.', revisa: '¿En qué nota sentiste el cambio? Esa es tu zona de paso.', silabas: 'u-o', patron: '4:3 0:2', pulso: 0.7, veces: 4, liso: true, libre: true },
  // Percepción: suena el acorde, se calla y la persona canta sus notas (0, 1, 2 = fundamental, tercera, quinta).
  { id: 'triada-guia', cat: 'oido', titulo: 'Tríada con ayuda', objetivo: 'Aprender cómo suenan las tres notas de un acorde.', texto: 'Suena el acorde y luego sus notas, una por una. Repítelas: fundamental, tercera y quinta.', acorde: ['mayor'], canta: [0, 1, 2], ayuda: true },
  { id: 'triada-mayor', cat: 'oido', titulo: 'Tríada mayor', objetivo: 'Separar de oído las notas de un acorde mayor.', texto: 'Solo suena el acorde. Cántalo desarmado: fundamental, tercera y quinta.', acorde: ['mayor'], canta: [0, 1, 2] },
  { id: 'triada-menor', cat: 'oido', titulo: 'Tríada menor', objetivo: 'Oír la tercera menor dentro del acorde.', texto: 'Igual que la mayor, pero la tercera queda medio tono más abajo.', acorde: ['menor'], canta: [0, 1, 2] },
  { id: 'mayor-menor', cat: 'oido', titulo: '¿Mayor o menor?', objetivo: 'Reconocer el color del acorde y cantarlo.', texto: 'No te digo cuál es. Canta la tríada y al final te cuento.', acorde: ['mayor', 'menor'], canta: [0, 1, 2] },
  { id: 'triada-baja', cat: 'oido', titulo: 'Tríada desde arriba', objetivo: 'Encontrar primero la quinta.', texto: 'Suena el acorde y lo cantas bajando: quinta, tercera y fundamental.', acorde: ['mayor', 'menor'], canta: [2, 1, 0] },
  { id: 'solo-tercera', cat: 'oido', titulo: 'Solo la tercera', objetivo: 'Hallar la nota que da el color, clave para armonizar.', texto: 'Suena el acorde y cantas una sola nota: la tercera.', acorde: ['mayor', 'menor'], canta: [1] },
  { id: 'fundamental', cat: 'oido', titulo: 'Busca la fundamental', objetivo: 'Oír la base aunque no sea la nota más grave.', texto: 'El acorde suena en otro orden. Canta la nota que lo sostiene.', acorde: ['mayor', 'menor'], canta: [0], invertido: true },
  { id: 'cuatro-colores', cat: 'oido', titulo: 'Cuatro colores', objetivo: 'Distinguir mayor, menor, disminuido y aumentado.', texto: 'Es el más difícil. Escucha sobre todo si la quinta suena estable, apretada o abierta.', acorde: ['mayor', 'menor', 'disminuido', 'aumentado'], canta: [0, 1, 2] },
];
const ACORDES = { mayor: [0, 4, 7], menor: [0, 3, 7], disminuido: [0, 3, 6], aumentado: [0, 4, 8] };
const NOTAS_ACORDE = ['fundamental', 'tercera', 'quinta'];

// Nota aproximada donde la voz suele pasar de pecho a cabeza. La persona puede corregirla.
const esAguda = r => r.voz ? r.voz === 'mujer' || r.voz === 'aguda' : r.low >= 50;
const cambioDe = r => r.cambio ?? (!esAguda(r) ? Math.round(59 + Math.max(0, Math.min(3, (r.low - 40) * 3 / 8))) : 65);
// La voz de cabeza suele llegar más arriba que el rango cómodo, que casi siempre se mide en pecho.
const cabezaDe = r => r.cabeza ?? Math.max(Math.min(r.high, cambioDe(r) + 12), cambioDe(r) + 9);
function ventana(tipo, rango) {
  const c = cambioDe(rango), z = zona(rango);
  if (tipo === 'pecho') return { low: rango.low, high: Math.min(z.high, c) };
  if (tipo === 'cabeza') return { low: c, high: cabezaDe(rango) };
  const alto = Math.min(rango.high, c + 5);
  if (tipo === 'mixta') return { low: Math.max(rango.low, alto - 12), high: alto };
}
function crearOido(v, rango, rnd) {
  const segunda = [], acordes = [], respuestas = [], clics = [], tipos = []; let t = 0, antes = null;
  const alto = Math.max(...v.acorde.map(a => ACORDES[a][2])), z = [zona(rango), rango].find(r => r.high - r.low >= alto);
  if (!z) return null;
  for (let i = 0; i < 4; i++) {
    const tipo = v.acorde[Math.floor(rnd() * v.acorde.length)], f = ACORDES[tipo], op = z.high - alto - z.low + 1;
    let b; for (let q = 0; q < 9; q++) { b = z.low + Math.floor(rnd() * op); if (b !== antes || op === 1) break; } antes = b;
    const inv = v.invertido ? 1 + Math.floor(rnd() * 2) : 0, son = f.map((x, k) => b + x + (k < inv ? 12 : 0));
    tipos.push(tipo); acordes.push({ notas: son, m: b, t, d: 2.2, bajo: !inv }); t += 2.5;
    if (v.ayuda) { f.forEach((x, k) => { respuestas.push({ m: b + x, t: t + k * 0.8, d: 0.75, silaba: String(2 * k + 1) }); }); t += 2.8; }
    clics.push(t, t + 0.6); t += 1.2;
    v.canta.forEach(k => { segunda.push({ m: b + f[k], t, d: 1.5, silaba: String(2 * k + 1), k, ronda: i, tipo }); t += 1.5; });
    t += 0.3;
    v.canta.forEach((k, q) => respuestas.push({ m: b + f[k], t: t + q * 0.5, d: 0.48, silaba: String(2 * k + 1), fin: true, tipo })); t += v.canta.length * 0.5 + 1;
  }
  return { ...v, oido: true, octava: true, segunda, principal: [], acordes, respuestas, clics, tipos, dur: t, tol: 50 };
}
// Repite el patrón subiendo por semitonos y vuelve. Si no cabe en el rango, devuelve null.
function crearVocalizo(id, rango, rnd = Math.random) {
  const v = VOCALIZOS.find(x => x.id === id);
  if (v.acorde) return crearOido(v, rango, rnd);
  if (v.respira) {
    const tramos = []; let t = 0;
    for (let i = 0; i < v.veces; i++) v.respira.forEach(([que, d]) => { tramos.push({ que, t, d }); t += d; });
    return { ...v, tramos, segunda: [], principal: [], acordes: [], dur: t };
  }
  const pat = m(v.patron), gs = pat.map(([g]) => gradoEn(g, v.modo || 'mayor')), alto = Math.max(...gs.filter(g => g === g)), sil = v.silabas.split(' ');
  const z = (v.zona ? [ventana(v.zona, rango)] : [zona(rango), rango]).find(r => r.high - r.low >= alto);
  if (!z) return null;
  const tope = z.high - alto, cima = Math.min(tope, z.low + Math.ceil(v.veces / 2)), segunda = [], acordes = [];
  let t = 0;
  for (let i = 0; i < v.veces; i++) {
    const vaiven = Math.min(i, v.veces - 1 - i);
    // Pecho: baja hacia los graves. Cabeza y mixta: parten del centro de su zona.
    const ton = v.zona === 'pecho' ? Math.max(z.low, tope - 2 - vaiven) : v.zona ? Math.min(tope, z.low + Math.floor((tope - z.low) / 3) + vaiven) : Math.min(cima, z.low + Math.min(i, v.veces - 1 - i) + (v.veces > 4 ? 0 : Math.max(0, Math.floor((tope - z.low) / 3))));
    acordes.push({ m: ton, t, menor: /menor$/.test(v.modo || '') }); t += 1.4;
    let k = 0;
    pat.forEach(([, d], j) => {
      if (gs[j] !== gs[j]) { t += d * v.pulso; return; }
      const n = { m: ton + gs[j], t, d: d * v.pulso, silaba: sil[k++ % sil.length] };
      if (v.liso && j + 1 < pat.length) n.hasta = ton + gs[j + 1];
      segunda.push(n); t += n.d;
    });
    t += 1.2;
  }
  return { ...v, segunda, principal: [], acordes, dur: t, tol: 45 };
}
// La muestra de antes: una sola vuelta. En percepción usa otro acorde, para no dar la respuesta.
function crearMuestra(id, e, rango) {
  if (e.tramos) {
    const f = e.tramos.findIndex((x, i) => i && x.que === 'Toma'), tramos = f < 0 ? e.tramos : e.tramos.slice(0, f), u = tramos[tramos.length - 1];
    return { ...e, tramos, dur: u.t + u.d };
  }
  if (e.oido) {
    const o = crearVocalizo(id, rango), a = o.acordes[0], r = o.segunda.filter(n => n.ronda === 0);
    const segunda = r.map((n, i) => ({ ...n, t: 2.6 + i * 0.9, d: 0.86 }));
    return { ...o, acordes: [a], segunda, dur: 2.6 + r.length * 0.9 };
  }
  const fin = e.acordes[1]?.t ?? Infinity, segunda = e.segunda.filter(n => n.t < fin), u = segunda[segunda.length - 1];
  return { ...e, acordes: [e.acordes[0]], segunda, dur: u.t + u.d };
}
const CALENTAMIENTO = ['cuatro-ocho', 'boca', 'trino', 'nu'];
// Para calentar antes de conocer el rango: notas medias que caben en casi cualquier voz.
const rangoBase = voz => voz === 'mujer' || voz === 'aguda' ? { low: 54, high: 70, voz } : { low: 46, high: 62, voz };

// ---------- Tipo de voz ----------
// Nombre, grave y aguda cómodas, y dónde suele cambiar de pecho a cabeza.
const TIPOS = [['Bajo', 40, 60, 57], ['Barítono', 43, 64, 59], ['Tenor', 48, 67, 62], ['Contralto', 53, 72, 67], ['Mezzosoprano', 57, 76, 65], ['Soprano', 60, 79, 63]];
const tiposDe = r => esAguda(r) ? TIPOS.slice(3) : TIPOS.slice(0, 3);
// Usa todo lo que se sabe: si es hombre o mujer, la nota grave, la aguda y la zona de cambio, si la
// persona la buscó. En voces graves, una aguda muy por encima del cambio es voz de cabeza: no
// distingue bien un bajo de un tenor, así que se compara una octava más arriba y pesa la mitad.
function tipoDe(r) {
  const aguda = esAguda(r), decabeza = !aguda && r.high > cambioDe(r) + 9;
  const l = tiposDe(r).map(([n, a, b, c]) => [n, Math.abs(r.low - a) + (decabeza ? Math.abs(r.high - b - 12) / 2 : Math.abs(r.high - b)) + (r.cambio == null ? 0 : Math.min(6, Math.abs(r.cambio - c)) * (aguda ? 0.5 : 1.5))]).sort((x, y) => x[1] - y[1]);
  return { tipo: l[0][0], cerca: l[1][1] - l[0][1] <= 2 ? l[1][0] : null };
}

// ---------- Plan según el objetivo ----------
// Los ejercicios del calentamiento no se repiten aquí: ya abren cada sesión.
const METAS = [
  { id: 'cero', titulo: 'Aprender desde cero', texto: 'Cantar lo que te gusta, con calma y sin forzar.', etapas: [
    { titulo: 'Respira y suelta la voz', ids: ['soplos', 'mua', 'hey', 'nam', 'nota-larga'] },
    { titulo: 'Afina y pronuncia', ids: ['siseo', 'yam', 'vocales', 'da', 'mum', 'mayor-sube'] },
    { titulo: 'Canta con soltura', ids: ['consonantes', 'lu', 'mom', 'arpegio', 'mayor-baja', 'triada-guia'] }] },
  { id: 'rango', titulo: 'Aumentar mi rango', texto: 'Ganar notas arriba y abajo, poco a poco.', etapas: [
    { titulo: 'Soltar sin peso', ids: ['soplos', 'mua', 'buho', 'ya-baja', 'mum'] },
    { titulo: 'Unir pecho y cabeza', ids: ['siseo', 'u-baja', 'puente', 'nei', 'gug', 'da'] },
    { titulo: 'Llegar más lejos', ids: ['sirena', 'octava', 'lu', 'salto', 'pecho-larga', 'i-alterna'] }] },
  { id: 'examen', titulo: 'Preparar un examen o audición', texto: 'Escalas, oído y control. Compáralo con lo que pida tu escuela.', etapas: [
    { titulo: 'Base segura', ids: ['siseo', 'nota-larga', 'vocales', 'mayor-sube', 'mayor-baja', 'triada-guia'] },
    { titulo: 'Escalas y oído', ids: ['menor-sube', 'triada-mayor', 'arpegio', 'menor-baja', 'triada-menor', 'consonantes'] },
    { titulo: 'Nivel de examen', ids: ['mayor-ancla', 'mayor-menor', 'menor-ancla', 'triada-baja', 'septima', 'fundamental'] }] },
  { id: 'segundas', titulo: 'Hacer segundas voces', texto: 'Cantar otra línea sin irte con la principal.', etapas: [
    { titulo: 'Iguala y sostén', ids: ['1.1', 'triada-guia', '1.2', 'mayor-sube', '1.3'] },
    { titulo: 'Tu nota contra otra', ids: ['2.1', 'triada-mayor', '2.2', '2.3', '2.4'] },
    { titulo: 'Terceras y sextas', ids: ['3.1', 'solo-tercera', '3.2', '3.3', '3.4', '3.5'] },
    { titulo: 'Sostén la segunda', ids: ['4.1', '4.2', '4.3', '4.4', '4.5'] }] },
];
const cabeEn = (id, r) => !!(PASOS.some(p => p.id === id) ? crearEjercicio(id, r) : crearVocalizo(id, r));
// Lo que se califica se da por listo al superarlo; lo que no se puede calificar, al hacerlo tres veces.
const listoEnPlan = (p, id) => { const v = VOCALIZOS.find(x => x.id === id); return !!p.pasos?.[id]?.superado || (!!(v?.respira || v?.libre) && (p.hechos?.[id] || 0) >= 3); };
// Cada etapa se cumple cuando falta un ejercicio o ninguno: uno difícil no detiene todo el plan.
function planDe(p) {
  const meta = METAS.find(x => x.id === p.objetivo); if (!meta) return null;
  const etapas = meta.etapas.map(e => { const ids = e.ids.filter(id => cabeEn(id, p)), hechas = ids.filter(id => listoEnPlan(p, id)).length; return { titulo: e.titulo, ids, hechas, lista: hechas >= ids.length - 1 }; });
  const i = etapas.findIndex(e => !e.lista);
  return { meta, etapas, actual: i < 0 ? etapas.length - 1 : i, completo: i < 0 };
}
// Cuatro ejercicios de la etapa: primero lo pendiente, alternando para no repetir siempre lo mismo.
function sesionDe(p) {
  const pl = planDe(p), e = pl.etapas[pl.actual], peso = id => (listoEnPlan(p, id) ? 1000 : 0) + Math.floor((p.hechos?.[id] || 0) / 3);
  const ids = [...e.ids].sort((a, b) => peso(a) - peso(b)).slice(0, 4);
  return ['calentar', ...e.ids.filter(id => ids.includes(id))];
}

if (typeof module !== 'undefined') module.exports = { TIPOS, tipoDe, rangoBase, METAS, planDe, sesionDe, NOMBRES, aHz, aMidi, nombreNota, grado, zona, NIVELES, PASOS, PIEZAS, PROGRESIONES, TRES_SUELTAS, TRES_MELODIAS, BAJAS, ALTAS, crearEjercicio, evaluar, registrar, pasoActual, crearVocalizo, crearMuestra, cambioDe, cabezaDe, ventana, ACORDES, VOCALIZOS, CALENTAMIENTO, TIPOS_EJ, suavizar, mediana, RANGO_MINIMO };
