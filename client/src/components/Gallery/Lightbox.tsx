import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector, useReducedMotionPreference } from '../../app/hooks';
import { albums } from '../../data/galleryData';
import { lightboxClosed, photoStepped } from '../../features/gallery/gallerySlice';
import { lockScroll } from '../../services/scrollService';
import { Photo } from '../shared/Photo';
import './Lightbox.css';

const SWIPE_DISTANCE = 60;
const SWIPE_SPEED = 450;

const slide = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 90 }),
  centre: { opacity: 1, x: 0 },
  leave: (direction: number) => ({ opacity: 0, x: direction * -90 }),
};
const fade = { enter: { opacity: 0 }, centre: { opacity: 1 }, leave: { opacity: 0 } };

function LightboxDialog() {
  const dispatch = useAppDispatch();
  const { album, selectedIndex, direction } = useAppSelector((s) => s.gallery);
  const reduced = useReducedMotionPreference();
  const dialog = useRef<HTMLDialogElement>(null);
  const photos = albums[album];
  const photo = photos[selectedIndex]!;

  // A modal <dialog> keeps keyboard focus inside and hides the page from screen readers.
  useLayoutEffect(() => {
    const element = dialog.current;
    const opener = document.activeElement as HTMLElement | null;
    element?.showModal();
    const unlock = lockScroll();
    return () => {
      unlock();
      element?.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') dispatch(photoStepped(1));
      if (event.key === 'ArrowLeft') dispatch(photoStepped(-1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch]);

  const close = () => dispatch(lightboxClosed());

  return (
    <motion.dialog
      ref={dialog}
      className="lightbox dusk"
      aria-label="Photograph viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onCancel={(event) => {
        // Escape: let the closing animation play instead of vanishing at once.
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if ((event.target as HTMLElement).dataset.backdrop) close();
      }}
    >
      <motion.div
        className="lightbox__stage"
        data-backdrop="true"
        initial={reduced ? false : { scale: 0.9 }}
        animate={{ scale: 1 }}
        exit={reduced ? undefined : { scale: 0.92 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={photo.id}
            className="lightbox__photo"
            data-backdrop="true"
            custom={direction}
            variants={reduced ? fade : slide}
            initial="enter"
            animate="centre"
            exit="leave"
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.7}
            onDragEnd={(_, { offset, velocity }) => {
              if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_SPEED) dispatch(photoStepped(1));
              else if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_SPEED) dispatch(photoStepped(-1));
            }}
          >
            <Photo photo={photo} fit="natural" sizes="96vw" eager />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <button type="button" className="round-button lightbox__close" aria-label="Close" onClick={close}>
        <X aria-hidden />
      </button>
      <div className="lightbox__bar">
        <button type="button" className="round-button" aria-label="Previous photograph" onClick={() => dispatch(photoStepped(-1))}>
          <ChevronLeft aria-hidden />
        </button>
        <p className="lightbox__caption" aria-live="polite">
          {photo.heading && <strong>{photo.heading}</strong>}
          <span>
            {selectedIndex + 1} of {photos.length}
          </span>
        </p>
        <button type="button" className="round-button" aria-label="Next photograph" onClick={() => dispatch(photoStepped(1))}>
          <ChevronRight aria-hidden />
        </button>
      </div>
    </motion.dialog>
  );
}

export function Lightbox() {
  const open = useAppSelector((s) => s.gallery.lightboxOpen);
  return <AnimatePresence>{open && <LightboxDialog key="lightbox" />}</AnimatePresence>;
}
