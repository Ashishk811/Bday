/** A drawn gift box for devices without WebGL. */
export function GiftFallback({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  return (
    <svg className="gift-2d" viewBox="0 0 240 230" data-open={open} onClick={onOpen} aria-hidden="true">
      <path className="gift-2d__beam" d="M56 96 0 0H240L184 96Z" fill="url(#gift-beam)" />
      <defs>
        <linearGradient id="gift-beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffe3a6" stopOpacity=".8" />
          <stop offset="1" stopColor="#ffe3a6" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="48" y="96" width="144" height="124" rx="8" fill="#7f5fb5" />
      <rect x="106" y="96" width="28" height="124" fill="#e8c98b" />
      <g className="gift-2d__lid">
        <rect x="38" y="70" width="164" height="34" rx="8" fill="#a88bdc" />
        <rect x="104" y="70" width="32" height="34" fill="#e8c98b" />
        <path d="M120 70c-14-34-58-38-52-14 4 14 32 16 52 14Zm0 0c14-34 58-38 52-14-4 14-32 16-52 14Z" fill="none" stroke="#e8c98b" strokeWidth="10" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
