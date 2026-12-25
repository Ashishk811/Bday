import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec3 p = position;
    float depth = (p.z + 6.0) / 6.0;
    // Nearer stars slide faster than distant ones, and wrap around at the edges.
    p.y = mod(p.y + uScroll * (0.6 + depth * 2.6) + 6.0, 12.0) - 6.0;
    p.x += sin(uTime * 0.08 + aPhase) * 0.12;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (9.0 / -mv.z);
    vAlpha = 0.35 + 0.6 * pow(0.5 + 0.5 * sin(uTime * 0.9 + aPhase * 3.0), 2.0);
    vColor = aColor;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float glow = pow(max(0.0, 1.0 - d), 2.4) + smoothstep(0.28, 0.0, d) * 0.7;
    gl_FragColor = vec4(vColor, glow * vAlpha);
    #include <colorspace_fragment>
  }
`;

const palette = ['#ffffff', '#ffffff', '#ffffff', '#8a62c6', '#fff0c9'].map((c) => new THREE.Color(c));

function Stars({ count, still }: { count: number; still: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const invalidate = useThree((s) => s.invalidate);

  const { position, size, phase, color } = useMemo(() => {
    const position = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    const color = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      position.set([(Math.random() - 0.5) * 20, (Math.random() - 0.5) * 12, -Math.random() * 6], i * 3);
      size[i] = Math.random() < 0.08 ? 13 + Math.random() * 8 : 3.5 + Math.random() * 4.5;
      phase[i] = Math.random() * Math.PI * 2;
      palette[Math.floor(Math.random() * palette.length)]!.toArray(color, i * 3);
    }
    return { position, size, phase, color };
  }, [count]);

  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uScroll: { value: 0 }, uPixelRatio: { value: 1 } }), []);

  useEffect(() => {
    if (!still) return;
    invalidate();
  }, [still, invalidate]);

  useFrame(({ gl }, delta) => {
    const u = material.current?.uniforms;
    if (!u) return;
    u.uTime!.value += Math.min(delta, 0.1);
    u.uPixelRatio!.value = gl.getPixelRatio();
    const target = window.scrollY / window.innerHeight;
    u.uScroll!.value += (target - u.uScroll!.value) * 0.08;
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[position, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[size, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phase, 1]} />
        <bufferAttribute attach="attributes-aColor" args={[color, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </points>
  );
}

/** The whole sky is one draw call, moved entirely on the graphics card. */
export default function StarField({ still }: { still: boolean }) {
  const count = window.innerWidth < 768 ? 110 : 220;
  return (
    <Canvas
      className="background__canvas"
      frameloop={still ? 'demand' : 'always'}
      dpr={[1, 1.25]}
      camera={{ position: [0, 0, 5], fov: 60 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      style={{ pointerEvents: 'none' }}
    >
      <Stars count={count} still={still} />
    </Canvas>
  );
}
