import './CakeFallback.css';

const drips = 'M0 0H200V22c0 12-14 12-14 0s-16-6-16 6v14c0 12-16 12-16 0V24c0-10-14-10-14 0v6c0 10-14 10-14 0v-8c0-10-14-10-14 0v26c0 12-16 12-16 0V26c0-10-14-10-14 0v10c0 10-14 10-14 0V22c0-10-14-10-14 0v18c0 12-16 12-16 0V26c0-12-20-12-20 0Z';

/** A drawn cake for devices without WebGL. */
export function CakeFallback({ pulse }: { pulse: number }) {
  return (
    <svg className="cake-2d" viewBox="0 0 400 420" role="img" aria-label="A three-tier birthday cake with lit candles">
      <ellipse cx="200" cy="376" rx="168" ry="18" fill="#c9a562" />
      <ellipse cx="200" cy="371" rx="168" ry="17" fill="#e8c98b" />
      {/* A new key restarts the animation for every wish. */}
      <g key={pulse} className={pulse > 0 ? 'cake-2d__body cake-2d__body--pulse' : 'cake-2d__body'}>
        {[
          { x: 70, y: 268, w: 260, h: 104, body: '#5a3a80', icing: '#bca7e8' },
          { x: 108, y: 184, w: 184, h: 90, body: '#bca7e8', icing: '#fff9f3' },
          { x: 142, y: 112, w: 116, h: 78, body: '#f4ddeb', icing: '#e8c98b' },
        ].map((t) => (
          <g key={t.y}>
            <rect x={t.x} y={t.y} width={t.w} height={t.h} rx="10" fill={t.body} />
            <svg x={t.x - 3} y={t.y - 4} width={t.w + 6} height="54" viewBox="0 0 200 54" preserveAspectRatio="none">
              <path d={drips} fill={t.icing} />
            </svg>
          </g>
        ))}
        {[96, 128, 170, 214, 262, 304].map((x, i) => (
          <path key={x} d="m0-6 1.700 4.300L6 0 1.700 1.700 0 6l-1.700-4.300L-6 0l4.300-1.700Z" transform={`translate(${x} ${334 + (i % 3) * 11})`} fill="#e8c98b" />
        ))}
        {[160, 180, 200, 220, 240].map((x, i) => (
          <g key={x}>
            <rect x={x - 4} y="72" width="8" height="40" rx="3" fill={i % 2 ? '#fff9f3' : '#bca7e8'} />
            <g className="cake-2d__flame" style={{ animationDelay: `${i * -0.3}s` }}>
              <circle cx={x} cy="58" r="18" fill="#ffb35c" opacity=".2" />
              <path d={`M${x} 42c8 11 8 26 0 28-8-2-8-17 0-28Z`} fill="#ffd48a" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
