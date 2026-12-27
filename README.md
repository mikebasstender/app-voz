# Voice Training
Al principio se llamó "Segunda voz". Las claves internas `segunda-voz` (`js/datos.js`, `preparar.js`) no se cambian: si se renombran, se pierden los perfiles y canciones ya guardados.
App web sin servidor ni instalación: se abre `index.html` desde cualquier alojamiento estático con https (el micrófono lo exige).
- `js/musica.js`: ejercicios y evaluación. `js/tono.js`: detección de la nota. `js/audio.js`: micrófono, piano y voz cantada. `js/voces.js`: qué demostraciones hay. `js/motor.js`: pistas a la vez, velocidad y tono. `js/linea.js`: melodía y frases de una canción. `js/alinear.js`: alinea las pistas con el preconteo. `js/datos.js`: todo lo que se guarda (cambiar aquí para usar cuentas). `js/lecciones.js`: teoría y videos. `js/dibujo.js`, `js/practica.js`, `js/canciones.js`, `js/app.js`: pantallas.
- Pruebas: `node pruebas/prueba.js`, `node pruebas/prueba-canciones.js`, `node pruebas/prueba-alinear.js` y `node pruebas/navegador.js <ejercicios|voces|canciones|pantallas|rango|congelado> <carpeta>` (necesita Playwright).
- `audio/piano/`: Salamander Grand Piano, de Alexander Holm, CC BY 3.0 (conservar el crédito en Perfil). Prueba de sonido: `node pruebas/navegador.js piano <carpeta>`.
- `audio/voz/`: demostraciones cantadas por CHiAKi (DiffSinger) v1.8.3, de https://chiaki.ch, hechas con `pruebas/voces/`. Sus condiciones permiten usar lo que canta con crédito (conservarlo en Perfil), pero no redistribuir la voz: no subir aquí sus modelos. `js/voces.js` lo escribe `cortar.py`. El trino de labios es un efecto sobre una «u». Si cambia el patrón, el pulso o las sílabas de un ejercicio, hay que volver a grabarlo. Prueba: `node pruebas/navegador.js muestra <carpeta>`.
- **Antes de subir un cambio: `node preparar.js`.** Actualiza `sw.js`, que guarda la app en cada aparato para abrir sin internet. Sin ese paso, quien ya la tenga seguirá viendo la versión anterior.
- `node pruebas/transiciones.js <carpeta>` prueba las transiciones entre pantallas (están al final de `css/estilo.css`).
- `js/instalar.js`: pantalla de inicio del iPhone y pantalla encendida. `node pruebas/sin-internet.js <carpeta>` prueba la app en una subcarpeta y sin conexión.
- Los perfiles y las canciones se guardan solo en el aparato de cada persona; nunca se suben. No agregar canciones a este repositorio.
- `fuentes/`: Figtree y Gabarito, con licencia SIL OFL 1.1.
