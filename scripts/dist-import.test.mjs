// dist/index.js が Node でそのまま読み込めること（相対参照の拡張子・ディレクトリ抜けの回帰防止）。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

test('dist/index.js を import できる', async () => {
  const m = await import('../dist/index.js');
  assert.equal(typeof m.IntegrationHeader, 'function');
  assert.equal(typeof m.ProviderPicker, 'function');
});

test('v0.39.0 の小さな道具を dist/index.js から import できる', async () => {
  const m = await import('../dist/index.js');
  for (const name of ['useOutsideDismiss', 'useDebouncedValue', 'useDebouncedCallback', 'saveBlob', 'downloadText', 'ResizableTh', 'useResizableTable', 'columnsMinWidth']) {
    assert.equal(typeof m[name], 'function', name);
  }
  assert.equal(m.FIXED_TABLE_CLASS, 'table-fixed [&_td]:[overflow-wrap:anywhere]');
});

test('integration.css が dist にあり exports と components.css から参照される', () => {
  assert.ok(existsSync(new URL('../dist/styles/integration.css', import.meta.url)));
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.exports['./integration.css'], './dist/styles/integration.css');
  assert.match(readFileSync(new URL('../dist/styles/components.css', import.meta.url), 'utf8'), /@import '\.\/integration\.css'/);
  assert.match(readFileSync(new URL('../dist/styles/integration.css', import.meta.url), 'utf8'), /\.sb-int-tile--bad/);
});

test('suzy.css が dist にあり exports と components.css から参照される', () => {
  assert.ok(existsSync(new URL('../dist/styles/suzy.css', import.meta.url)));
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.exports['./suzy.css'], './dist/styles/suzy.css');
  const components = readFileSync(new URL('../dist/styles/components.css', import.meta.url), 'utf8');
  assert.match(components, /@import '\.\/suzy\.css'/);
  // 二重に持たない（直しが片方に漏れるのを防ぐ）
  assert.doesNotMatch(components, /\.suzy-launcher\s*\{/);
  assert.match(readFileSync(new URL('../dist/styles/suzy.css', import.meta.url), 'utf8'), /\.suzy-launcher\s*\{/);
});

test('v0.47.0 のエラーの画面を dist/index.js から import でき、error-screen.css が exports と components.css から参照される', async () => {
  const m = await import('../dist/index.js');
  for (const name of ['ErrorScreen', 'FallingDigits', 'adminContact', 'supportContact']) assert.equal(typeof m[name], 'function', name);
  assert.ok(existsSync(new URL('../dist/styles/error-screen.css', import.meta.url)));
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.exports['./error-screen.css'], './dist/styles/error-screen.css');
  assert.match(readFileSync(new URL('../dist/styles/components.css', import.meta.url), 'utf8'), /@import '\.\/error-screen\.css'/);
  assert.equal(readFileSync(new URL('../dist/components/error-screen/FallingDigits.js', import.meta.url), 'utf8').split('\n', 1)[0], '"use client";');
});

test('v0.40.0 のワードマークを dist/index.js から import でき、wordmark.css が exports と components.css から参照される', async () => {
  const m = await import('../dist/index.js');
  for (const name of ['ScrollWordmark', 'WordmarkFoot', 'scrollWordmarkProgress']) {
    assert.equal(typeof m[name], 'function', name);
  }
  assert.ok(existsSync(new URL('../dist/styles/wordmark.css', import.meta.url)));
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.exports['./wordmark.css'], './dist/styles/wordmark.css');
  assert.match(readFileSync(new URL('../dist/styles/components.css', import.meta.url), 'utf8'), /@import '\.\/wordmark\.css'/);
  assert.equal(readFileSync(new URL('../dist/components/ScrollWordmark.js', import.meta.url), 'utf8').split('\n', 1)[0], '"use client";');
});
