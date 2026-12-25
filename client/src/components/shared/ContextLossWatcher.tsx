import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';

/** Phones may drop a 3D context under memory pressure. This lets the page switch to its 2D version. */
export function ContextLossWatcher({ onLost }: { onLost: () => void }) {
  const canvas = useThree((s) => s.gl.domElement);
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLost);
    return () => canvas.removeEventListener('webglcontextlost', onLost);
  }, [canvas, onLost]);
  return null;
}
