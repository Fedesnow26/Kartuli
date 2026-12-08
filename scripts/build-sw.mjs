import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

async function filesUnder(folder) {
  const entries = await readdir(folder, { withFileTypes: true });
  const paths = await Promise.all(entries.map((entry) => {
    const path = join(folder, entry.name);
    return entry.isDirectory() ? filesUnder(path) : path;
  }));
  return paths.flat();
}

const assets = (await filesUnder('dist')).filter((name) => name !== 'dist/sw.js').sort();
const hash = createHash('sha256');
for (const name of assets) hash.update(name).update(await readFile(name));
const worker = await readFile('scripts/service-worker.js', 'utf8');
hash.update(worker);
const script = `const version = ${JSON.stringify(hash.digest('hex').slice(0, 20))};\nconst files = ${JSON.stringify(assets.map((name) => name.slice(5)))};\n${worker}`;
await writeFile('dist/sw.js', script);
console.log(`Generated offline cache for ${assets.length} static files.`);
