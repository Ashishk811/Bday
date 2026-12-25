/** Runs before every build so a missing photograph stops the build instead of reaching the site. */
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { MANIFEST, OUTPUT_DIR, PHOTO_COUNT, photoId } from './photo-files.mjs';

const manifest = JSON.parse(await readFile(MANIFEST, 'utf8').catch(() => '[]'));
const problems = [];

for (let n = 1; n <= PHOTO_COUNT; n += 1) {
  const id = photoId(n);
  const entry = manifest.find((p) => p.id === id);
  if (!entry) {
    problems.push(`${id} is not in the gallery data`);
    continue;
  }
  const files = [`${id}.jpg`, ...entry.widths.flatMap((w) => [`${id}-${w}.avif`, `${id}-${w}.webp`])];
  for (const file of files) {
    await access(path.join(OUTPUT_DIR, file)).catch(() => problems.push(`${file} is missing`));
  }
}

if (problems.length) {
  console.error('Photograph check failed:\n' + problems.map((p) => `  - ${p}`).join('\n'));
  console.error('\nPut photo-01 to photo-10 in the photos/ folder, then run: npm run photos');
  process.exit(1);
}
console.log(`Photograph check passed: all ${PHOTO_COUNT} are in place.`);
