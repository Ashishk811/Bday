/**
 * EDIT ME: ten wishes, one behind each star. Together the stars draw the letter R.
 * x and y are positions in the constellation, from 0 to 100.
 */
export const wishes = [
  { x: 24, y: 92, text: 'May happiness find you on ordinary days too.' },
  { x: 27, y: 51, text: 'May your smile come easily and stay late.' },
  { x: 23, y: 9, text: 'May your biggest dream take one real step this year.' },
  { x: 51, y: 6, text: 'May your hard work be seen, and be worth it.' },
  { x: 72, y: 17, text: 'May you always have a reason to look up.' },
  { x: 71, y: 37, text: 'May good people stay close to you.' },
  { x: 52, y: 49, text: 'May you be as kind to yourself as you are to others.' },
  { x: 61, y: 64, text: 'May rest come without guilt and mornings without hurry.' },
  { x: 67, y: 79, text: 'May courage arrive exactly when you need it.' },
  { x: 80, y: 93, text: 'May the year ahead be your brightest one yet.' },
];

/** Which stars are joined, by position in the list above. */
export const constellationLines: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1], [6, 7], [7, 8], [8, 9],
];
