import { useAppDispatch, useReducedMotionPreference } from '../../app/hooks';
import { reducedMotionSet } from '../../features/ui/uiSlice';
import { saveMotionPreference } from '../../hooks/useMotionPreference';
import { scrollToSection } from '../../services/scrollService';
import './Footer.css';

export function Footer() {
  const dispatch = useAppDispatch();
  const reduced = useReducedMotionPreference();

  const toggle = () => {
    saveMotionPreference(!reduced);
    dispatch(reducedMotionSet(!reduced));
  };

  return (
    <footer className="footer dusk">
      <p className="footer__title">A Little Universe for Rajalaxmi</p>
      <div className="footer__actions">
        <button type="button" onClick={() => scrollToSection('home')}>
          Back to the beginning
        </button>
        {/* <button type="button" aria-pressed={reduced} onClick={toggle}>
          Reduce motion: {reduced ? 'on' : 'off'}
        </button> */}
      </div>
    </footer>
  );
}
