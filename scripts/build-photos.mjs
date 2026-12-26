/**
 * The MEMORIES section. Turns the ten originals in photos/ into web-ready files.
 * The Gallery section has its own folder and command: see build-gallery.mjs.
 * Originals are only read, never changed and never published.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { MANIFEST, OUTPUT_DIR, findSourcePhotos } from './photo-files.mjs';
import { writeWebCopies } from './web-copies.mjs';

const { found, problems } = await findSourcePhotos();
if (problems.length) {
  console.error('Cannot build the memories:\n' + problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}

await mkdir(OUTPUT_DIR, { recursive: true });
for (const file of await readdir(OUTPUT_DIR)) {
  if (file.startsWith('photo-')) await rm(path.join(OUTPUT_DIR, file));
}

const manifest = [];
for (const { id, file } of found) {
  const input = await readFile(file);
  const version = createHash('sha256').update(input).digest('hex').slice(0, 8);
  const copies = await writeWebCopies(input, id, OUTPUT_DIR);
  manifest.push({ id, version, ...copies });
  console.log(`${id}  ${copies.width}x${copies.height}  from ${path.basename(file)}`);
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`\nDone. ${manifest.length} photographs are ready.`);
