import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { galleryPhotos, memoryPhotos } from '../data/galleryData';
import { memories } from '../data/memories';
import { constellationLines, wishes } from '../data/wishes';
import { layoutGallery } from '../utils/layoutGallery';

const publicDir = path.resolve(import.meta.dirname, '../../public');

describe('photographs', () => {
  it('has ten memories, each with its own words', () => {
    expect(memoryPhotos).toHaveLength(10);
    expect(memories).toHaveLength(10);
    expect(new Set(memoryPhotos.map((p) => p.src)).size).toBe(10);
  });

  it('has a gallery of its own, with nothing from the memories in it', () => {
    expect(galleryPhotos.length).toBeGreaterThan(0);
    const shared = galleryPhotos.filter((p) => memoryPhotos.some((m) => m.src === p.src || m.placeholder === p.placeholder));
    expect(shared).toEqual([]);
  });

  it('points only to files that exist', () => {
    const urls = [...memoryPhotos, ...galleryPhotos].flatMap((p) => [
      p.src,
      ...`${p.avif}, ${p.webp}`.split(', ').map((entry) => entry.split(' ')[0]!),
    ]);
    const missing = urls.filter((url) => !existsSync(path.join(publicDir, url.split('?')[0]!)));
    expect(missing).toEqual([]);
  });
});

describe('gallery layout', () => {
  const make = (count: number, tall: (i: number) => boolean) =>
    Array.from({ length: count }, (_, id) => (tall(id) ? { width: 900, height: 1200, id } : { width: 1200, height: 800, id }));

  it.each(Array.from({ length: 27 }, (_, i) => i + 1))('places each of %i photographs exactly once', (count) => {
    for (const input of [make(count, () => true), make(count, () => false), make(count, (i) => i % 3 === 0)]) {
      const bands = layoutGallery(input);
      const placed = bands.flatMap((band) => band.items.map((item) => item.photo.id));
      expect(placed.sort((a, b) => a - b)).toEqual(input.map((p) => p.id));
      for (const { areas, columns, items } of bands) {
        const named = new Set(areas.join(' ').split(' ').filter((name) => name !== '.'));
        expect([...named].sort()).toEqual(items.map((item) => item.area));
        expect(areas.every((line) => line.split(' ').length === columns)).toBe(true);
      }
    }
  });

  it('keeps portrait and landscape photographs in bands of their own', () => {
    const bands = layoutGallery(make(20, (i) => i % 2 === 0));
    for (const { items } of bands) expect(new Set(items.map((i) => i.photo.width)).size).toBe(1);
  });
});

describe('constellation', () => {
  it('joins every star', () => {
    expect(new Set(constellationLines.flat()).size).toBe(wishes.length);
  });
});
