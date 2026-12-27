// Teoría breve. Los videos son de otras personas y se abren en YouTube.
const LECCIONES = {
  registros: {
    titulo: 'Pecho, cabeza y mixta', nota: 'Teoría de 3 minutos',
    partes: [
      ['Qué cambia', 'Tus cuerdas vocales vibran de dos formas principales. En la voz de pecho vibran más gruesas: es la de hablar. En la de cabeza vibran más delgadas y estiradas, y el sonido es más liviano.'],
      ['Por qué se llaman así', 'Por lo que se siente. Los graves suelen vibrar en el pecho y los agudos parecen subir a la cabeza, pero el sonido nace siempre en la garganta.'],
      ['La voz mixta', 'No es una tercera forma de vibrar. Es suavizar la de pecho, o darle más cuerpo a la de cabeza, para que no se note el paso. Se logra con volumen, vocal y resonancia, y toma tiempo.'],
      ['La zona de cambio', 'Hay varias notas que puedes cantar de las dos formas. Ahí la voz suele quebrarse. La app calcula esa zona según tu rango, y en Perfil la puedes corregir.'],
      ['Cómo cuidarte', 'No subas la voz de pecho a la fuerza. Si aprieta, raspa o duele, para. Empieza por cabeza suave y deja la mixta para cuando ya estés caliente.'],
      ['Qué puede decirte la app', 'El micrófono mide la nota, no el registro. Por eso, al terminar, te hago una pregunta para que te revises. Un profesor es quien mejor te lo confirma.'],
    ],
    videos: [['k5GrdGrxgIM', 'Voz de cabeza, voz de pecho y voz mixta'], ['RYzqz2xK5Kc', 'Descubrí tu voz de pecho, sin lastimarnos'], ['Tn6N3iu1yB4', 'Falsete y voz de cabeza: diferencias'], ['3mwiUCoTiFc', 'Voz mixta en 3 pasos, de Clarysa Fernández'], ['1yn7p9KtJ7Q', '6 ejercicios para encontrar la voz mixta']],
  },
  triadas: {
    titulo: 'Cómo oír una tríada', nota: 'Teoría de 2 minutos',
    partes: [
      ['Tres notas', 'Una tríada es un acorde de tres notas. La fundamental le da el nombre, la tercera le da el color y la quinta la sostiene. En la app las verás como 1, 3 y 5.'],
      ['Mayor o menor', 'Solo cambia la tercera. En el acorde mayor está a 4 semitonos de la fundamental; en el menor, a 3.'],
      ['Disminuido y aumentado', 'Aquí cambia la quinta. En el disminuido baja medio tono y suena apretado. En el aumentado sube medio tono y suena suspendido.'],
      ['Cómo practicar', 'Deja que el acorde termine. Canta por dentro la fundamental, sube a la tercera y luego a la quinta. Recién ahí canta en voz alta.'],
    ],
    videos: [['I9IP7wSIBhk', 'Reconocer terceras mayores y menores'], ['dtxnXemCNMU', 'Tríadas mayores, menores y disminuidas']],
  },
};
function abrirLeccion(id) {
  const l = LECCIONES[id];
  $('le-t').textContent = l.titulo; $('le-n').textContent = l.nota;
  $('le-x').replaceChildren(...l.partes.flatMap(([t, x]) => [el('h2', { textContent: t }), el('p', { textContent: x })]), el('h2', { textContent: 'Videos para ver más' }),
    el('div', { className: 'videos' }, ...l.videos.map(([v, t]) => el('a', { href: `https://www.youtube.com/watch?v=${v}`, target: '_blank', rel: 'noopener' }, icono('play'), el('span', { textContent: t })))),
    el('p', { className: 'bajada', textContent: 'Son de otras personas y se abren en YouTube.' }));
  $('d-leccion').showModal(); $('d-leccion').scrollTop = 0;
}
