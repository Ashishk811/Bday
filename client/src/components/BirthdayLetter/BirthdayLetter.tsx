import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotionPreference } from '../../app/hooks';
import { letter } from '../../data/letter';
import { Envelope } from '../shared/Envelope';
import { HeartShape } from '../shared/Shapes';
import './BirthdayLetter.css';

const WORD_DELAY = 0.055;

/** Wipes each word in from the left, as if a pen were moving across the page. */
function Written({ text, from }: { text: string; from: number }) {
  return text.split(' ').map((word, i) => (
    <span key={i}>
      <span className="letter__word" style={{ animationDelay: `${0.5 + (from + i) * WORD_DELAY}s` }}>
        {word}
      </span>{' '}
    </span>
  ));
}

const countWords = (text: string) => text.split(' ').length;

export function BirthdayLetter() {
  const reduced = useReducedMotionPreference();
  const [stage, setStage] = useState<'sealed' | 'opening' | 'reading'>('sealed');
  const paper = useRef<HTMLElement>(null);
  const envelope = useRef<HTMLButtonElement>(null);
  const wasReading = useRef(false);

  useEffect(() => {
    if (stage !== 'opening') return;
    const timer = setTimeout(() => setStage('reading'), reduced ? 0 : 1350);
    return () => clearTimeout(timer);
  }, [stage, reduced]);

  useEffect(() => {
    if (stage === 'reading') {
      wasReading.current = true;
      paper.current?.focus({ preventScroll: true });
    } else if (stage === 'sealed' && wasReading.current) {
      wasReading.current = false;
      envelope.current?.focus({ preventScroll: true });
    }
  }, [stage]);

  let written = countWords(letter.greeting);
  const paragraphs = letter.paragraphs.map((text) => {
    const from = written;
    written += countWords(text);
    return { text, from };
  });
  const closingAt = written;
  const signatureDelay = 0.7 + (closingAt + countWords(letter.closing)) * WORD_DELAY;

  return (
    <section id="note" className="section note" tabIndex={-1} aria-labelledby="note-title">
      <div className="section__inner note__inner">
        <h2 id="note-title" className="section__title">
          A Little Birthday Note For You
        </h2>

        <div className="note__stage">
          <AnimatePresence mode="popLayout" initial={false}>
            {stage !== 'reading' ? (
              <motion.div
                key="envelope"
                className="note__sealed"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: 90, transition: { duration: 0.45 } }}
              >
                <button
                  ref={envelope}
                  type="button"
                  className="note__envelope"
                  onClick={() => setStage('opening')}
                  disabled={stage === 'opening'}
                >
                  <Envelope open={stage === 'opening'}>
                    <span className="note__peek">For you</span>
                  </Envelope>
                  <span className="note__hint">Open the letter</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="letter"
                className="note__open"
                initial={{ opacity: 0, y: 70, scale: 0.86 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.25 } }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                {!reduced && (
                  <div className="letter__hearts" aria-hidden="true">
                    {Array.from({ length: 9 }, (_, i) => (
                      <span
                        key={i}
                        style={
                          {
                            left: `${(i * 41 + 6) % 98}%`,
                            width: `${12 + ((i * 5) % 12)}px`,
                            animationDelay: `${i * 0.75}s`,
                            '--sway': `${i % 2 ? 26 : -26}px`,
                          } as CSSProperties
                        }
                      >
                        <HeartShape />
                      </span>
                    ))}
                  </div>
                )}
                <article ref={paper} className="letter" tabIndex={-1} aria-label="Birthday letter">
                  <p className="letter__greeting">
                    <Written text={letter.greeting} from={0} />
                  </p>
                  {paragraphs.map(({ text, from }) => (
                    <p key={from}>
                      <Written text={text} from={from} />
                    </p>
                  ))}
                  <div className="letter__end">
                    <p>
                      <Written text={letter.closing} from={closingAt} />
                    </p>
                    <p className="letter__signature">
                      <span className="letter__word letter__word--slow" style={{ animationDelay: `${signatureDelay}s` }}>
                        {letter.signature}
                      </span>
                    </p>
                    <svg className="letter__flourish" viewBox="0 0 240 34" aria-hidden="true">
                      <path
                        pathLength={1}
                        style={{ animationDelay: `${signatureDelay + 1.1}s` }}
                        d="M4 22c46-16 92-18 128-9 22 5 26 17 12 17-13 0-10-17 12-21 26-5 52 0 80 6"
                      />
                    </svg>
                  </div>
                </article>
                <button type="button" className="button button--glass note__close" onClick={() => setStage('sealed')}>
                  Put the letter away
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
