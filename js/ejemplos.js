// Ejemplos cantados de segundas y terceras voces: uno fijo por paso, grabado en audio/ejemplo/.
// p: principal. o: la otra voz (solo a tres). tu: la voz que se estudia. Notas [grado:tiempos], como en musica.js.
// letra: una sílaba por nota; sin letra se canta «la». Si cambia algo de la música, hay que volver a grabar (pruebas/voces/).
const NOCHE = 'no che de paz no che dea mor', MARTIN = 'mar ti ni llo mar ti ni llo', DONDE = 'dón des tá dón des tá', CAMPANA = 'to ca la cam pa na to ca la cam pa na';
const EJEMPLOS = {
  intro: { nombre: 'Noche de paz', p: '4:1.5 5:.5 4 2:3 4:1.5 5:.5 4 2:3', tu: '2:1.5 3:.5 2 0:3 2:1.5 3:.5 2 0:3', letra: { p: NOCHE, tu: NOCHE }, pulso: 0.65, oye: 'Dicen la misma letra al mismo tiempo, pero en notas distintas. La segunda va un poco más abajo.' },
  1.1: { tu: '2:3', pulso: 1, oye: 'La nota entra directo en su sitio, sin subir deslizando.' },
  1.2: { tu: '2:6', pulso: 1, oye: 'La última parte suena igual de alta que el comienzo. No se cae.' },
  1.3: { tu: '0 1 2 1 0:2', pulso: 0.7, oye: 'Es una melodía corta que sube dos pasos y vuelve al inicio.' },
  2.1: { p: '0:6', tu: '4:4.5', entra: 1.5, pulso: 1, oye: 'Son dos notas distintas y quietas. Ninguna empuja a la otra.' },
  2.2: { p: '4:6', tu: '0:4.5', entra: 1.5, pulso: 1, oye: 'Ahora la segunda queda por debajo. Aunque se oiga menos, sigue ahí.' },
  2.3: { p: '0 1 2 1 0:2', tu: '-3:6', pulso: 0.8, oye: 'La principal sube y baja. La segunda no se mueve nunca.' },
  2.4: { p: '0:6', tu: '4 3 2 1 0:2', pulso: 0.8, oye: 'La principal se queda en una nota. La que se mueve es la segunda, hasta llegar a la misma nota.' },
  3.1: { p: '2 3 4', tu: '0 1 2', pulso: 1.8, hueco: 0.5, oye: 'Las dos suben juntas y siempre quedan a la misma distancia: una tercera.' },
  3.2: { p: '2 3 4 3 2:2', tu: '0 1 2 1 0:2', pulso: 0.75, oye: 'La segunda dibuja la misma forma que la principal, siempre una tercera más abajo.' },
  3.3: { p: '0 1 2', tu: '-5 -4 -3', pulso: 1.8, hueco: 0.5, oye: 'Hay más espacio entre las dos voces que en la tercera, y aun así se mezclan.' },
  3.4: { p: '0 1 2 1 0:2', tu: '-5 -4 -3 -4 -5:2', pulso: 0.75, oye: 'Suben y bajan a la vez, separadas por una sexta.' },
  3.5: { p: '2 4 5 4 2:2', tu: '0 -1 0 2 0:2', pulso: 0.8, oye: 'La principal da saltos y la segunda casi no se mueve. Por eso la distancia cambia.' },
  3.6: { p: '2 3 4 3 2:2', tu: '0 1 2 1 0:2', modo: 'menor', pulso: 0.75, oye: 'Es la misma forma de antes, con un color más triste.' },
  3.7: { p: '4 4 3 2 3:2 3 2 3 4 2:2', tu: '2 2 1 0 1:2 1 0 1 2 0:2', pulso: 0.7, oye: 'Son dos frases. Las dos voces respiran juntas en la nota larga del medio.' },
  4.1: { nombre: 'Noche de paz', p: '4:1.5 5:.5 4 2:3 4:1.5 5:.5 4 2:3', tu: '2:1.5 3:.5 2 0:3 2:1.5 3:.5 2 0:3', letra: { p: NOCHE, tu: NOCHE }, pulso: 0.65, oye: 'La principal lleva la melodía conocida. La segunda la acompaña por debajo.' },
  4.2: { nombre: 'Himno a la alegría', p: '2 2 3 4 4 3 2 1 0 0 1 2 1 0 0:2', tu: '0 0 1 2 2 1 0 -1 -3 -3 -1 0 -1 -3 -3:2', pulso: 0.6, oye: 'La segunda va pegada a la principal y al final se separa un poco más.' },
  4.3: { nombre: 'Cuando los santos', p: '0 2 3 4:3 0 2 3 4:3', tu: '-3 0 1 2:3 -3 0 1 2:3', pulso: 0.6, oye: 'Las dos voces suenan igual de fuertes. La segunda no sube el volumen para defenderse.' },
  4.4: { nombre: 'Navidad, Navidad', p: '2 2 2:2 2 2 2:2 2 4 0:1.5 1:.5 2:3', tu: '0 0 0:2 0 0 -3:1.5 -1:.5 0:3', entra: 4, letra: { p: 'na vi dad na vi dad lle ga na vi dad', tu: 'na vi dad lle ga na vi dad' }, pulso: 0.55, oye: 'La principal arranca sola. La segunda entra en el segundo «Navidad».' },
  4.5: { nombre: 'Martinillo', p: '0 1 2 0 0 1 2 0 2 3 4:2 2 3 4:2', tu: '0 1 2 0 0 1 2 0 2 3 4:2 2 3 4:2', entra: 8, letra: { p: MARTIN + ' ' + DONDE, tu: MARTIN + ' ' + DONDE }, pulso: 0.55, oye: 'Cantan lo mismo, pero la segunda empieza cuando la principal ya va en «dónde está».' },
  5.1: { p: '4:6', o: '2:6', tu: '0:4.5', entra: 1.5, pulso: 1, oye: 'Al entrar la tercera voz, el acorde se siente completo.' },
  5.2: { p: '4:6', o: '0:6', tu: '2:4.5', entra: 1.5, modo: 'menor', pulso: 1, oye: 'Antes de que entre tu voz no se sabe si el acorde es alegre o triste. Tu nota lo decide: aquí es menor.' },
  5.3: { p: '2:6.5', o: '0:6.5', tu: '4:4.5', entra: 2, pulso: 1, oye: 'La nota que faltaba estaba arriba. Al entrar, las tres se quedan quietas.' },
  5.4: { p: '4 5 4 4', o: '2 3 1 2', tu: '0 0 -1 0', pulso: 1.8, hueco: 0.3, oye: 'El acorde cambia tres veces, y tu voz solo se mueve una nota y vuelve.' },
  6.1: { p: '2 3 4', o: '0 1 2', tu: '-3 -1 0', pulso: 1.8, hueco: 0.5, oye: 'Las tres suben juntas. Ninguna tapa a las otras.' },
  6.2: { p: '2 3 4 3 2:2', o: '0 1 2 1 0:2', tu: '-3 -1 0 -1 -3:2', pulso: 0.75, oye: 'La tercera voz es la base: va debajo de las otras dos.' },
  6.3: { nombre: 'Noche de paz', p: '4:1.5 5:.5 4 2:3 4:1.5 5:.5 4 2:3', o: '2:1.5 3:.5 2 0:3 2:1.5 3:.5 2 0:3', tu: '0:1.5 0:.5 0 -3:3 0:1.5 0:.5 0 -3:3', letra: { p: NOCHE, o: NOCHE, tu: NOCHE }, pulso: 0.65, oye: 'La tercera voz casi no se mueve: repite una nota y baja al final de cada frase.' },
  6.4: { nombre: 'Himno a la alegría', p: '2 2 3 4 4 3 2 1 0 0 1 2 1 0 0:2', o: '0 0 1 2 2 1 0 -1 -3 -3 -1 0 -1 -3 -3:2', tu: '-3 -3 -1 0 0 -1 -3 -3 -5 -5 -3 -3 -3 -5 -5:2', pulso: 0.6, oye: 'Las tres dicen la melodía al tiempo, cada una en su piso.' },
  6.5: { nombre: 'Martinillo', p: '0 1 2 0 0 1 2 0 2 3 4:2 2 3 4:2 4:.5 5:.5 4:.5 3:.5 2 0 4:.5 5:.5 4:.5 3:.5 2 0', o: '0 1 2 0 0 1 2 0 2 3 4:2 2 3 4:2', tu: '0 1 2 0 0 1 2 0', van: 8, entra: 16, letra: { p: `${MARTIN} ${DONDE} ${CAMPANA}`, o: `${MARTIN} ${DONDE}`, tu: MARTIN }, pulso: 0.6, oye: 'Entran una por una con la misma melodía, y juntas forman el acorde.' },
};
const TONICA_EJEMPLO = 57, EJEMPLOS_V = '01e4166e72';
// Notas con altura, tiempo y sílaba. Cada línea trae su primer segundo en "ini".
function ejemploDe(id) {
  const x = EJEMPLOS[id]; if (!x) return null;
  const linea = (k, entra) => {
    if (!x[k]) return [];
    const sil = x.letra?.[k]?.split(' '); let t = entra * x.pulso;
    return m(x[k]).map(([g, d], i) => { const n = { m: TONICA_EJEMPLO + gradoEn(g, x.modo || 'mayor'), t, d: d * x.pulso, ...(sil ? { silaba: sil[i] } : {}) }; t += d * x.pulso + (x.hueco || 0); return n; });
  };
  const e = { id, nombre: x.nombre, oye: x.oye, p: linea('p', 0), o: linea('o', x.van || 0), tu: linea('tu', x.entra || 0) };
  e.dur = Math.max(...[...e.p, ...e.o, ...e.tu].map(n => n.t + n.d));
  // Primero cada voz sola y al final todas.
  const tres = e.o.length, tuya = !e.p.length ? 'Tu nota' : tres ? 'Tercera voz' : 'Segunda voz';
  e.partes = [
    ...(e.p.length ? [{ voces: ['p'], corto: 'Principal', texto: 'La principal. Esta no la cantas tú.' }] : []),
    ...(tres ? [{ voces: ['o'], corto: 'Otra voz', texto: 'La otra voz que acompaña.' }] : []),
    { voces: ['tu'], corto: tuya, texto: e.p.length ? `La ${tuya.toLowerCase()}. Esta es la que cantas.` : 'Esto es lo que cantas.' },
    ...(e.p.length ? [{ voces: tres ? ['p', 'o', 'tu'] : ['p', 'tu'], corto: 'Juntas', texto: x.oye }] : []),
  ];
  return e;
}
if (typeof module !== 'undefined') module.exports = { EJEMPLOS, ejemploDe };
