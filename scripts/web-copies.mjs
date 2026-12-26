/** Makes the web-ready sizes of one photograph. Shared by the Memories and the Gallery commands. */
import path from 'node:path';
import sharp from 'sharp';
import { WIDTHS } from './photo-files.mjs';

/** Output has no EXIF/GPS metadata, because Sharp drops it unless told otherwise. */
export async function writeWebCopies(input, id, outputDir) {
  // Bake in the EXIF rotation and shrink once; every size is made from this copy.
  const { data, info } = await sharp(input, { limitInputPixels: false })
    .rotate()
    .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#d3c3f4' })
    .toColourspace('srgb')
    .png({ compressionLevel: 1 })
    .toBuffer({ resolveWithObject: true });

  const widths = [...new Set(WIDTHS.map((w) => Math.min(w, info.width)))];
  for (const width of widths) {
    const sized = sharp(data).resize({ width });
    await sized.clone().avif({ quality: 58, effort: 4 }).toFile(path.join(outputDir, `${id}-${width}.avif`));
    await sized.clone().webp({ quality: 80 }).toFile(path.join(outputDir, `${id}-${width}.webp`));
  }
  await sharp(data)
    .resize({ width: Math.min(1600, info.width) })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(path.join(outputDir, `${id}.jpg`));

  const blur = await sharp(data).resize({ width: 20 }).webp({ quality: 40 }).toBuffer();
  return {
    width: info.width,
    height: info.height,
    widths,
    placeholder: `data:image/webp;base64,${blur.toString('base64')}`,
  };
}
