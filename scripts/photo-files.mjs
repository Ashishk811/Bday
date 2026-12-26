import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The Memories section: exactly ten, named photo-01 to photo-10. */
export const SOURCE_DIR = path.join(ROOT, 'photos');
export const OUTPUT_DIR = path.join(ROOT, 'client/public/images/gallery');
export const MANIFEST = path.join(ROOT, 'client/src/data/gallery.generated.json');
export const PHOTO_COUNT = 10;

/** The Gallery section: any number, any names. */
export const GALLERY_SOURCE_DIR = path.join(ROOT, 'gallery-photos');
export const GALLERY_OUTPUT_DIR = path.join(ROOT, 'client/public/images/gallery-photos');
export const GALLERY_MANIFEST = path.join(ROOT, 'client/src/data/gallery-photos.generated.json');

export const WIDTHS = [480, 960, 1600];

const SUPPORTED = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff']);

/** Every published file that belongs to one photograph. */
export const webFiles = ({ id, widths }) => [`${id}.jpg`, ...widths.flatMap((w) => [`${id}-${w}.avif`, `${id}-${w}.webp`])];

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

/** Finds every photograph in gallery-photos/, whatever it is called, in the order of the names. */
export async function findGalleryPhotos() {
  const files = (await readdir(GALLERY_SOURCE_DIR).catch(() => []))
    .filter((f) => !f.startsWith('.'))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' }));
  const usable = files.filter((f) => SUPPORTED.has(path.extname(f).toLowerCase()));
  const problems = files
    .filter((f) => /\.(heic|heif)$/i.test(f))
    .map((f) => `${f} is an iPhone HEIC file. Export it as JPG first.`);
  if (!files.length) problems.push('the gallery-photos/ folder is missing or empty.');
  else if (!usable.length && !problems.length) problems.push('there is no JPG, JPEG, PNG, WebP, AVIF or TIFF file in gallery-photos/.');
  return { found: usable.map((f) => path.join(GALLERY_SOURCE_DIR, f)), problems };
}
