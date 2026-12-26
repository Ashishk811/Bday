/** Small drawings shared by the game cards and the games themselves. */
import type { SVGProps } from 'react';

type SpriteProps = SVGProps<SVGSVGElement>;

const Sprite = (props: SpriteProps) => <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" {...props} />;

export const CakeSlice = (p: SpriteProps) => (
  <Sprite {...p}>
    <path d="M6 30 46 14c8 3 12 9 12 16v22H6Z" fill="#fff9f3" />
    <path d="M6 30h52v8H6Z" fill="#dc8fc0" />
    <path d="M6 38h52v14H6Z" fill="#f7dfa8" />
    <path d="M6 43h52v4H6Z" fill="#fff9f3" />
    <path d="M6 30 46 14c8 3 12 9 12 16Z" fill="#c9a9f0" />
    <circle cx="42" cy="15" r="6" fill="#d6336c" />
    <path d="M42 9c1-4 4-5 7-5" fill="none" stroke="#5b7f3a" strokeWidth="2" strokeLinecap="round" />
  </Sprite>
);

export const Laddu = (p: SpriteProps) => (
  <Sprite {...p}>
    <circle cx="32" cy="34" r="23" fill="#eda63a" />
    {[[20, 26], [31, 20], [43, 27], [25, 38], [38, 37], [31, 47], [46, 40], [17, 38], [33, 30]].map(([x, y]) => (
      <circle key={`${x}${y}`} cx={x} cy={y} r="4.6" fill="#f7c566" />
    ))}
    <path d="m30 15 6-4 1 6Z" fill="#7da453" />
  </Sprite>
);

export const GiftBox = (p: SpriteProps) => (
  <Sprite {...p}>
    <rect x="9" y="28" width="46" height="30" rx="3" fill="#8f6acb" />
    <rect x="5" y="19" width="54" height="12" rx="3" fill="#b89be8" />
    <path d="M27 19h10v39H27Z" fill="#f7dfa8" />
    <path d="M32 19C27 5 13 6 16 13c1 4 10 6 16 6Zm0 0C37 5 51 6 48 13c-1 4-10 6-16 6Z" fill="none" stroke="#f0cd84" strokeWidth="4" strokeLinejoin="round" />
  </Sprite>
);

export const Broccoli = (p: SpriteProps) => (
  <Sprite {...p}>
    <path d="M25 34h14l-2 22a5 5 0 0 1-10 0Z" fill="#a9cf7b" />
    <g fill="#4f8a3c">
      <circle cx="18" cy="28" r="12" />
      <circle cx="46" cy="28" r="12" />
      <circle cx="32" cy="19" r="14" />
      <circle cx="32" cy="32" r="11" />
    </g>
    <g fill="#241533">
      <circle cx="26" cy="27" r="2.500" />
      <circle cx="38" cy="27" r="2.500" />
    </g>
    <path d="M27 35q5-4 10 0" fill="none" stroke="#241533" strokeWidth="2" strokeLinecap="round" />
  </Sprite>
);

export const AlarmClock = (p: SpriteProps) => (
  <Sprite {...p}>
    <path d="M8 20 20 9M56 20 44 9M18 54l-5 6M46 54l5 6" stroke="#8c2f4b" strokeWidth="6" strokeLinecap="round" />
    <circle cx="32" cy="36" r="23" fill="#d6466f" />
    <circle cx="32" cy="36" r="17" fill="#fff9f3" />
    <path d="M22 29l6 3M42 29l-6 3" stroke="#241533" strokeWidth="2.500" strokeLinecap="round" />
    <circle cx="26" cy="35" r="2" fill="#241533" />
    <circle cx="38" cy="35" r="2" fill="#241533" />
    <path d="M26 45q6-6 12 0" fill="none" stroke="#241533" strokeWidth="2.500" strokeLinecap="round" />
  </Sprite>
);

export const Email = (p: SpriteProps) => (
  <Sprite {...p}>
    <rect x="5" y="15" width="54" height="37" rx="4" fill="#e9eef7" stroke="#7f8ba6" strokeWidth="2.500" />
    <path d="m6 18 26 20 26-20" fill="none" stroke="#7f8ba6" strokeWidth="2.500" />
    <circle cx="55" cy="16" r="8" fill="#d6466f" />
    <path d="M55 11v6m0 3v.2" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" />
  </Sprite>
);

export const Plate = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 120 30" aria-hidden="true" focusable="false" {...p}>
    <path d="M4 6h112c-6 14-24 20-56 20S10 20 4 6Z" fill="#dccbf7" />
    <ellipse cx="60" cy="7" rx="57" ry="6.500" fill="#fff9f3" stroke="#8f6acb" strokeWidth="2" />
  </svg>
);

/** The candle has feelings. Its face changes when it is out. */
export const FacedCandle = ({ lit, hue, ...p }: SVGProps<SVGSVGElement> & { lit: boolean; hue: string }) => (
  <svg viewBox="0 0 40 110" aria-hidden="true" focusable="false" {...p}>
    <rect x="9" y="42" width="22" height="68" rx="5" fill={hue} />
    <path d="M9 86 31 74v9L9 95ZM9 106l22-12v9l-13 7H9Z" fill="#fff9f3" opacity=".7" />
    <path d="M20 42v-8" stroke="#3d2856" strokeWidth="2.500" strokeLinecap="round" />
    {lit ? (
      <g className="flame">
        <path d="M20 2c10 13 11 32 0 34C9 34 10 15 20 2Z" fill="#f5a524" />
        <path d="M20 15c5 7 5 18 0 20-5-2-5-13 0-20Z" fill="#fff1b8" />
      </g>
    ) : (
      <path className="smoke" d="M20 31c-6-6 6-10 0-16s4-8 1-13" fill="none" stroke="#8d7ba8" strokeWidth="2.500" strokeLinecap="round" />
    )}
    {lit ? (
      <g fill="#241533">
        <circle cx="15.500" cy="55" r="1.900" />
        <circle cx="24.500" cy="55" r="1.900" />
        <path d="M14 60q6 7 12 0Z" />
      </g>
    ) : (
      <g fill="none" stroke="#241533" strokeWidth="1.800" strokeLinecap="round">
        <path d="m13.500 55 4 0M22.500 55l4 0M16 63q4-3 8 0" />
      </g>
    )}
  </svg>
);

/** A present with a face, for the game where it runs away. */
export const ShyGift = ({ tired, ...p }: SVGProps<SVGSVGElement> & { tired: boolean }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" {...p}>
    <path d="M34 88l-7 9M66 88l7 9" stroke="#5a3a80" strokeWidth="5" strokeLinecap="round" />
    <rect x="14" y="40" width="72" height="50" rx="6" fill="#dc8fc0" />
    <rect x="8" y="27" width="84" height="18" rx="5" fill="#f0b5d6" />
    <path d="M44 27h12v18H44Z" fill="#fff9f3" />
    <path d="M50 27C42 5 20 7 25 18c2 6 15 9 25 9Zm0 0C58 5 80 7 75 18c-2 6-15 9-25 9Z" fill="none" stroke="#fff9f3" strokeWidth="6" strokeLinejoin="round" />
    {tired ? (
      <g fill="none" stroke="#241533" strokeWidth="3" strokeLinecap="round">
        <path d="m31 58 9 3-9 4M69 58l-9 3 9 4" />
        <ellipse cx="50" cy="75" rx="6" ry="7" fill="#241533" />
        <path d="M83 52q5 8 0 9t0-9" fill="#8ec5f2" stroke="none" />
      </g>
    ) : (
      <g fill="#241533">
        <circle cx="36" cy="60" r="4" />
        <circle cx="64" cy="60" r="4" />
        <path d="M43 71q7 8 14 0" fill="none" stroke="#241533" strokeWidth="3" strokeLinecap="round" />
        <g fill="#c65b9b" opacity=".6">
          <circle cx="27" cy="69" r="5" />
          <circle cx="73" cy="69" r="5" />
        </g>
      </g>
    )}
  </svg>
);

export const Sock = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 110" aria-hidden="true" focusable="false" {...p}>
    <path d="M30 8h34v48l24 22c10 10 2 26-12 26-8 0-13-3-18-8L36 76c-4-4-6-8-6-14Z" fill="#b89be8" />
    <path d="M27 5h40v15H27Z" fill="#fff9f3" stroke="#8f6acb" strokeWidth="2" />
    <path d="M30 32h34v9H30ZM30 50h34v6l4 3H30Z" fill="#dc8fc0" />
    <path d="M76 70c-8 3-14 9-16 18" fill="none" stroke="#fff9f3" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

/** Smug until something goes wrong. */
export const Balloon = ({
  hue,
  mood = 'smug',
  ...p
}: SVGProps<SVGSVGElement> & { hue: string; mood?: 'smug' | 'worried' | 'panic' }) => (
  <svg viewBox="0 0 64 100" aria-hidden="true" focusable="false" {...p}>
    <path d="M32 74c-7 8 6 14 0 25" fill="none" stroke="#7a5fa3" strokeWidth="1.500" strokeLinecap="round" />
    <path d="M32 67l-6 9h12Z" fill={hue} />
    <path d="M32 3c17 0 28 13 28 30 0 19-16 37-28 37S4 52 4 33C4 16 15 3 32 3Z" fill={hue} />
    <path d="M60 33c0 19-16 37-28 37-5 0-11-3-16-9 20 4 36-12 38-44 4 4 6 10 6 16Z" fill="#241533" opacity=".13" />
    <path d="M13 28c1-8 6-14 13-16" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".6" />
    {mood === 'smug' && (
      <g fill="none" stroke="#241533" strokeWidth="2.400" strokeLinecap="round">
        <path d="M18 34h9M37 34h9" />
        <path d="M25 47q8 5 14-3" />
        <path d="M20 35.500a2.700 2.700 0 0 0 5 0ZM39 35.500a2.700 2.700 0 0 0 5 0Z" fill="#241533" strokeWidth="1" />
      </g>
    )}
    {mood === 'worried' && (
      <g fill="none" stroke="#241533" strokeWidth="2.400" strokeLinecap="round">
        <path d="m18 29 7-3M46 29l-7-3M26 49q6-5 12 0" />
        <g fill="#241533" stroke="none">
          <circle cx="23" cy="36" r="2.800" />
          <circle cx="41" cy="36" r="2.800" />
        </g>
      </g>
    )}
    {mood === 'panic' && (
      <g fill="#241533">
        <circle cx="22" cy="34" r="6" fill="#fff" />
        <circle cx="42" cy="34" r="6" fill="#fff" />
        <circle cx="22" cy="34" r="2.200" />
        <circle cx="42" cy="34" r="2.200" />
        <ellipse cx="32" cy="50" rx="4.500" ry="6" />
      </g>
    )}
  </svg>
);
