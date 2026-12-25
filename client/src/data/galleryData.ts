import generated from './gallery.generated.json';
import { memories, type Memory } from './memories';

export interface Photo extends Memory {
  id: string;
  index: number;
  width: number;
  height: number;
  /** JPG that every browser can open. */
  src: string;
  avif: string;
  webp: string;
  placeholder: string;
}

const base = '/images/gallery';

/** Maps every photograph to its public files. The sizes come from `npm run photos`. */
export const photos: Photo[] = generated.map((item, index) => {
  const srcSet = (format: string) =>
    item.widths.map((w) => `${base}/${item.id}-${w}.${format}?v=${item.version} ${w}w`).join(', ');
  return {
    ...memories[index]!,
    id: item.id,
    index,
    width: item.width,
    height: item.height,
    src: `${base}/${item.id}.jpg?v=${item.version}`,
    avif: srcSet('avif'),
    webp: srcSet('webp'),
    placeholder: item.placeholder,
  };
});
