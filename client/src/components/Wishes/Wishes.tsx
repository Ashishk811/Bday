import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { constellationLines, wishes } from '../../data/wishes';
import { StarShape } from '../shared/Shapes';
import './Wishes.css';

/** The Birthday section: ten stars to light. Together they draw the first letter of her name. */
export function Wishes() {
  const [lit, setLit] = useState<ReadonlySet<number>>(new Set());
  const [current, setCurrent] = useState<number | null>(null);
  const complete = lit.size === wishes.length;

  const light = (index: number) => {
    setLit((previous) => new Set(previous).add(index));
    setCurrent(index);
  };

  const next = () => light(wishes.findIndex((_, i) => !lit.has(i)));

  const restart = () => {
    setLit(new Set());
    setCurrent(null);
  };

  return (
    <section id="birthday" className="section wishes" tabIndex={-1} aria-labelledby="wishes-title">
      <div className="section__inner wishes__inner">
        <div className="wishes__words">
          <h2 id="wishes-title" className="section__title">
            Ten stars, ten wishes
          </h2>
          <p className="section__lead">Touch a star to light it. Each one holds a wish for you, and together they draw something.</p>

          <div className="wishes__message" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={current ?? 'none'}
                className="wishes__wish"
                initial={{ opacity: 0, filter: 'blur(8px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.5 }}
              >
                {current === null ? 'The sky is waiting.' : wishes[current]!.text}
              </motion.p>
            </AnimatePresence>
            <p className="wishes__count">
              {complete ? 'All ten are shining. R is for Rajalaxmi.' : `${lit.size} of ${wishes.length} stars lit`}
            </p>
          </div>

          <button type="button" className="button button--glass" onClick={complete ? restart : next}>
            {complete ? 'Start again' : 'Light the next star'}
          </button>
        </div>

        <div className="wishes__window dusk">
        <div className="wishes__sky" data-complete={complete}>
          <svg className="wishes__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {constellationLines.map(([a, b]) => (
              <line
                key={`${a}-${b}`}
                x1={wishes[a]!.x}
                y1={wishes[a]!.y}
                x2={wishes[b]!.x}
                y2={wishes[b]!.y}
                pathLength={1}
                data-on={lit.has(a) && lit.has(b)}
              />
            ))}
          </svg>
          {wishes.map((wish, i) => (
            <button
              key={wish.text}
              type="button"
              className="wishes__star"
              style={{ left: `${wish.x}%`, top: `${wish.y}%`, animationDelay: `${i * -0.7}s` }}
              data-lit={lit.has(i)}
              data-current={current === i}
              aria-label={`Star ${i + 1}${lit.has(i) ? ', lit' : ''}`}
              onClick={() => light(i)}
            >
              <StarShape />
            </button>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
