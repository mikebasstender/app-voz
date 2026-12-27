// Lo que hace falta para usarla como app propia: abrir sin internet, invitar a ponerla en la
// pantalla de inicio y no dejar que la pantalla se apague mientras suena o escucha.
(() => {
  const dentroDeClaude = !!window.claude, puesta = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (!dentroDeClaude && 'serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});

  // El iPad se presenta como Mac, pero tiene pantalla táctil.
  const deApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (deApple && !puesta && !dentroDeClaude) aviso('vo-instalar', 'Para usarla como app: toca Compartir y luego «Agregar a inicio». Ábrela desde ese icono antes de crear tu perfil, porque lo que guardes aquí en el navegador no pasa solo a la app.');

  let luz = null, pidiendo = false;
  setInterval(async () => {
    const hace = !document.hidden && (F.on || !!(C.f && C.suena));
    if (hace && !luz && !pidiendo && navigator.wakeLock) {
      pidiendo = true;
      try { luz = await navigator.wakeLock.request('screen'); luz.addEventListener('release', () => { luz = null; }); } catch {}
      pidiendo = false;
    } else if (!hace && luz) { luz.release().catch(() => {}); luz = null; }
  }, 2000);
})();
