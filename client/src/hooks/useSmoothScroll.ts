import Lenis from 'lenis';
import { useEffect } from 'react';
import { setLenis } from '../services/scrollService';

/** Eased wheel scrolling on computers. Phones keep their own native scrolling, which is already smooth. */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12 });
    if (document.documentElement.classList.contains('scroll-locked')) lenis.stop();
    setLenis(lenis);
    return () => {
      setLenis(null);
      lenis.destroy();
    };
  }, [enabled]);
}
