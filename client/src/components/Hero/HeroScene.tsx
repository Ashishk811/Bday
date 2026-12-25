import { AdaptiveDpr, Float, PerformanceMonitor, Sparkles } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import gsap from 'gsap';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import type { Quality } from '../../utils/webgl';
import { Cake } from '../BirthdayCake/Cake';
import {
  balloonGeometry,
  colors,
  glowTexture,
  heartGeometry,
  seeded,
  starGeometry,
} from '../BirthdayCake/geometry';
import { useDisposable } from '../BirthdayCake/useDisposable';
import { ContextLossWatcher } from '../shared/ContextLossWatcher';
import { StudioLight } from '../shared/StudioLight';

interface HeroSceneProps {
  pulse: number;
  active: boolean;
  still: boolean;
  quality: Quality;
  /** Where the hero text ends, in pixels from the top of the scene. */
  wordsEnd: number;
  onCakeClick: () => void;
  onLost: () => void;
}

/** How much of the scene the camera sees at the cake's distance. */
const VIEW_HEIGHT = 2 * 9.46 * Math.tan(THREE.MathUtils.degToRad(18));
const CAKE_HEIGHT = 4;

/** Turns the scene gently with the pointer, and further when it is dragged. */
function Stage({ children, around, still, wordsEnd }: { children: ReactNode; around: ReactNode; still: boolean; wordsEnd: number }) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const { width, height } = useThree((s) => s.size);
  const canvas = useThree((s) => s.gl.domElement);
  const invalidate = useThree((s) => s.invalidate);
  const pointer = useRef({ x: 0, y: 0 });
  const turn = useRef({ target: 0, current: 0 });

  // Wide screens: cake on the right, words on the left. Tall screens: cake under the words.
  const wide = width / height > 1.05;
  let scale = Math.min(1, width / height / 1.55);
  let position: [number, number, number] = [2.15 * Math.min(1.12, width / height / 1.6), -1.12, 0];
  if (!wide) {
    const unit = VIEW_HEIGHT / height;
    const floor = height - 84;
    scale = Math.min(1, ((floor - wordsEnd) * unit) / CAKE_HEIGHT, (width * unit) / 3.75);
    position = [0, (height / 2 - floor) * unit + 0.75 * scale, 0];
  }

  useEffect(() => {
    let last: number | null = null;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
      if (last !== null) {
        turn.current.target += (event.clientX - last) * 0.008;
        last = event.clientX;
        invalidate();
      }
    };
    const onDown = (event: PointerEvent) => {
      last = event.clientX;
    };
    const onUp = () => {
      last = null;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [canvas, invalidate]);

  useFrame((_, delta) => {
    if (!group.current || !spin.current) return;
    if (still) {
      turn.current.current = turn.current.target;
    } else {
      const ease = 1 - Math.exp(-delta * 4);
      group.current.rotation.y += (pointer.current.x * 0.14 - group.current.rotation.y) * ease;
      group.current.rotation.x += (pointer.current.y * 0.05 - group.current.rotation.x) * ease;
      turn.current.target += Math.min(delta, 0.05) * 0.1;
      turn.current.current += (turn.current.target - turn.current.current) * ease;
    }
    spin.current.rotation.y = turn.current.current;
  });

  return (
    <group ref={group} position={position} scale={scale}>
      <group ref={spin}>{children}</group>
      {around}
    </group>
  );
}

/** The cake as the centre of its own small solar system. */
function Orbits({ simple }: { simple: boolean }) {
  const rings = useRef<Array<THREE.Group | null>>([]);
  const heart = useDisposable(heartGeometry);
  const star = useDisposable(() => starGeometry());
  const planet = useDisposable(() => new THREE.SphereGeometry(0.16, 24, 18));

  useFrame((_, delta) => {
    rings.current.forEach((ring, i) => {
      if (ring) ring.rotation.z += Math.min(delta, 0.05) * (i % 2 ? -0.13 : 0.19);
    });
  });

  const orbits = [
    { radius: 2.3, tilt: [1.4, 0.1], bodies: [{ g: planet, c: colors.rose, s: 1 }, { g: star, c: colors.gold, s: 0.3 }] },
    { radius: 2.8, tilt: [1.36, -0.12], bodies: [{ g: heart, c: colors.pink, s: 0.3 }, { g: planet, c: colors.lavender, s: 1.25 }, { g: star, c: colors.gold, s: 0.22 }] },
  ] as const;

  return (
    <group position-y={0.75}>
      {orbits.map((orbit, i) => (
        <group key={orbit.radius} rotation={[orbit.tilt[0], orbit.tilt[1], 0]}>
          <mesh>
            <torusGeometry args={[orbit.radius, 0.007, 6, simple ? 90 : 140]} />
            <meshBasicMaterial color={colors.gold} transparent opacity={0.55} />
          </mesh>
          <group
            ref={(group) => {
              rings.current[i] = group;
            }}
          >
            {orbit.bodies.map((body, j) => {
              const a = (j / orbit.bodies.length) * Math.PI * 2 + i;
              return (
                <mesh
                  key={j}
                  geometry={body.g}
                  scale={body.s}
                  position={[Math.cos(a) * orbit.radius, Math.sin(a) * orbit.radius, 0]}
                  rotation={[-orbit.tilt[0], 0, 0]}
                >
                  <meshStandardMaterial color={body.c} roughness={0.35} metalness={body.c === colors.gold ? 0.75 : 0.05} />
                </mesh>
              );
            })}
          </group>
        </group>
      ))}
    </group>
  );
}

function Balloon({ position, color, scale, geometry }: { position: [number, number, number]; color: string; scale: number; geometry: THREE.BufferGeometry }) {
  const group = useRef<THREE.Group>(null);
  const string = useDisposable(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.66, 0),
      new THREE.Vector3(0.07, -1.1, 0),
      new THREE.Vector3(-0.06, -1.6, 0),
      new THREE.Vector3(0.03, -2.1, 0),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.006, 4);
  });

  const nudge = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (!group.current) return;
    gsap
      .timeline()
      .to(group.current.position, { y: 0.55, duration: 0.5, ease: 'power2.out' })
      .to(group.current.rotation, { z: 0.35, duration: 0.3, ease: 'power2.out' }, 0)
      .to(group.current.position, { y: 0, duration: 1.4, ease: 'sine.inOut' })
      .to(group.current.rotation, { z: 0, duration: 1.6, ease: 'elastic.out(1, 0.3)' }, 0.3);
  };

  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.7} position={position}>
      <group ref={group} scale={scale} onClick={nudge}>
        <mesh geometry={geometry}>
          <meshPhysicalMaterial color={color} roughness={0.22} clearcoat={1} clearcoatRoughness={0.15} />
        </mesh>
        <mesh position-y={-0.62}>
          <coneGeometry args={[0.05, 0.08, 12]} />
          <meshStandardMaterial color={color} roughness={0.4} />
        </mesh>
        <mesh geometry={string}>
          <meshBasicMaterial color={colors.lavender} transparent opacity={0.6} />
        </mesh>
      </group>
    </Float>
  );
}

function Balloons() {
  const geometry = useDisposable(balloonGeometry);
  const wide = useThree((s) => s.size.width / s.size.height > 1.05);
  const { width } = useThree((s) => s.viewport);
  const edge = width / 2;
  const items: Array<{ p: [number, number, number]; c: string; s: number }> = wide
    ? [
        { p: [edge * 0.93, 1.25, -1], c: colors.rose, s: 0.95 },
        { p: [edge * 0.72, 2.1, -2.4], c: colors.lavender, s: 0.95 },
        { p: [edge * 0.16, 1.75, -2.6], c: '#8464b8', s: 0.85 },
        { p: [-edge * 1.12, 2.35, -3], c: colors.pink, s: 0.8 },
      ]
    : [
        { p: [edge * 0.98, 0.15, -1.6], c: colors.rose, s: 0.68 },
        { p: [-edge * 1.02, -0.2, -1.8], c: colors.lavender, s: 0.68 },
        { p: [-edge * 1.05, 3.1, -3.2], c: '#8464b8', s: 0.6 },
      ];
  return items.map((b, i) => <Balloon key={`${wide}-${i}`} geometry={geometry} position={b.p} color={b.c} scale={b.s} />);
}

/** Hearts and stars drifting around the cake: two draw calls for all of them. */
function Drifters({ count }: { count: number }) {
  const hearts = useRef<THREE.InstancedMesh>(null);
  const stars = useRef<THREE.InstancedMesh>(null);
  const heart = useDisposable(heartGeometry);
  const star = useDisposable(() => starGeometry());
  const { width, height } = useThree((s) => s.viewport);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const items = useMemo(() => {
    const random = seeded(91);
    return Array.from({ length: count * 2 }, () => ({
      x: random() - 0.5,
      y: random() - 0.5,
      z: -random() * 3 - 1,
      size: 0.08 + random() * 0.14,
      phase: random() * 6.28,
      speed: 0.25 + random() * 0.35,
    }));
  }, [count]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    items.forEach((item, i) => {
      const mesh = i % 2 ? hearts.current : stars.current;
      dummy.position.set(
        item.x * width * 1.25 + Math.sin(t * item.speed + item.phase) * 0.2,
        item.y * height * 1.1 + Math.cos(t * item.speed * 0.8 + item.phase) * 0.28,
        item.z,
      );
      dummy.rotation.set(0, t * item.speed + item.phase, Math.sin(t * 0.4 + item.phase) * 0.3);
      dummy.scale.setScalar(item.size);
      dummy.updateMatrix();
      mesh?.setMatrixAt(i >> 1, dummy.matrix);
    });
    if (hearts.current) hearts.current.instanceMatrix.needsUpdate = true;
    if (stars.current) stars.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={hearts} args={[heart, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial color={colors.rose} roughness={0.35} emissive={colors.rose} emissiveIntensity={0.25} />
      </instancedMesh>
      <instancedMesh ref={stars} args={[star, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial color={colors.gold} metalness={0.6} roughness={0.3} emissive={colors.gold} emissiveIntensity={0.4} />
      </instancedMesh>
    </>
  );
}

function Halo() {
  const glow = useDisposable(glowTexture);
  return (
    <sprite position={[0, 1.1, -2.2]} scale={9}>
      <spriteMaterial map={glow} color={colors.lavender} transparent opacity={0.34} depthWrite={false} />
    </sprite>
  );
}

export default function HeroScene({ pulse, active, still, quality, wordsEnd, onCakeClick, onLost }: HeroSceneProps) {
  const high = quality === 'high';
  const [dpr, setDpr] = useState(Math.min(window.devicePixelRatio, high ? 1.75 : 1.5));

  return (
    <Canvas
      className="hero__canvas"
      shadows={high ? 'percentage' : false}
      dpr={dpr}
      frameloop={!active ? 'never' : still ? 'demand' : 'always'}
      camera={{ position: [0, 1.1, 9.4], fov: 36 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <ContextLossWatcher onLost={onLost} />
      {/* Slow devices get a softer picture instead of a stuttering one. */}
      <PerformanceMonitor onDecline={() => setDpr(1)} flipflops={1} />
      <AdaptiveDpr />

      <ambientLight intensity={0.2} color={colors.lavender} />
      <directionalLight
        position={[4.5, 7, 4]}
        intensity={3.1}
        color="#fff1dc"
        castShadow={high}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={5}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      <directionalLight position={[-6, 3, -4]} intensity={2.4} color={colors.lavender} />
      <StudioLight />

      <Stage still={still} wordsEnd={wordsEnd} around={<Orbits simple={!high} />}>
        <Halo />
        <group
          onClick={(event) => {
            // Ignore the click that ends a drag.
            if (event.delta > 8) return;
            event.stopPropagation();
            onCakeClick();
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = '';
          }}
        >
          <Cake pulse={pulse} shadows={high} />
        </group>
        <Sparkles count={high ? 46 : 22} scale={[5.5, 4.2, 4]} position-y={1.4} size={3.2} speed={0.35} color={colors.gold} opacity={0.8} />
      </Stage>
      <Balloons />
      <Drifters count={high ? 9 : 5} />
    </Canvas>
  );
}
