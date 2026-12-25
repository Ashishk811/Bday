import { useState, type CSSProperties } from 'react';
import type { Photo as PhotoData } from '../../data/galleryData';
import './Photo.css';

interface PhotoProps {
  photo: PhotoData;
  /** How wide the image is on screen, so the browser downloads the smallest file that is sharp. */
  sizes: string;
  /** "cover" fills its box; "natural" always shows the whole photograph. */
  fit?: 'cover' | 'natural';
  eager?: boolean;
}

export function Photo({ photo, sizes, fit = 'cover', eager = false }: PhotoProps) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const style = { '--placeholder': `url("${photo.placeholder}")`, '--focus': photo.focus } as CSSProperties;

  if (state === 'failed') {
    return (
      <div className={`photo photo--${fit} photo--failed`} role="img" aria-label={photo.alt}>
        <p>This photograph did not load. Check the connection and refresh.</p>
      </div>
    );
  }

  return (
    <picture className={`photo photo--${fit}`} data-state={state} style={style}>
      <source type="image/avif" srcSet={photo.avif} sizes={sizes} />
      <source type="image/webp" srcSet={photo.webp} sizes={sizes} />
      <img
        // An image already in the cache can finish before React attaches onLoad.
        ref={(img) => {
          if (img?.complete && img.naturalWidth > 0) setState('ready');
        }}
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        onLoad={() => setState('ready')}
        onError={() => setState('failed')}
      />
    </picture>
  );
}
