import { galleryPhotos } from '../../data/galleryData';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { BentoGrid } from './BentoGrid';
import './Gallery.css';
import { PhotoCarousel } from './PhotoCarousel';

export function Gallery() {
  const wide = useMediaQuery('(min-width: 821px)');
  return (
    <section id="gallery" className="section gallery" tabIndex={-1} aria-labelledby="gallery-title">
      <div className="section__inner">
        <h2 id="gallery-title" className="section__title">
          A Collection of Beautiful Moments
        </h2>
        <p className="section__lead">{galleryPhotos.length} photographs, countless beautiful memories.</p>
        {wide ? <BentoGrid /> : <PhotoCarousel />}
      </div>
    </section>
  );
}
