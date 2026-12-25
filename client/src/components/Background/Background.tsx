import { motion, useScroll, useTransform } from 'motion/react';
import { lazy, Suspense, useMemo } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useReducedMotionPreference } from '../../app/hooks';
import { supportsWebGL } from '../../utils/webgl';
import { HeartShape } from '../shared/Shapes';
import './Background.css';

const StarField = lazy(() => import('../Particles/StarField'));

const hearts = [
  { left: '7%', size: 18, duration: 38, delay: -4 },
  { left: '23%', size: 12, duration: 46, delay: -29 },
  { left: '48%', size: 15, duration: 41, delay: -17 },
  { left: '71%', size: 11, duration: 50, delay: -38 },
  { left: '91%', size: 20, duration: 36, delay: -11 },
];

/** A fixed sky behind the whole page. Scrolling moves it from cool lavender towards a pink first light. */
export function Background() {
  const reduced = useReducedMotionPreference();
  const webgl = useMemo(supportsWebGL, []);
  const { scrollYProgress } = useScroll();
  const dawn = useTransform(scrollYProgress, [0.1, 1], [0, 1]);
  const drift = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);

  return (
    <div className="background" aria-hidden="true">
      <motion.div className="background__dawn" style={{ opacity: dawn }} />
      <div className="background__rays" />
      <motion.div className="background__glows" style={reduced ? undefined : { y: drift }}>
        <span />
        <span />
        <span />
      </motion.div>
      <div className="background__stars" />
      {webgl && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <StarField still={reduced} />
          </Suspense>
        </ErrorBoundary>
      )}
      {!reduced &&
        hearts.map((h) => (
          <span
            key={h.left}
            className="background__heart"
            style={{ left: h.left, width: h.size, animationDuration: `${h.duration}s`, animationDelay: `${h.delay}s` }}
          >
            <HeartShape />
          </span>
        ))}
    </div>
  );
}
