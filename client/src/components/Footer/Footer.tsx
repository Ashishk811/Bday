import { scrollToSection } from '../../services/scrollService';
import './Footer.css';

// [height on the stem, petal size], bottom to top
const PETALS = [
  [-44, 3.2],
  [-53, 4],
  [-62, 4],
  [-71, 3.6],
  [-79, 3],
  [-87, 2.4],
] as const;

// Fixed pseudo-random values, so the field looks natural but never changes between renders
const SPRIGS = Array.from({ length: 43 }, (_, i) => ({
  x: 12 + i * 28 + ((i * 13) % 7) * 2,
  scale: 0.8 + ((i * 7) % 11) * 0.05,
  lean: ((i * 5) % 9) - 4,
  delay: `-${((i * 0.37) % 6).toFixed(2)}s`,
}));

function LavenderField() {
  return (
    <svg
      className="footer__field"
      viewBox="0 0 1200 160"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <g id="footer-lavender-sprig">
          <path
            d="M0 0 C2 -30 -1 -60 0 -94"
            fill="none"
            stroke="#71857a"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M0 -12 C-8 -20 -11 -30 -12 -40 C-6 -33 -1 -25 0 -12Z M0 -8 C7 -15 10 -24 11 -33 C5 -27 1 -20 0 -8Z"
            fill="#8b9f93"
          />
          {PETALS.flatMap(([y, r]) =>
            [-1, 1].map((side) => (
              <ellipse
                key={`${y}${side}`}
                cx={side * r * 0.85}
                cy={y}
                rx={r * 0.75}
                ry={r * 1.35}
                transform={`rotate(${side * 28} ${side * r * 0.85} ${y})`}
                fill="currentColor"
              />
            )),
          )}
          <ellipse cx="0" cy="-95" rx="1.8" ry="3.6" fill="currentColor" />
        </g>
      </defs>

      {SPRIGS.map(({ x, scale, lean, delay }) => (
        <g
          key={x}
          className="footer__sprig"
          transform={`translate(${x} 164) rotate(${lean}) scale(${scale})`}
        >
          <g className="footer__sway" style={{ animationDelay: delay }}>
            <use href="#footer-lavender-sprig" />
          </g>
        </g>
      ))}
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <p className="footer__title">A Little Universe for Rajalaxmi</p>
      <button
        type="button"
        className="footer__button"
        onClick={() => scrollToSection('home')}
      >
        Back to the beginning
      </button>
      <LavenderField />
    </footer>
  );
}