import { useEffect } from 'react';
import { useAppDispatch } from '../app/hooks';
import { sections, type SectionId } from '../data/sections';
import { activeSectionChanged } from '../features/ui/uiSlice';

/** Marks the section crossing the middle of the screen as the active one. */
export function useActiveSection() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit) dispatch(activeSectionChanged(hit.target.id as SectionId));
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [dispatch]);
}
