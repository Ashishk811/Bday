import generatedMemories from './gallery.generated.json';
import generatedGallery from './gallery-photos.generated.json';
import { galleryTitles } from './galleryWords';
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

type Generated = (typeof generatedMemories)[number];

/** Maps one photograph to its public files. The sizes come from the `npm run photos` commands. */
function publish(item: Generated, index: number, base: string, words: Memory): Photo {
  const srcSet = (format: string) =>
    item.widths.map((w) => `${base}/${item.id}-${w}.${format}?v=${item.version} ${w}w`).join(', ');
  return {
    ...words,
    id: item.id,
    index,
    width: item.width,
    height: item.height,
    src: `${base}/${item.id}.jpg?v=${item.version}`,
    avif: srcSet('avif'),
    webp: srcSet('webp'),
    placeholder: item.placeholder,
  };
}

/** The Memories section: ten photographs from photos/, made by `npm run photos`. */
export const memoryPhotos: Photo[] = generatedMemories.map((item, i) => publish(item, i, '/images/gallery', memories[i]!));

/** The Gallery section: everything in gallery-photos/, made by `npm run photos:gallery`. */
export const galleryPhotos: Photo[] = (generatedGallery as Generated[]).map((item, i, all) =>
  publish(item, i, '/images/gallery-photos', {
    heading: galleryTitles[i] ?? '',
    caption: '',
    alt: `Gallery photograph ${i + 1} of ${all.length}`,
    focus: '50% 40%',
  }),
);

export const albums = { memories: memoryPhotos, gallery: galleryPhotos };
export type Album = keyof typeof albums;
