/** Runs before every build so a missing photograph stops the build instead of reaching the site. */
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { GALLERY_MANIFEST, GALLERY_OUTPUT_DIR, MANIFEST, OUTPUT_DIR, PHOTO_COUNT, photoId, webFiles } from './photo-files.mjs';

const read = async (file) => JSON.parse(await readFile(file, 'utf8').catch(() => '[]'));
const manifest = await read(MANIFEST);
const gallery = await read(GALLERY_MANIFEST);
const problems = [];
const galleryProblems = [];

for (let n = 1; n <= PHOTO_COUNT; n += 1) {
  const id = photoId(n);
  const entry = manifest.find((p) => p.id === id);
  if (!entry) {
    problems.push(`${id} is not in the memories data`);
    continue;
  }
  for (const file of webFiles(entry)) {
    await access(path.join(OUTPUT_DIR, file)).catch(() => problems.push(`${file} is missing`));
  }
}

if (!gallery.length) galleryProblems.push('the gallery has no photographs');
for (const file of gallery.flatMap(webFiles)) {
  await access(path.join(GALLERY_OUTPUT_DIR, file)).catch(() => galleryProblems.push(`${file} is missing`));
}

if (problems.length) {
  console.error('Memories check failed:\n' + problems.map((p) => `  - ${p}`).join('\n'));
  console.error('\nPut photo-01 to photo-10 in the photos/ folder, then run: npm run photos');
}
if (galleryProblems.length) {
  console.error('Gallery check failed:\n' + galleryProblems.map((p) => `  - ${p}`).join('\n'));
  console.error('\nPut your photographs in the gallery-photos/ folder, then run: npm run photos:gallery');
}
if (problems.length || galleryProblems.length) process.exit(1);
console.log(`Photograph check passed: ${PHOTO_COUNT} memories and ${gallery.length} gallery photographs are in place.`);
