import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useReducedMotionPreference } from '../../app/hooks';
import { introFinished } from '../../features/experience/experienceSlice';
import { lockScroll } from '../../services/scrollService';
import { Envelope } from '../shared/Envelope';
import { HeartShape } from '../shared/Shapes';
import './Loader.css';

/** The opening scene. Both buttons work from the first moment, so nobody has to wait. */
export function Loader() {
  const dispatch = useAppDispatch();
  const reduced = useReducedMotionPreference();
  const root = useRef<HTMLDivElement>(null);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [gone, setGone] = useState(false);
  const leaving = useRef(false);

  useEffect(() => {
    if (gone) return;
    return lockScroll();
  }, [gone]);

  useEffect(() => {
    const timer = setTimeout(() => setEnvelopeOpen(true), 650);
    return () => clearTimeout(timer);
  }, []);

  const { contextSafe } = useGSAP(
    () => {
      if (reduced) return;
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('.loader__envelope', { scale: 0.7, y: 60, autoAlpha: 0, duration: 0.9 })
        .from('.loader__line', { y: 24, opacity: 0, duration: 0.8 }, 1.1)
        .from('.loader__open', { y: 20, opacity: 0, duration: 0.7 }, 1.3);
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  const finish = () => {
    dispatch(introFinished());
  };

  const skip = () => {
    if (leaving.current) return;
    leaving.current = true;
    finish();
    setGone(true);
  };

  const open = contextSafe(() => {
    if (reduced) return skip();
    if (leaving.current) return;
    leaving.current = true;
    gsap
      .timeline({ defaults: { ease: 'power2.inOut' }, onComplete: () => setGone(true) })
      .to('.loader__words, .loader__skip', { autoAlpha: 0, y: 16, duration: 0.35 })
      .to('.loader__envelope', { scale: 1.5, duration: 1.1, ease: 'power2.in' }, 0)
      .to('.loader__light', { scale: 1, opacity: 1, duration: 0.95, ease: 'power3.in' }, 0.15)
      .set('.loader__sky, .loader__envelope', { autoAlpha: 0 })
      .add(finish)
      .to('.loader__light', { opacity: 0, duration: 1.3, ease: 'power2.out' });
  });

  if (gone) return null;

  return (
    <div ref={root} className="loader" role="dialog" aria-modal="true" aria-label="Birthday surprise invitation">
      <div className="loader__sky" aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 37 + 11) % 100}%`,
              top: `${(i * 61 + 7) % 100}%`,
              scale: `${0.5 + ((i * 7) % 10) / 9}`,
              animationDelay: `${-((i * 13) % 40) / 10}s`,
            }}
          />
        ))}
      </div>

      <button type="button" className="loader__skip button button--glass" onClick={skip}>
        Skip intro
      </button>

      <div className="loader__stage">
        <div className="loader__envelope">
          <Envelope open={envelopeOpen}>
            <HeartShape className="loader__heart" />
          </Envelope>
        </div>
        <div className="loader__words">
          <p className="loader__line">Someone special deserves something special…</p>
          <button type="button" className="loader__open button button--gold" onClick={open}>
            Open Your Birthday Surprise
          </button>
        </div>
      </div>
      <div className="loader__light" aria-hidden="true" />
    </div>
  );
}
