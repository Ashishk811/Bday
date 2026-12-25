import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { photos } from '../data/galleryData';
import { memories } from '../data/memories';
import { constellationLines, wishes } from '../data/wishes';
import { layoutGallery } from '../utils/layoutGallery';

const publicDir = path.resolve(import.meta.dirname, '../../public');

describe('photographs', () => {
  it('has ten, each with its own words', () => {
    expect(photos).toHaveLength(10);
    expect(memories).toHaveLength(10);
    expect(new Set(photos.map((p) => p.src)).size).toBe(10);
  });

  it('points only to files that exist', () => {
    const urls = photos.flatMap((p) => [p.src, ...`${p.avif}, ${p.webp}`.split(', ').map((entry) => entry.split(' ')[0]!)]);
    const missing = urls.filter((url) => !existsSync(path.join(publicDir, url.split('?')[0]!)));
    expect(missing).toEqual([]);
  });
});

describe('bento layout', () => {
  const shape = (width: number, height: number, id: number) => ({ width, height, id });

  it.each([
    ['landscape', Array.from({ length: 10 }, (_, i) => shape(1600, 900, i))],
    ['portrait', Array.from({ length: 10 }, (_, i) => shape(900, 1200, i))],
    ['mixed', Array.from({ length: 10 }, (_, i) => (i % 3 ? shape(1600, 1000, i) : shape(900, 1300, i)))],
  ])('places every %s photograph exactly once', (_, input) => {
    const { items } = layoutGallery(input);
    expect(items.map((i) => i.photo.id).sort()).toEqual(input.map((p) => p.id).sort());
    expect(new Set(items.map((i) => i.area)).size).toBe(10);
  });

  it('gives tall tiles to tall photographs', () => {
    const input = Array.from({ length: 10 }, (_, i) => ([4, 6, 8].includes(i) ? shape(900, 1500, i) : shape(1600, 900, i)));
    const tall = layoutGallery(input).items.filter((i) => ['b', 'e', 'g'].includes(i.area));
    expect(tall.map((i) => i.photo.id).sort()).toEqual([4, 6, 8]);
  });
});

describe('constellation', () => {
  it('joins every star', () => {
    expect(new Set(constellationLines.flat()).size).toBe(wishes.length);
  });
});
