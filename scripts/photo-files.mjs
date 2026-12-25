import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCE_DIR = path.join(ROOT, 'photos');
export const OUTPUT_DIR = path.join(ROOT, 'client/public/images/gallery');
export const MANIFEST = path.join(ROOT, 'client/src/data/gallery.generated.json');
export const PHOTO_COUNT = 10;
export const WIDTHS = [480, 960, 1600];

const SUPPORTED = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff']);

export const photoId = (n) => `photo-${String(n).padStart(2, '0')}`;

/** Finds photo-01 ... photo-10 and explains precisely what is missing or unusable. */
export async function findSourcePhotos() {
  const files = await readdir(SOURCE_DIR).catch(() => []);
  const found = [];
  const problems = [];

  for (let n = 1; n <= PHOTO_COUNT; n += 1) {
    const id = photoId(n);
    const matches = files.filter((f) => path.parse(f).name.toLowerCase() === id);
    const usable = matches.filter((f) => SUPPORTED.has(path.extname(f).toLowerCase()));

    if (usable.length === 1) found.push({ id, file: path.join(SOURCE_DIR, usable[0]) });
    else if (usable.length > 1) problems.push(`${id}: more than one file (${usable.join(', ')}). Keep one.`);
    else if (matches.length) problems.push(`${id}: ${matches[0]} is not a supported format. Export it as JPG (iPhone HEIC files need this).`);
    else problems.push(`${id}: missing from the photos/ folder.`);
  }
  return { found, problems };
}
