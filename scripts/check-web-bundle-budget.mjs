import { readFileSync } from 'node:fs';
import { resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

export function initialJsFiles(manifest) {
  const entries = Object.keys(manifest).filter(key => manifest[key].isEntry);
  if (!entries.length) throw new Error('Build manifest has no entry points.');
  const visited = new Set(), files = new Set();
  function visit(key) {
    if (visited.has(key)) return;
    const node = manifest[key];
    if (!node) throw new Error(`Missing manifest import: ${key}`);
    visited.add(key);
    if (node.file.endsWith('.js')) files.add(node.file);
    for (const dependency of node.imports ?? []) visit(dependency);
    // dynamicImports are deliberately excluded: they are fetched on demand.
  }
  entries.forEach(visit);
  return [...files].sort();
}

export function measureInitialJs(dist, manifest) {
  const root = resolve(dist);
  const files = initialJsFiles(manifest).map(file => {
    const path = resolve(root, file), fromRoot = relative(root, path);
    if (fromRoot.startsWith('..') || isAbsolute(fromRoot)) throw new Error(`Asset escapes build directory: ${file}`);
    const buffer = readFileSync(path);
    return { file, rawBytes: buffer.length, gzipBytes: gzipSync(buffer).length };
  });
  return { files, rawBytes: files.reduce((sum, file) => sum + file.rawBytes, 0), gzipBytes: files.reduce((sum, file) => sum + file.gzipBytes, 0) };
}

export function assertBudget(measurement, budget) {
  for (const key of ['rawBytes', 'gzipBytes']) {
    if (!Number.isFinite(budget[key]) || budget[key] <= 0) throw new Error(`Invalid ${key} budget`);
    if (measurement[key] > budget[key]) throw new Error(`Initial JS ${key}: ${measurement[key]} exceeds ${budget[key]}`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
    const dist = resolve(root, 'apps/web/dist');
    const manifest = JSON.parse(readFileSync(resolve(dist, '.vite/manifest.json'), 'utf8'));
    const budget = JSON.parse(readFileSync(resolve(root, 'scripts/web-bundle-budget.json'), 'utf8'));
    const measurement = measureInitialJs(dist, manifest);
    console.log(JSON.stringify({ initialJs: measurement, budget }, null, 2));
    assertBudget(measurement, budget);
    console.log('Initial JS budget: PASS (static import closure; dynamic chunks excluded)');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
