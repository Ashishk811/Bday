import { useEffect, useState, type RefObject } from 'react';

/** Tracks whether an element is on (or near) the screen. With `once`, it stays true after the first time. */
export function useInView(ref: RefObject<Element | null>, { margin = '0px', once = false } = {}) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry?.isIntersecting ?? false;
        setInView(visible);
        if (visible && once) observer.disconnect();
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, margin, once]);

  return inView;
}
