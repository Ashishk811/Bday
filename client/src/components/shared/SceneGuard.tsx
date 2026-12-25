import { Suspense, useMemo, type ReactNode } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { supportsWebGL } from '../../utils/webgl';

interface SceneGuardProps {
  /** Shown when WebGL is missing or the scene fails, so the page never depends on 3D. */
  fallback: ReactNode;
  failed?: boolean;
  children: ReactNode;
}

export function SceneGuard({ fallback, failed = false, children }: SceneGuardProps) {
  const webgl = useMemo(supportsWebGL, []);
  if (!webgl || failed) return fallback;
  return (
    <ErrorBoundary fallback={fallback}>
      <Suspense fallback={null}>{children}</Suspense>
    </ErrorBoundary>
  );
}
