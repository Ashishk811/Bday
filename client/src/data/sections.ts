export const sections = [
  { id: 'home', label: 'Home' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'memories', label: 'Memories' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'note', label: 'Birthday Note' },
  { id: 'games', label: 'Games' },
  { id: 'surprise', label: 'Surprise' },
] as const;

export type SectionId = (typeof sections)[number]['id'];
