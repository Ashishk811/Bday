import type Lenis from 'lenis';
import type { SectionId } from '../data/sections';

let lenis: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

/** Holds the page still behind the intro and the photo viewer. */
export function lockScroll() {
  lenis?.stop();
  document.documentElement.classList.add('scroll-locked');
  return () => {
    lenis?.start();
    document.documentElement.classList.remove('scroll-locked');
  };
}

export function scrollToSection(id: SectionId, instant = false) {
  const target = document.getElementById(id);
  if (!target) return;
  if (lenis && !instant) lenis.scrollTo(target, { duration: 1.4 });
  else target.scrollIntoView({ behavior: instant ? 'instant' : 'smooth' });
  // Keyboard and screen-reader users continue from the section they asked for.
  target.focus({ preventScroll: true });
}
