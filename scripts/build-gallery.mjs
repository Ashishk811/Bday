/**
 * The GALLERY section. Turns every photograph in gallery-photos/ into web-ready files.
 * File names do not matter and there can be any number of them. They appear in the order of their names.
 * The Memories section is never touched. Originals are only read, never changed and never published.
 */
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { GALLERY_MANIFEST, GALLERY_OUTPUT_DIR, findGalleryPhotos, webFiles } from './photo-files.mjs';
import { writeWebCopies } from './web-copies.mjs';

const { found, problems } = await findGalleryPhotos();
if (problems.length) {
  console.error('Cannot build the gallery:\n' + problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}

await mkdir(GALLERY_OUTPUT_DIR, { recursive: true });
const before = JSON.parse(await readFile(GALLERY_MANIFEST, 'utf8').catch(() => '[]'));
const isReady = (entry) =>
  Promise.all(webFiles(entry).map((file) => access(path.join(GALLERY_OUTPUT_DIR, file)))).then(
    () => true,
    () => false,
  );

const manifest = [];
const failed = [];
for (const file of found) {
  const name = path.basename(file);
  const input = await readFile(file);
  const version = createHash('sha256').update(input).digest('hex').slice(0, 8);
  // Named after the content, so a replaced photograph never shows an old copy from the browser's cache.
  const id = `gallery-${version}`;
  if (manifest.some((entry) => entry.id === id)) {
    console.log(`skipped    ${name} is an exact copy of another photograph`);
    continue;
  }
  const known = before.find((entry) => entry.id === id);
  if (known && (await isReady(known))) {
    manifest.push(known);
    console.log(`unchanged  ${name}`);
    continue;
  }
  try {
    manifest.push({ id, version, ...(await writeWebCopies(input, id, GALLERY_OUTPUT_DIR)) });
    console.log(`added      ${name}`);
  } catch (error) {
    failed.push(`${name} could not be read as a photograph (${error.message.split('\n')[0]})`);
  }
}

if (failed.length) {
  console.error('\nThe gallery was not changed:\n' + failed.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}

await writeFile(GALLERY_MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
const wanted = new Set(manifest.flatMap(webFiles));
for (const file of await readdir(GALLERY_OUTPUT_DIR)) {
  if (file.startsWith('gallery-') && !wanted.has(file)) await rm(path.join(GALLERY_OUTPUT_DIR, file));
}
console.log(`\nDone. ${manifest.length} photographs are in the gallery.`);
