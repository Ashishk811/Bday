/**
 * Picks a bento layout that suits the photographs and gives each one the tile
 * closest to its own shape, so faces are cropped as little as possible.
 */
export interface Tile {
  area: string;
  /** Tile width divided by height. */
  ratio: number;
}

export interface BentoLayout {
  areas: string[];
  /** Row height as a share of the column width. */
  row: number;
  tiles: Tile[];
}

function build(areas: string[], row: number): BentoLayout {
  const cells = areas.map((line) => line.split(' '));
  const names = [...new Set(cells.flat())];
  const tiles = names.map((area) => {
    const rows = cells.filter((line) => line.includes(area));
    const columns = rows[0]!.filter((c) => c === area).length;
    return { area, ratio: columns / (rows.length * row) };
  });
  return { areas, row, tiles };
}

const landscape = build(['a a b c', 'a a b d', 'e f f g', 'e h h g', 'i i j j'], 0.82);
const portrait = build(
  ['a a b c', 'a a b c', 'a a d e', 'a a d e', 'f g h h', 'f g h h', 'i j h h', 'i j h h'],
  0.68,
);

export function layoutGallery<T extends { width: number; height: number }>(photos: T[]) {
  const tallCount = photos.filter((p) => p.height > p.width).length;
  const layout = tallCount >= photos.length / 2 ? portrait : landscape;
  const waiting = [...photos];
  const placed = new Map<string, T>();

  // The large opening tile chooses first, then the most unusual shapes. Ordinary tiles suit whatever is left.
  const [opening, ...others] = layout.tiles;
  others.sort((a, b) => Math.abs(Math.log(b.ratio)) - Math.abs(Math.log(a.ratio)));
  for (const tile of [opening!, ...others]) {
    let best = 0;
    const misfit = (p: T) => Math.abs(Math.log(p.width / p.height / tile.ratio));
    waiting.forEach((photo, i) => {
      if (misfit(photo) < misfit(waiting[best]!) - 0.05) best = i;
    });
    const [photo] = waiting.splice(best, 1);
    if (photo) placed.set(tile.area, photo);
  }

  return {
    areas: layout.areas,
    row: layout.row,
    items: layout.tiles.flatMap((tile) => {
      const photo = placed.get(tile.area);
      return photo ? [{ area: tile.area, photo }] : [];
    }),
  };
}
