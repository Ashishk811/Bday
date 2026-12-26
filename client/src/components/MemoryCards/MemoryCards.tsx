import { motion, useScroll, useSpring } from 'motion/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { useAppDispatch } from '../../app/hooks';
import { memoryPhotos as photos } from '../../data/galleryData';
import { lightboxOpened } from '../../features/gallery/gallerySlice';
import { Photo } from '../shared/Photo';
import { StarShape } from '../shared/Shapes';
import './MemoryCards.css';

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function MemoryCards() {
  const dispatch = useAppDispatch();
  const list = useRef<HTMLOListElement>(null);
  const [trail, setTrail] = useState({ path: '', width: 0, height: 0 });
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 75%', 'end 70%'] });
  const drawn = useSpring(scrollYProgress, { stiffness: 90, damping: 26 });

  // Joins the star beside each card into one constellation, whatever the screen size.
  useLayoutEffect(() => {
    const element = list.current;
    if (!element) return;
    const measure = () => {
      const box = element.getBoundingClientRect();
      const points = [...element.querySelectorAll('.memory__star')].map((star) => {
        const r = star.getBoundingClientRect();
        return `${(r.left + r.width / 2 - box.left).toFixed(1)} ${(r.top + r.height / 2 - box.top).toFixed(1)}`;
      });
      setTrail({ path: `M${points.join(' L')}`, width: box.width, height: box.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="memories" className="section memories" tabIndex={-1} aria-labelledby="memories-title">
      <div className="section__inner">
        <h2 id="memories-title" className="section__title">
          Little Moments, Beautiful Memories
        </h2>
        <ol ref={list} className="memories__list">
          <svg className="memories__trail" viewBox={`0 0 ${trail.width || 1} ${trail.height || 1}`} aria-hidden="true">
            <motion.path d={trail.path || 'M0 0'} style={{ pathLength: drawn }} />
          </svg>
          {photos.map((photo, i) => (
            <li key={photo.id} className="memory">
              <span className="memory__star">
                <StarShape />
              </span>
              <motion.article
                className="memory__card"
                initial={{ opacity: 0, y: 50, rotate: i % 2 ? 3 : -3 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true, margin: '0px 0px -12% 0px' }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              >
                <button
                  type="button"
                  className="memory__photo"
                  style={{ aspectRatio: clamp(photo.width / photo.height, 0.8, 1.45) }}
                  aria-label={`View photograph ${i + 1}: ${photo.heading}`}
                  onClick={() => dispatch(lightboxOpened({ album: 'memories', index: i }))}
                >
                  <Photo photo={photo} sizes="(max-width: 820px) 44vw, 30rem" />
                </button>
                <h3 className="memory__heading">{photo.heading}</h3>
                <p className="memory__caption">{photo.caption}</p>
              </motion.article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
