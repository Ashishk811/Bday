import { AnimatePresence, motion } from 'motion/react';
import { lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector, useReducedMotionPreference } from '../../app/hooks';
import { surpriseOpened, surpriseReset } from '../../features/experience/experienceSlice';
import { useInView } from '../../hooks/useInView';
import { confettiFireworks, stopCelebrating, throwConfetti } from '../../utils/celebrate';
import { detectQuality, supportsWebGL } from '../../utils/webgl';
import { SceneGuard } from '../shared/SceneGuard';
import { GiftFallback } from './GiftFallback';
import './Surprise.css';

const GiftScene = lazy(() => import('./GiftScene'));

/** How long the box shakes before the lid flies off, in milliseconds. */
const LID_DELAY = 620;

export function Surprise() {
  const dispatch = useAppDispatch();
  const opened = useAppSelector((s) => s.experience.surpriseUnlocked);
  const still = useReducedMotionPreference();
  const root = useRef<HTMLElement>(null);
  const near = useInView(root, { margin: '600px 0px', once: true });
  const visible = useInView(root);
  const quality = useMemo(detectQuality, []);
  const [run, setRun] = useState(0);
  const [lost, setLost] = useState(false);
  const flat = lost || !supportsWebGL();
  const busy = run > 0 && !opened;

  const start = () => {
    if (busy) return;
    stopCelebrating();
    dispatch(surpriseReset());
    setRun((n) => n + 1);
  };

  useEffect(() => {
    if (run === 0) return;
    const timers = [
      setTimeout(
        () => {
          if (still) return;
          throwConfetti();
          if (flat) confettiFireworks();
        },
        LID_DELAY,
      ),
      setTimeout(() => dispatch(surpriseOpened()), still ? 0 : LID_DELAY + 700),
    ];
    return () => timers.forEach(clearTimeout);
    // Only a new run may start the show. Changing a setting must not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  useEffect(() => stopCelebrating, []);
  const onLost = useCallback(() => setLost(true), []);
  const openOnce = () => {
    if (run === 0) start();
  };

  return (
    <section ref={root} id="surprise" className="surprise dusk" tabIndex={-1} aria-labelledby="surprise-title">
      <div className="surprise__scene">
        {near && (
          <SceneGuard failed={lost} fallback={<GiftFallback open={run > 0} onOpen={openOnce} />}>
            <GiftScene run={run} active={visible} still={still} quality={quality} onOpen={openOnce} onLost={onLost} />
          </SceneGuard>
        )}
      </div>

      <div className="surprise__content">
        <div className="surprise__words">
          <h2 id="surprise-title" className={run === 0 ? 'section__title' : 'visually-hidden'}>
            One More Little Surprise!
          </h2>
          <div aria-live="polite">
            <AnimatePresence>
              {opened && (
                <motion.div
                  className="surprise__message"
                  initial={{ opacity: 0, scale: still ? 1 : 0.7, filter: still ? 'none' : 'blur(12px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="surprise__wish">May your day be as beautiful as your dreams.</p>
                  <p className="surprise__name">Happy Birthday, Rajalaxmi Priyadarshini Bisoi!</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <button type="button" className={`button ${run === 0 ? 'button--main' : 'button--glass'}`} onClick={start} aria-disabled={busy}>
          {run === 0 ? 'Open the gift' : 'Replay the surprise'}
        </button>
      </div>
    </section>
  );
}
