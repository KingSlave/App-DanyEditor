{
  const { RELEASES_API, pickDownloads, detectPlatform } = globalThis.DanyReleases;

  // GitHub limita las consultas por dirección de red y un salón completo comparte una sola.
  // Se guarda la última respuesta y se reutiliza durante unos minutos.
  const CACHE_KEY = 'dany-editor:descargas';
  const CACHE_TIME = 10 * 60 * 1000;
  const TIMEOUT = 8000;
  const NAMES = { windows: 'Windows', mac: 'Mac' };
  const own = detectPlatform(navigator);

  function readCache() {
    try {
      const saved = JSON.parse(localStorage.getItem(CACHE_KEY));
      return saved?.downloads?.windows && saved.downloads.mac ? saved : null;
    } catch {
      return null;
    }
  }

  function writeCache(downloads) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), downloads }));
    } catch {
      // Sin almacenamiento, solo se vuelve a consultar en la próxima visita.
    }
  }

  async function loadDownloads() {
    const cached = readCache();
    if (cached && Date.now() - cached.time < CACHE_TIME) return cached.downloads;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), TIMEOUT);
    try {
      const response = await fetch(RELEASES_API, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: abort.signal,
      });
      if (!response.ok) throw new Error(`Estado ${response.status}`);
      const downloads = pickDownloads(await response.json());
      writeCache(downloads);
      return downloads;
    } catch (error) {
      if (cached) return cached.downloads;
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  function describe({ version, size, date }) {
    const parts = [`Versión ${version}`];
    if (size) parts.push(`${(size / 1e6).toLocaleString('es-MX', { maximumFractionDigits: 1 })} MB`);
    if (date) {
      parts.push(new Date(date).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }));
    }
    return parts.join(' · ');
  }

  function render(downloads) {
    let ready = false;
    for (const [platform, variants] of Object.entries(downloads)) {
      const box = document.querySelector(`[data-platform="${platform}"]`);
      let any = false;
      for (const [variant, file] of Object.entries(variants)) {
        const link = box.querySelector(`[data-variant="${variant}"]`);
        link.hidden = !file;
        if (!file) continue;
        link.href = file.url;
        if (!any) box.querySelector('[data-info]').textContent = describe(file);
        any = true;
      }
      box.querySelector('[data-soon]').hidden = any;
      ready ||= any;
    }

    // El navegador no distingue el procesador de una Mac: el botón ofrece el principal y lo aclara.
    const file = own && Object.values(downloads[own])[0];
    const main = document.querySelector('[data-main-download]');
    const note = document.querySelector('[data-main-note]');
    if (file) {
      main.href = file.url;
      main.textContent = `Descargar para ${NAMES[own]}`;
      note.textContent = own === 'mac' ? `Para procesador Apple. ${describe(file)}` : describe(file);
    } else if (ready) {
      const list = Object.keys(downloads).filter((p) => Object.values(downloads[p]).some(Boolean));
      note.textContent = `Disponible para ${list.map((p) => NAMES[p]).join(' y ')}.`;
    }
  }

  async function start() {
    const error = document.querySelector('[data-error]');
    error.hidden = true;
    try {
      render(await loadDownloads());
    } catch {
      error.hidden = false;
    }
  }

  if (own) document.querySelector(`[data-platform="${own}"] [data-own]`).hidden = false;
  document.querySelector('[data-retry]').addEventListener('click', start);
  start();
}
