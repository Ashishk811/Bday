let cached: boolean | undefined;

/** Three.js needs WebGL 2. The result is cached because browsers allow only a few contexts. */
export function supportsWebGL(): boolean {
  if (cached !== undefined) return cached;
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    cached = Boolean(context);
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}

export type Quality = 'high' | 'low';

/** A cautious guess: phones and small machines get fewer objects and no real-time shadows. */
export function detectQuality(): Quality {
  const { hardwareConcurrency = 4, deviceMemory = 8 } = navigator as Navigator & { deviceMemory?: number };
  const touch = window.matchMedia('(pointer: coarse)').matches;
  return touch || hardwareConcurrency <= 4 || deviceMemory <= 4 ? 'low' : 'high';
}
