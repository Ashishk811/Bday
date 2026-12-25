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
    <footer className="footer lavender">
  <p className="footer__title">A Little Universe for Rajalaxmi</p>
  <div className="footer__actions">
    <button
      type="button"
      className="lavender-btn"
      onClick={() => scrollToSection('home')}
    >
      <svg
        className="lavender-btn__icon"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
      <span>Back to the beginning</span>
    </button>
    {/* <button type="button" className="lavender-btn" aria-pressed={reduced} onClick={toggle}>
      Reduce motion: {reduced ? 'on' : 'off'}
    </button> */}
  </div>
</footer>
  );
}
