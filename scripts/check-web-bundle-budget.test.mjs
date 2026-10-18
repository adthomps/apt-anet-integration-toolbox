import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename, resolve } from 'node:path';
import { initialJsFiles, measureInitialJs, assertBudget } from './check-web-bundle-budget.mjs';

test('counts the static closure once across shared imports and cycles, excluding lazy chunks', () => {
  const manifest = { entry: { isEntry: true, file: 'entry.js', imports: ['a', 'b'], dynamicImports: ['lazy'] }, a: { file: 'a.js', imports: ['shared'] }, b: { file: 'b.js', imports: ['shared'] }, shared: { file: 'shared.js', imports: ['entry'] }, lazy: { file: 'lazy.js' } };
  assert.deepEqual(initialJsFiles(manifest), ['a.js', 'b.js', 'entry.js', 'shared.js']);
});
test('rejects an absent entry and missing static imports', () => {
  assert.throws(() => initialJsFiles({}), /no entry/);
  assert.throws(() => initialJsFiles({ e: { isEntry: true, file: 'e.js', imports: ['missing'] } }), /Missing manifest/);
});
test('measures real bytes and fails either raw or gzip limit', () => {
  const dir = mkdtempSync(join(tmpdir(), 'anet-budget-'));
  try {
    writeFileSync(join(dir, 'entry.js'), 'const value = "test";');
    const result = measureInitialJs(dir, { e: { isEntry: true, file: 'entry.js' } });
    assert.equal(result.rawBytes, 21);
    assert.ok(result.gzipBytes > 0);
    assertBudget(result, { rawBytes: 100, gzipBytes: 100 });
    assert.throws(() => assertBudget(result, { rawBytes: 1, gzipBytes: 100 }), /rawBytes/);
    assert.throws(() => assertBudget(result, { rawBytes: 100, gzipBytes: 1 }), /gzipBytes/);
    assert.throws(() => measureInitialJs(dir, { e: { isEntry: true, file: '../outside.js' } }), /escapes/);
  } finally {
    assert.equal(dirname(resolve(dir)), resolve(tmpdir()));
    assert.ok(basename(dir).startsWith('anet-budget-'));
    rmSync(dir, { recursive: true, force: true });
  }
});
