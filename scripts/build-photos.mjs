/**
 * Turns the ten originals in photos/ into web-ready files.
 * Originals are only read, never changed and never published.
 * Output has no EXIF/GPS metadata, because Sharp drops it unless told otherwise.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { MANIFEST, OUTPUT_DIR, WIDTHS, findSourcePhotos } from './photo-files.mjs';

const { found, problems } = await findSourcePhotos();
if (problems.length) {
  console.error('Cannot build the gallery:\n' + problems.map((p) => `  - ${p}`).join('\n'));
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

  // Bake in the EXIF rotation and shrink once; every size is made from this copy.
  const { data, info } = await sharp(input, { limitInputPixels: false })
    .rotate()
    .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#241533' })
    .toColourspace('srgb')
    .png({ compressionLevel: 1 })
    .toBuffer({ resolveWithObject: true });

  const widths = [...new Set(WIDTHS.map((w) => Math.min(w, info.width)))];
  for (const width of widths) {
    const sized = sharp(data).resize({ width });
    await sized.clone().avif({ quality: 58, effort: 4 }).toFile(path.join(OUTPUT_DIR, `${id}-${width}.avif`));
    await sized.clone().webp({ quality: 80 }).toFile(path.join(OUTPUT_DIR, `${id}-${width}.webp`));
  }
  await sharp(data)
    .resize({ width: Math.min(1600, info.width) })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(path.join(OUTPUT_DIR, `${id}.jpg`));

  const blur = await sharp(data).resize({ width: 20 }).webp({ quality: 40 }).toBuffer();
  manifest.push({
    id,
    version,
    width: info.width,
    height: info.height,
    widths,
    placeholder: `data:image/webp;base64,${blur.toString('base64')}`,
  });
  console.log(`${id}  ${info.width}x${info.height}  from ${path.basename(file)}`);
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`\nDone. ${manifest.length} photographs are ready.`);
