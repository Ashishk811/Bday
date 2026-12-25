import { useGSAP } from '@gsap/react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  colors,
  flameGeometry,
  glowTexture,
  icingGeometry,
  kissGeometry,
  seeded,
  starGeometry,
  tierGeometry,
} from './geometry';
import { Instances, type Placement } from './Instances';
import { useDisposable } from './useDisposable';

const tiers = [
  { radius: 1.4, height: 0.82, y: 0, color: colors.royal, icing: colors.lavender, drops: 17, reach: 0.36 },
  { radius: 1.0, height: 0.7, y: 0.82, color: colors.lavender, icing: colors.cream, drops: 13, reach: 0.3 },
  { radius: 0.62, height: 0.6, y: 1.52, color: colors.pink, icing: colors.gold, drops: 9, reach: 0.26 },
] as const;

const TOP = 2.12;
const CANDLES = 6;

const ringOf = (count: number, radius: number, y: number, make: (i: number) => Partial<Placement> = () => ({})): Placement[] =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return { position: [Math.cos(a) * radius, y, Math.sin(a) * radius], ...make(i) };
  });

/** Tiny gold stars scattered over the dark bottom tier, like a night sky. */
function skySprinkles(): Placement[] {
  const random = seeded(29);
  return Array.from({ length: 54 }, () => {
    const a = random() * Math.PI * 2;
    const r = tiers[0].radius + 0.008;
    return {
      position: [Math.sin(a) * r, 0.14 + random() * 0.4, Math.cos(a) * r],
      rotation: [0, a, random() * Math.PI],
      scale: 0.035 + random() * 0.06,
      color: random() > 0.3 ? colors.gold : colors.cream,
    };
  });
}

interface CakeProps {
  /** Each increase blows the candles out and lights them again. */
  pulse: number;
  shadows: boolean;
}

export function Cake({ pulse, shadows }: CakeProps) {
  const root = useRef<THREE.Group>(null);
  const tierRefs = useRef<Array<THREE.Group | null>>([]);
  const flames = useRef<Array<THREE.Group | null>>([]);
  const light = useRef<THREE.PointLight>(null);
  const topper = useRef<THREE.Group>(null);
  /** 1 is a full flame, 0 is out. Kept outside React because it changes on every frame. */
  const burning = useRef(Array.from({ length: CANDLES }, () => ({ value: 1 })));
  const invalidate = useThree((s) => s.invalidate);

  const kiss = useDisposable(kissGeometry);
  const pearl = useDisposable(() => new THREE.SphereGeometry(0.045, 12, 10));
  const star = useDisposable(() => starGeometry());
  const flame = useDisposable(flameGeometry);
  const glow = useDisposable(glowTexture);
  const candle = useDisposable(() => new THREE.CylinderGeometry(0.038, 0.038, 0.42, 14));
  const stripe = useDisposable(() => {
    const points = Array.from({ length: 40 }, (_, i) => {
      const t = i / 39;
      return new THREE.Vector3(Math.cos(t * 20) * 0.038, (t - 0.5) * 0.4, Math.sin(t * 20) * 0.038);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 80, 0.008, 5);
  });
  const stand = useDisposable(
    () =>
      new THREE.LatheGeometry(
        [
          [0, -0.62], [0.72, -0.62], [0.76, -0.58], [0.62, -0.53], [0.24, -0.46], [0.15, -0.36], [0.2, -0.22],
          [0.5, -0.13], [1.72, -0.09], [1.8, -0.05], [1.8, -0.015], [1.76, 0], [0, 0],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        72,
      ),
  );
  const geometries = tiers.map((t, i) => ({
    // The number of tiers never changes, so these hooks always run in the same order.
    // eslint-disable-next-line react-hooks/rules-of-hooks
    body: useDisposable(() => tierGeometry(t.radius, t.height)),
    // eslint-disable-next-line react-hooks/rules-of-hooks
    icing: useDisposable(() => icingGeometry(t.radius, t.drops, t.reach, 11 + i * 7)),
  }));

  const decoration = useMemo(
    () => ({
      sprinkles: skySprinkles(),
      kisses: [
        ...ringOf(20, 1.2, 0.86, (i) => ({ color: i % 2 ? colors.cream : colors.rose, scale: 1.05 })),
        ...ringOf(14, 0.81, 1.56, (i) => ({ color: i % 2 ? colors.lavender : colors.cream, scale: 0.9 })),
      ],
      pearls: [
        ...ringOf(68, 1.43, 0.035, () => ({ color: colors.gold })),
        ...ringOf(52, 1.05, 0.875, () => ({ color: colors.gold, scale: 0.8 })),
        ...ringOf(34, 0.655, 1.575, () => ({ color: colors.gold, scale: 0.7 })),
      ],
    }),
    [],
  );

  useGSAP(
    () => {
      if (pulse === 0 || !root.current) return;
      const parts = tierRefs.current.filter((t) => t !== null);
      gsap
        .timeline({ onUpdate: invalidate })
        .to(burning.current, { value: 0, duration: 0.16, stagger: 0.05, ease: 'power2.in' })
        .to(parts.map((p) => p.scale), { y: 0.88, x: 1.05, z: 1.05, duration: 0.16, stagger: 0.04, ease: 'power2.out' }, 0)
        .to(parts.map((p) => p.scale), { y: 1, x: 1, z: 1, duration: 1.1, stagger: 0.05, ease: 'elastic.out(1, 0.35)' }, 0.2)
        .to(root.current.rotation, { y: '+=6.2832', duration: 2, ease: 'power3.inOut' }, 0.1)
        .to(burning.current, { value: 1, duration: 0.6, stagger: 0.16, ease: 'back.out(3)' }, 1.3);
    },
    { dependencies: [pulse] },
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    let total = 0;
    flames.current.forEach((group, i) => {
      if (!group) return;
      const amount = Math.max(0.0001, burning.current[i]!.value);
      const flicker = 1 + Math.sin(t * 9 + i * 1.9) * 0.07 + Math.sin(t * 15.7 + i * 3.1) * 0.05;
      group.scale.set(amount, amount * flicker, amount);
      group.rotation.z = Math.sin(t * 2.3 + i) * 0.09;
      total += amount * flicker;
    });
    if (light.current) light.current.intensity = (total / CANDLES) * 7;
    if (topper.current) topper.current.rotation.y = Math.sin(t * 0.55) * 0.75;
  });

  return (
    <group ref={root}>
      <mesh geometry={stand} receiveShadow={shadows}>
        <meshStandardMaterial color={colors.gold} metalness={0.85} roughness={0.3} />
      </mesh>

      {tiers.map((tier, i) => (
        <group
          key={tier.y}
          ref={(group) => {
            tierRefs.current[i] = group;
          }}
          position-y={tier.y}
        >
          <mesh geometry={geometries[i]!.body} castShadow={shadows} receiveShadow={shadows}>
            <meshStandardMaterial color={tier.color} roughness={0.62} />
          </mesh>
          <mesh geometry={geometries[i]!.icing} position-y={tier.height} castShadow={shadows} receiveShadow={shadows}>
            <meshStandardMaterial color={tier.icing} roughness={0.28} metalness={i === 2 ? 0.75 : 0} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      <Instances geometry={kiss} placements={decoration.kisses} />
      <Instances geometry={pearl} placements={decoration.pearls} metal />
      <Instances geometry={star} placements={decoration.sprinkles} metal glow={0.35} />

      <group ref={topper} position-y={TOP + 0.62}>
        <mesh geometry={star} scale={0.52}>
          <meshStandardMaterial color={colors.gold} metalness={0.8} roughness={0.25} emissive={colors.gold} emissiveIntensity={0.25} />
        </mesh>
        <mesh position-y={-0.4}>
          <cylinderGeometry args={[0.012, 0.012, 0.5, 8]} />
          <meshStandardMaterial color={colors.gold} metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {Array.from({ length: CANDLES }, (_, i) => {
        const a = (i / CANDLES) * Math.PI * 2 + 0.3;
        return (
          <group key={i} position={[Math.cos(a) * 0.42, TOP + 0.22, Math.sin(a) * 0.42]}>
            <mesh geometry={candle}>
              <meshStandardMaterial color={i % 2 ? colors.cream : colors.lavender} roughness={0.5} />
            </mesh>
            <mesh geometry={stripe}>
              <meshStandardMaterial color={colors.gold} metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position-y={0.235}>
              <cylinderGeometry args={[0.005, 0.005, 0.06, 6]} />
              <meshBasicMaterial color="#3a2530" />
            </mesh>
            <group
              ref={(group) => {
                flames.current[i] = group;
              }}
              position-y={0.24}
            >
              <mesh geometry={flame}>
                <meshBasicMaterial color="#ffc766" toneMapped={false} />
              </mesh>
              <mesh geometry={flame} scale={[0.55, 0.6, 0.55]} position-y={0.012}>
                <meshBasicMaterial color="#fffbe8" toneMapped={false} depthTest={false} transparent />
              </mesh>
              <sprite position-y={0.1} scale={0.85}>
                <spriteMaterial map={glow} color="#ffb35c" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
              </sprite>
            </group>
          </group>
        );
      })}
      <pointLight ref={light} position={[0, TOP + 0.75, 0]} color="#ffc27a" intensity={7} distance={6} decay={2} />
    </group>
  );
}
