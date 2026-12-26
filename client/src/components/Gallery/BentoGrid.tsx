import { motion } from 'motion/react';
import type { CSSProperties } from 'react';
import { useAppDispatch, useReducedMotionPreference } from '../../app/hooks';
import { galleryPhotos } from '../../data/galleryData';
import { lightboxOpened } from '../../features/gallery/gallerySlice';
import { layoutGallery } from '../../utils/layoutGallery';
import { Photo } from '../shared/Photo';

const bands = layoutGallery(galleryPhotos);

export function BentoGrid() {
  const dispatch = useAppDispatch();
  const reduced = useReducedMotionPreference();

  return (
    <div className="bento">
      {bands.map((band) => (
        <div
          key={band.items[0]!.photo.id}
          className="bento__band"
          style={
            {
              gridTemplateAreas: band.areas.map((row) => `"${row}"`).join(' '),
              '--row': band.row,
              '--rows': band.areas.length,
              '--columns': band.columns,
            } as CSSProperties
          }
        >
          {band.items.map(({ area, photo, large }, i) => (
            <motion.button
              key={photo.id}
              type="button"
              className="bento__tile"
              style={{ gridArea: area }}
              aria-label={`Open photograph ${photo.index + 1}${photo.heading && `: ${photo.heading}`}`}
              onClick={() => dispatch(lightboxOpened({ album: 'gallery', index: photo.index }))}
              initial={reduced ? { opacity: 0 } : { opacity: 0, clipPath: 'inset(18% 18% 18% 18% round 3rem)' }}
              whileInView={reduced ? { opacity: 1 } : { opacity: 1, clipPath: 'inset(-4% -4% -4% -4% round 1.6rem)' }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: (i % 3) * 0.09 }}
            >
              <Photo photo={photo} sizes={large ? '(max-width: 1300px) 50vw, 38rem' : '(max-width: 1300px) 34vw, 26rem'} />
              {photo.heading && (
                <span className="bento__caption" aria-hidden="true">
                  {photo.heading}
                </span>
              )}
            </motion.button>
          ))}
        </div>
      ))}
    </div>
  );
}
