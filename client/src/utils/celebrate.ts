import confetti from 'canvas-confetti';

const colors = ['#bca7e8', '#f4ddeb', '#e8c98b', '#fff9f3', '#d99bc0'];
const HEART =
  'M12 21s-7.6-4.9-9.6-9.3C.9 8.3 2.9 4.5 6.5 4.5c2.3 0 4.2 1.300 5.500 3.400 1.300-2.100 3.200-3.400 5.500-3.400 3.600 0 5.600 3.800 4.100 7.200C19.600 16.100 12 21 12 21Z';
let timers: Array<ReturnType<typeof setTimeout>> = [];

/** Older browsers cannot throw custom shapes. They get round confetti instead of an error. */
function heartShape(): confetti.Shape {
  try {
    return confetti.shapeFromPath({ path: HEART });
  } catch {
    return 'circle';
  }
}

/** One big burst from the gift, then two softer ones from the sides. */
export function throwConfetti() {
  const heart = heartShape();
  const few = window.innerWidth < 768 ? 0.6 : 1;
  const fire = (options: confetti.Options) =>
    confetti({ colors, disableForReducedMotion: true, ...options, particleCount: Math.round((options.particleCount ?? 50) * few) });

  void fire({ particleCount: 110, spread: 100, startVelocity: 48, origin: { y: 0.66 }, ticks: 260 });
  void fire({ particleCount: 36, spread: 120, startVelocity: 34, origin: { y: 0.66 }, shapes: [heart, 'star'], scalar: 1.7, ticks: 320 });
  timers.push(
    setTimeout(() => {
      void fire({ particleCount: 45, angle: 60, spread: 60, origin: { x: 0, y: 0.75 } });
      void fire({ particleCount: 45, angle: 120, spread: 60, origin: { x: 1, y: 0.75 } });
    }, 450),
  );
}

/** Fireworks for devices without WebGL, where the 3D ones cannot run. */
export function confettiFireworks() {
  for (let i = 0; i < 7; i += 1) {
    timers.push(
      setTimeout(() => {
        void confetti({
          colors,
          disableForReducedMotion: true,
          particleCount: 45,
          spread: 360,
          startVelocity: 22,
          gravity: 0.55,
          decay: 0.92,
          ticks: 90,
          scalar: 0.7,
          shapes: ['circle'],
          origin: { x: 0.15 + Math.random() * 0.7, y: 0.12 + Math.random() * 0.25 },
        });
      }, 500 + i * 480),
    );
  }
}

export function stopCelebrating() {
  timers.forEach(clearTimeout);
  timers = [];
  confetti.reset();
}
