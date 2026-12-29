import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/js/releases.js';

const { compareVersions, detectPlatform, pickDownloads } = globalThis.DanyReleases;

const asset = (tag, name, extra = {}) => ({
  name, size: 1000, state: 'uploaded',
  browser_download_url: `https://github.com/KingSlave/App-DanyEditor/releases/download/${tag}/${name}`, ...extra,
});
const release = (v, names, extra = {}) => ({
  tag_name: `v${v}`, draft: false, prerelease: false, published_at: '2026-12-01T00:00:00Z',
  assets: names.map((n) => (typeof n === 'string' ? asset(`v${v}`, n) : n)), ...extra,
});
const mac = (v) => `DanyEditor_${v}_arm64.pkg`;
const win = (v) => `DanyEditor_${v}_x64_Setup.exe`;

test('sin lanzamientos no hay descargas', () => {
  const d = pickDownloads([]);
  assert.equal(d.mac.arm64, null);
  assert.equal(d.windows.x64, null);
});
test('un solo sistema publicado no activa el otro', () => {
  const d = pickDownloads([release('0.1.0', [mac('0.1.0')])]);
  assert.equal(d.mac.arm64.version, '0.1.0');
  assert.equal(d.windows.x64, null);
});
test('cada sistema usa su propia versión más reciente', () => {
  const d = pickDownloads([release('0.10.0', [mac('0.10.0')]), release('0.9.0', [mac('0.9.0'), win('0.9.0')])]);
  assert.equal(d.mac.arm64.version, '0.10.0');
  assert.equal(d.windows.x64.version, '0.9.0');
});
test('ignora borradores, versiones de prueba, archivos incompletos y de actualización', () => {
  const d = pickDownloads([
    release('3.0.0', [win('3.0.0')], { draft: true }),
    release('2.0.0', [win('2.0.0')], { prerelease: true }),
    release('1.5.0', [asset('v1.5.0', win('1.5.0'), { state: 'starter' })]),
    release('1.4.0', ['com.danyeditor.app-1.4.0-full.nupkg', 'releases.win.json', 'DanyEditor_x64.AppImage']),
    release('1.0.0', [win('1.0.0')]),
  ]);
  assert.equal(d.windows.x64.version, '1.0.0');
  assert.equal(d.mac.arm64, null);
});
test('rechaza enlaces ajenos al repositorio y respuestas inesperadas', () => {
  const d = pickDownloads([release('1.0.0', [asset('v1.0.0', win('1.0.0'), { browser_download_url: 'https://example.com/x.exe' })])]);
  assert.equal(d.windows.x64, null);
  assert.throws(() => pickDownloads({ message: 'rate limit' }));
});
test('compara versiones por número', () => {
  assert.ok(compareVersions('0.10.0', '0.9.9') > 0);
  assert.equal(compareVersions('1.0', '1.0.0'), 0);
});
test('reconoce el equipo del visitante', () => {
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }), 'windows');
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' }), 'mac');
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', maxTouchPoints: 5 }), null);
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' }), null);
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64)' }), null);
});
