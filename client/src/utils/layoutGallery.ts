/**
 * Arranges any number of photographs into bands of five: one large tile and four small ones.
 * Every tile in a band has the same shape, taken from the photographs in it, so faces are
 * cropped as little as possible. Portrait and landscape photographs get bands of their own.
 */
export interface Band<T> {
  areas: string[];
  columns: number;
  /** Row height as a share of the column width. */
  row: number;
  items: Array<{ area: string; photo: T; large: boolean }>;
}

const NAMES = ['a', 'b', 'c', 'd', 'e'];
/** The large tile (a) moves from side to side, so the page does not look like a table. */
const FULL = [
  ['a a b c', 'a a d e'],
  ['b c a a', 'd e a a'],
  ['b a a c', 'd a a e'],
];
/** What is left after the last full band. */
const REST: Record<number, string[]> = {
  1: ['. a a .', '. a a .'],
  2: ['a a b b', 'a a b b'],
  3: ['a b c'],
  4: ['a b c d'],
};

const inFives = <T>(list: T[]) => Array.from({ length: Math.ceil(list.length / 5) }, (_, i) => list.slice(i * 5, i * 5 + 5));

export function layoutGallery<T extends { width: number; height: number }>(photos: T[]): Band<T>[] {
  const tall = photos.filter((p) => p.height > p.width);
  const wide = photos.filter((p) => p.height <= p.width);
  const whole = (list: T[]) => list.length - (list.length % 5);
  const order = (list: T[]) => photos.indexOf(list[0]!);

  const full = [...inFives(tall.slice(0, whole(tall))), ...inFives(wide.slice(0, whole(wide)))].sort((a, b) => order(a) - order(b));
  const rest = inFives([...tall.slice(whole(tall)), ...wide.slice(whole(wide))]);

  return [...full, ...rest].map((group, i) => {
    const shapes = group.map((p) => p.width / p.height).sort((a, b) => a - b);
    const shape = Math.min(1.5, Math.max(0.72, shapes[Math.floor(shapes.length / 2)]!));
    const areas = REST[group.length] ?? FULL[i % FULL.length]!;
    return {
      areas,
      columns: areas[0]!.split(' ').length,
      row: 1 / shape,
      items: group.map((photo, n) => ({ area: NAMES[n]!, photo, large: areas.join(' ').split(' ').filter((c) => c === NAMES[n]).length > 1 })),
    };
  });
}
