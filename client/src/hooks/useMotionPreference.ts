import { useEffect } from 'react';
import { useAppDispatch } from '../app/hooks';
import { reducedMotionSet } from '../features/ui/uiSlice';

const KEY = 'little-universe:reduced-motion';

export function readSavedMotionPreference(): boolean | null {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === null ? null : saved === 'true';
  } catch {
    return null;
  }
}

export function saveMotionPreference(reduced: boolean) {
  try {
    localStorage.setItem(KEY, String(reduced));
  } catch {
    // Private browsing can refuse storage. The choice still applies to this visit.
  }
}

/** Keeps Redux in step with the device setting, unless the visitor has chosen on this site. */
export function useMotionPreference() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => dispatch(reducedMotionSet(readSavedMotionPreference() ?? media.matches));
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [dispatch]);
}
