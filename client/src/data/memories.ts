/**
 * EDIT ME: the words that go with each photograph in the Memories section.
 *
 * One entry per photograph, in the same order as photo-01 ... photo-10.
 *   heading  short title on the memory card
 *   caption  one line under it
 *   alt      what the photograph shows, read aloud to people who cannot see it
 *   focus    which part stays visible when a card crops the photograph,
 *            as "left-right% top-bottom%". Raise a face in the frame with a smaller second number.
 */
export interface Memory {
  heading: string;
  caption: string;
  alt: string;
  focus: string;
}

export const memories: Memory[] = [
  { heading: 'A little light', caption: 'Some moments simply glow.', alt: 'Photograph 1 of 10', focus: '50% 40%' },
  { heading: 'One to keep', caption: 'Worth saving, worth smiling at again.', alt: 'Photograph 2 of 10', focus: '50% 35%' },
  { heading: 'Just as it was', caption: 'Nothing to add. Nothing to change.', alt: 'Photograph 3 of 10', focus: '50% 50%' },
  { heading: 'In full colour', caption: 'Some days bring their own brightness.', alt: 'Photograph 4 of 10', focus: '50% 50%' },
  { heading: 'Hold this one', caption: 'A second, kept for much longer.', alt: 'Photograph 5 of 10', focus: '50% 45%' },
  { heading: 'Quietly special', caption: 'Not every lovely thing is loud.', alt: 'Photograph 6 of 10', focus: '50% 45%' },
  { heading: 'Look again', caption: 'There is always something new to notice.', alt: 'Photograph 7 of 10', focus: '50% 40%' },
  { heading: 'A small joy', caption: 'The kind that stays all day.', alt: 'Photograph 8 of 10', focus: '50% 50%' },
  { heading: 'Still shining', caption: 'Time passes. This does not fade.', alt: 'Photograph 9 of 10', focus: '62% 45%' },
  { heading: 'And many more', caption: 'The next beautiful moment is on its way.', alt: 'Photograph 10 of 10', focus: '50% 50%' },
];
