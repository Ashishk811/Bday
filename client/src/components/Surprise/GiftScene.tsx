import { useGSAP } from '@gsap/react';
import { RoundedBox } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { colors, glowTexture, heartGeometry, seeded, starGeometry } from '../BirthdayCake/geometry';
import { useDisposable } from '../BirthdayCake/useDisposable';
import type { Quality } from '../../utils/webgl';
import { ContextLossWatcher } from '../shared/ContextLossWatcher';
import { StudioLight } from '../shared/StudioLight';
import { Fireworks } from './Fireworks';

interface GiftSceneProps {
  /** Counts how often the gift has been opened. Zero means it is still closed. */
  run: number;
  active: boolean;
  still: boolean;
  quality: Quality;
  onOpen: () => void;
  onLost: () => void;
}

const beamVertex = /* glsl */ `
  varying float vHeight;
  varying float vFacing;
  void main() {
    vHeight = uv.y;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vFacing = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
    gl_Position = projectionMatrix * mv;
  }
`;

// Fades towards the top and towards the sides, so the light has no hard outline.
const beamFragment = /* glsl */ `
  uniform float uStrength;
  varying float vHeight;
  varying float vFacing;
  void main() {
    float alpha = pow(1.0 - vHeight, 1.6) * pow(vFacing, 2.2) * uStrength;
    gl_FragColor = vec4(1.0, 0.86, 0.6, alpha);
    #include <colorspace_fragment>
  }
`;

const SIZE = 1.7;
const BODY = 1.25;

/** Hearts and stars that leave the box together and keep drifting upwards. */
function Released({ progress, count }: { progress: React.RefObject<{ value: number }>; count: number }) {
  const hearts = useRef<THREE.InstancedMesh>(null);
  const stars = useRef<THREE.InstancedMesh>(null);
  const heart = useDisposable(heartGeometry);
  const star = useDisposable(() => starGeometry());
  const dummy = useMemo(() => new THREE.Object3D(), []);
  // Wide screens have room beside the message, so most shapes fly past it instead of over it.
  const spread = useThree((s) => (s.size.width > s.size.height ? 1.9 : 1));
  const items = useMemo(() => {
    const random = seeded(53);
    return Array.from({ length: count * 2 }, () => ({
      angle: random() * Math.PI * 2,
      reach: 0.9 + random() * 2.4,
      lift: 1.8 + random() * 2.6,
      size: 0.14 + random() * 0.2,
      spin: (random() - 0.5) * 6,
      late: random() * 0.12,
    }));
  }, [count]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    items.forEach((item, i) => {
      const p = Math.max(0, progress.current.value - item.late) / (1 - item.late);
      const out = 1 - Math.pow(1 - p, 4);
      dummy.position.set(
        Math.sign(Math.cos(item.angle)) * Math.pow(Math.abs(Math.cos(item.angle)), 0.6) * item.reach * spread * out + Math.sin(t + i) * 0.12 * out,
        BODY * 0.8 + item.lift * out + p * 1.2,
        Math.sin(item.angle) * item.reach * out * 0.5,
      );
      dummy.rotation.set(0, item.spin * p + t * 0.4, Math.sin(t * 0.7 + i) * 0.3);
      dummy.scale.setScalar(p <= 0 || p >= 1 ? 0.0001 : item.size * Math.min(1, p * 14) * Math.min(1, (1 - p) * 5));
      dummy.updateMatrix();
      (i % 2 ? hearts : stars).current?.setMatrixAt(i >> 1, dummy.matrix);
    });
    if (hearts.current) hearts.current.instanceMatrix.needsUpdate = true;
    if (stars.current) stars.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={hearts} args={[heart, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial color={colors.rose} roughness={0.3} emissive={colors.rose} emissiveIntensity={0.35} />
      </instancedMesh>
      <instancedMesh ref={stars} args={[star, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial color={colors.gold} roughness={0.3} metalness={0.5} emissive={colors.gold} emissiveIntensity={0.5} />
      </instancedMesh>
    </>
  );
}

const Gold = () => <meshStandardMaterial color={colors.gold} metalness={0.7} roughness={0.28} />;

function Bow() {
  const loop = useDisposable(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        [0, 0, 0], [0.3, 0.26, 0.05], [0.62, 0.34, 0.02], [0.7, 0.16, -0.02], [0.4, 0.02, -0.04],
      ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      true,
    );
    return new THREE.TubeGeometry(curve, 48, 0.055, 10, true);
  });
  return (
    <group position-y={0.2}>
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle) => (
        <mesh key={angle} geometry={loop} rotation-y={angle + 0.4} scale={[0.85, 1, 2.2]}>
          <Gold />
        </mesh>
      ))}
      <mesh position-y={0.06} scale={[1, 0.8, 1]}>
        <sphereGeometry args={[0.13, 20, 16]} />
        <Gold />
      </mesh>
    </group>
  );
}

function Gift({ run, still, onOpen, count }: { run: number; still: boolean; onOpen: () => void; count: number }) {
  const { width, height } = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const box = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const inside = useRef<THREE.PointLight>(null);
  const beam = useRef({ value: 0 });
  const halo = useRef<THREE.SpriteMaterial>(null);
  const released = useRef({ value: 0 });
  const glow = useDisposable(glowTexture);
  const beamMaterial = useRef<THREE.ShaderMaterial>(null);
  const beamUniforms = useMemo(() => ({ uStrength: { value: 0 } }), []);

  useGSAP(
    () => {
      if (!box.current || !lid.current || !inside.current) return;
      const l = lid.current;
      gsap.set(l.position, { x: 0, y: BODY + 0.02, z: 0 });
      gsap.set(l.rotation, { x: 0, y: 0, z: 0 });
      gsap.set(box.current.rotation, { z: 0 });
      gsap.set(inside.current, { intensity: 0 });
      beam.current.value = 0;
      released.current.value = 0;
      invalidate();
      if (run === 0) return;

      const resting = width > height ? { x: 1.6, y: 0.24, z: 0.45 } : { x: 1.15, y: 0.2, z: 1.15 };
      if (still) {
        gsap.set(l.position, resting);
        gsap.set(l.rotation, { z: -0.5, y: 0.4 });
        gsap.set(inside.current, { intensity: 14 });
        beam.current.value = 0.3;
        invalidate();
        return;
      }

      gsap
        .timeline()
        .to(box.current.rotation, { z: 0.05, duration: 0.07, repeat: 7, yoyo: true, ease: 'sine.inOut' })
        .to(box.current.scale, { y: 0.9, x: 1.05, z: 1.05, duration: 0.16, ease: 'power2.in' }, 0.42)
        .to(box.current.scale, { y: 1, x: 1, z: 1, duration: 0.9, ease: 'elastic.out(1, 0.4)' }, 0.6)
        .to(l.position, { y: BODY + 2.1, x: 0.7, duration: 0.55, ease: 'power3.out' }, 0.6)
        .to(l.rotation, { z: -2.6, x: 0.7, duration: 1.15, ease: 'none' }, 0.6)
        .to(l.position, { ...resting, duration: 0.6, ease: 'power2.in' }, 1.15)
        .to(l.rotation, { z: -0.5, x: 0, y: 0.4, duration: 0.45, ease: 'back.out(2)' }, 1.72)
        .to(inside.current, { intensity: 26, duration: 0.25, ease: 'power2.out' }, 0.6)
        .to(inside.current, { intensity: 12, duration: 1.6 }, 1)
        .to(beam.current, { value: 0.8, duration: 0.3 }, 0.6)
        .to(beam.current, { value: 0.34, duration: 1.8 }, 1.1)
        .to(released.current, { value: 1, duration: 8, ease: 'none' }, 0.62);
    },
    { dependencies: [run, still], revertOnUpdate: true },
  );

  useFrame(({ clock }) => {
    if (!box.current) return;
    const t = clock.elapsedTime;
    if (!still) box.current.rotation.y = -0.55 + Math.sin(t * 0.5) * 0.16;
    if (beamMaterial.current) beamMaterial.current.uniforms.uStrength!.value = beam.current.value;
    if (halo.current) halo.current.opacity = 0.42 + Math.sin(t * 1.8) * 0.1;
  });

  const scale = Math.min(0.9, (width / height) * 1.5);

  return (
    <group position={[0, -1.75, 0]} scale={scale}>
      <sprite position={[0, 0.8, -1.8]} scale={7.5}>
        <spriteMaterial ref={halo} map={glow} color={colors.gold} transparent opacity={0.42} depthWrite={false} />
      </sprite>
      <group
        ref={box}
        rotation-y={-0.55}
        onClick={(event) => {
          event.stopPropagation();
          onOpen();
        }}
        onPointerOver={() => {
          document.body.style.cursor = run === 0 ? 'pointer' : '';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        <RoundedBox args={[SIZE, BODY, SIZE]} radius={0.05} smoothness={3} position-y={BODY / 2}>
          <meshStandardMaterial color="#e3d3fa" roughness={0.45} />
        </RoundedBox>
        <mesh position-y={BODY + 0.004} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[SIZE - 0.16, SIZE - 0.16]} />
          <meshBasicMaterial color="#fff1cf" toneMapped={false} />
        </mesh>
        {[0, Math.PI / 2].map((angle) => (
          <group key={angle} rotation-y={angle}>
            {[1, -1].map((side) => (
              <mesh key={side} position={[0, BODY / 2, side * (SIZE / 2 + 0.006)]}>
                <boxGeometry args={[0.3, BODY - 0.01, 0.02]} />
                <Gold />
              </mesh>
            ))}
          </group>
        ))}
        <group ref={lid} position-y={BODY + 0.02}>
          <RoundedBox args={[SIZE + 0.16, 0.34, SIZE + 0.16]} radius={0.05} smoothness={3} position-y={0.05}>
            <meshStandardMaterial color="#f3eafe" roughness={0.4} />
          </RoundedBox>
          {[0, Math.PI / 2].map((angle) => (
            <mesh key={angle} rotation-y={angle} position-y={0.05}>
              <boxGeometry args={[0.32, 0.36, SIZE + 0.19]} />
              <Gold />
            </mesh>
          ))}
          <Bow />
        </group>
        <mesh position-y={BODY + 1.5}>
          <cylinderGeometry args={[1.7, 0.72, 3, 40, 1, true]} />
          <shaderMaterial
            ref={beamMaterial}
            uniforms={beamUniforms}
            vertexShader={beamVertex}
            fragmentShader={beamFragment}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <pointLight ref={inside} position-y={BODY + 0.5} color="#ffd48a" intensity={0} distance={7} />
      </group>
      <Released progress={released} count={count} />
    </group>
  );
}

export default function GiftScene({ run, active, still, quality, onOpen, onLost }: GiftSceneProps) {
  const high = quality === 'high';
  return (
    <Canvas
      className="surprise__canvas"
      dpr={[1, high ? 1.75 : 1.5]}
      frameloop={!active ? 'never' : still ? 'demand' : 'always'}
      camera={{ position: [0, 0.7, 9], fov: 36 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <ContextLossWatcher onLost={onLost} />
      <ambientLight intensity={0.5} color={colors.lavender} />
      <directionalLight position={[3, 6, 5]} intensity={2} color="#fff1dc" />
      <StudioLight />
      <Gift run={run} still={still} onOpen={onOpen} count={high ? 22 : 14} />
      {!still && <Fireworks run={run} shells={high ? 12 : 8} />}
    </Canvas>
  );
}
