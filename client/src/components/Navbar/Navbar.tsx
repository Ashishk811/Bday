import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { sections, type SectionId } from '../../data/sections';
import { mobileNavSet } from '../../features/ui/uiSlice';
import { scrollToSection } from '../../services/scrollService';
import './Navbar.css';

export function Navbar() {
  const dispatch = useAppDispatch();
  const { activeSection, mobileNavOpen } = useAppSelector((s) => s.ui);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      dispatch(mobileNavSet(false));
      toggle.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) dispatch(mobileNavSet(false));
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [mobileNavOpen, dispatch]);

  const go = (event: React.MouseEvent, id: SectionId) => {
    event.preventDefault();
    dispatch(mobileNavSet(false));
    scrollToSection(id);
  };

  const links = (layoutId: string) =>
    sections.map(({ id, label }) => (
      <a
        key={id}
        href={`#${id}`}
        className="navbar__link"
        aria-current={activeSection === id ? 'location' : undefined}
        onClick={(event) => go(event, id)}
      >
        {activeSection === id && (
          <motion.span layoutId={layoutId} className="navbar__marker" transition={{ type: 'spring', stiffness: 320, damping: 32 }} />
        )}
        <span className="navbar__label">{label}</span>
      </a>
    ));

  return (
    <nav ref={root} className="navbar" aria-label="Sections">
      <div className="navbar__bar">{links('marker-wide')}</div>

      <button
        ref={toggle}
        type="button"
        className="navbar__toggle"
        aria-expanded={mobileNavOpen}
        aria-controls="mobile-menu"
        aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
        onClick={() => dispatch(mobileNavSet(!mobileNavOpen))}
      >
        {mobileNavOpen ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            id="mobile-menu"
            className="navbar__menu"
            initial={{ opacity: 0, scale: 0.85, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -8, transition: { duration: 0.16 } }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          >
            {links('marker-menu')}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
