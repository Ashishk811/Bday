import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppDispatch, useReducedMotionPreference } from '../../app/hooks';
import { galleryPhotos as photos } from '../../data/galleryData';
import { lightboxOpened } from '../../features/gallery/gallerySlice';
import { Photo } from '../shared/Photo';

/** The gallery on phones: swipe through, tap to see the whole photograph. */
export function PhotoCarousel() {
  const dispatch = useAppDispatch();
  const reduced = useReducedMotionPreference();
  const [viewport, embla] = useEmblaCarousel({ loop: true, align: 'center', duration: reduced ? 0 : 26 });
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSelected(embla.selectedScrollSnap());
    embla.on('select', onSelect);
    onSelect();
    return () => {
      embla.off('select', onSelect);
    };
  }, [embla]);

  return (
    <div className="carousel" role="group" aria-roledescription="carousel" aria-label="Photographs">
      <div ref={viewport} className="carousel__viewport">
        <div className="carousel__track">
          {photos.map((photo, i) => (
            <div key={photo.id} className="carousel__slide" data-active={i === selected}>
              <button
                type="button"
                className="carousel__photo"
                aria-label={`Open photograph ${i + 1}${photo.heading && `: ${photo.heading}`}`}
                onClick={() => dispatch(lightboxOpened({ album: 'gallery', index: i }))}
              >
                <Photo photo={photo} sizes="80vw" />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="carousel__controls">
        <button type="button" className="round-button" aria-label="Previous photograph" onClick={() => embla?.scrollPrev()}>
          <ChevronLeft aria-hidden />
        </button>
        <p aria-live="polite">
          {selected + 1} of {photos.length}
        </p>
        <button type="button" className="round-button" aria-label="Next photograph" onClick={() => embla?.scrollNext()}>
          <ChevronRight aria-hidden />
        </button>
      </div>
    </div>
  );
}
