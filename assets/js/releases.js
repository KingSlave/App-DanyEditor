{
  // Elige, para cada sistema, el lanzamiento más reciente que ya incluye su instalador.
  // Los sistemas pueden publicarse en momentos distintos, por eso no basta con «latest».
  const REPOSITORY = 'KingSlave/App-DanyEditor';
  const RELEASES_API = `https://api.github.com/repos/${REPOSITORY}/releases?per_page=100`;

  const DOWNLOAD_PREFIX = `https://github.com/${REPOSITORY}/releases/download/`.toLowerCase();
  const VERSION = String.raw`(\d+(?:\.\d+)*)`;

  // Para agregar Linux, basta con otra entrada aquí y su bloque en index.html.
  const PLATFORMS = {
    windows: [
      { id: 'x64', pattern: new RegExp(`^DanyEditor_${VERSION}_x64_Setup\\.exe$`, 'i') },
      { id: 'arm64', pattern: new RegExp(`^DanyEditor_${VERSION}_arm64_Setup\\.exe$`, 'i') },
    ],
    mac: [
      { id: 'arm64', pattern: new RegExp(`^DanyEditor_${VERSION}_arm64\\.pkg$`, 'i') },
      { id: 'x64', pattern: new RegExp(`^DanyEditor_${VERSION}_x64\\.pkg$`, 'i') },
    ],
  };

  function compareVersions(a, b) {
    const [x, y] = [a, b].map((v) => v.split('.').map(Number));
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      const diff = (x[i] ?? 0) - (y[i] ?? 0);
      if (diff) return diff;
    }
    return 0;
  }

  function findAsset(releases, pattern) {
    let best = null;
    for (const release of releases) {
      if (!release || release.draft || release.prerelease) continue;
      for (const asset of release.assets ?? []) {
        const match = pattern.exec(asset.name ?? '');
        if (!match || (asset.state && asset.state !== 'uploaded')) continue;
        const url = asset.browser_download_url ?? '';
        if (!url.toLowerCase().startsWith(DOWNLOAD_PREFIX)) continue;
        if (best && compareVersions(match[1], best.version) <= 0) continue;
        best = { version: match[1], url, size: asset.size ?? 0, date: release.published_at ?? null };
      }
    }
    return best;
  }

  /** { windows: { x64: {...}|null, arm64: ... }, mac: { ... } } */
  function pickDownloads(releases) {
    if (!Array.isArray(releases)) throw new TypeError('Respuesta inesperada');
    return Object.fromEntries(
      Object.entries(PLATFORMS).map(([platform, variants]) => [
        platform,
        Object.fromEntries(variants.map(({ id, pattern }) => [id, findAsset(releases, pattern)])),
      ]),
    );
  }

  /** Los teléfonos y tabletas no cuentan: ahí no se puede instalar el editor. */
  function detectPlatform({ userAgent = '', maxTouchPoints = 0 } = {}) {
    if (/android|iphone|ipad|ipod|mobile/i.test(userAgent)) return null;
    if (/windows/i.test(userAgent)) return 'windows';
    if (/macintosh|mac os x/i.test(userAgent)) return maxTouchPoints > 1 ? null : 'mac';
    return null;
  }

  globalThis.DanyReleases = { RELEASES_API, compareVersions, pickDownloads, detectPlatform };
}
