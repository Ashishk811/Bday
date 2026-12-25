import { useEffect, useMemo } from 'react';

/** Creates a geometry, material or texture once and frees its graphics memory when the scene goes away. */
export function useDisposable<T extends { dispose: () => void }>(create: () => T): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- created once on purpose
  const resource = useMemo(create, []);
  useEffect(() => () => resource.dispose(), [resource]);
  return resource;
}
