import { lazy, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector, useReducedMotionPreference } from '../../app/hooks';
import { experienceBegan } from '../../features/experience/experienceSlice';
import { useInView } from '../../hooks/useInView';
import { scrollToSection } from '../../services/scrollService';
import { detectQuality } from '../../utils/webgl';
import { CakeFallback } from '../BirthdayCake/CakeFallback';
import { SceneGuard } from '../shared/SceneGuard';
import './Hero.css';

const HeroScene = lazy(() => import('./HeroScene'));

export function Hero() {
  const dispatch = useAppDispatch();
  const introCompleted = useAppSelector((s) => s.experience.introCompleted);
  const still = useReducedMotionPreference();
  const root = useRef<HTMLElement>(null);
  const inView = useInView(root);
  const quality = useMemo(detectQuality, []);
  const [pulse, setPulse] = useState(0);
  const [lost, setLost] = useState(false);

  const words = useRef<HTMLDivElement>(null);
  const [wordsEnd, setWordsEnd] = useState(0);

  // On tall screens the cake stands under the words, so the scene needs to know where they end.
  useLayoutEffect(() => {
    const element = words.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setWordsEnd(element.offsetTop + element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const celebrate = useCallback(() => setPulse((n) => n + 1), []);
  const onLost = useCallback(() => setLost(true), []);

  const explore = () => {
    celebrate();
    dispatch(experienceBegan());
    // Leave a moment to see the cake react before the page moves on.
    setTimeout(() => scrollToSection('birthday'), still ? 0 : 900);
  };

  return (
    <section ref={root} id="home" className="hero" data-ready={introCompleted} tabIndex={-1} aria-labelledby="hero-title">
      <div className="hero__scene">
        <SceneGuard
          failed={lost}
          fallback={
            <div className="hero__fallback">
              <CakeFallback pulse={pulse} />
            </div>
          }
        >
          <HeroScene
            pulse={pulse}
            active={introCompleted && inView}
            still={still}
            quality={quality}
            wordsEnd={wordsEnd}
            onCakeClick={celebrate}
            onLost={onLost}
          />
        </SceneGuard>
      </div>

      <div ref={words} className="hero__content">
        <h1 id="hero-title" className="hero__title">
          <span className="hero__greeting">Happy Birthday</span>{' '}
          <span className="hero__name">
            Rajalaxmi <span className="hero__rest">Priyadarshini Bisoi</span>
          </span>
        </h1>
        <p className="hero__line">Today, a little universe celebrates you.</p>
        <div className="hero__actions">
          <button type="button" className="button button--main" onClick={explore}>
            Explore Your Special Day
          </button>
          <button type="button" className="button button--glass hero__candles" onClick={celebrate}>
            Blow out the candles
          </button>
        </div>
      </div>
    </section>
  );
}
