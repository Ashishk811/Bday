import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const RISE = 0.75;
const LIFE = 1.9;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute vec3 aBurst;
  attribute vec3 aVelocity;
  attribute vec3 aColor;
  attribute float aStart;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float t = uTime - aStart;
    vec3 p = aBurst;
    float size = 0.0;
    vAlpha = 0.0;
    if (t > 0.0 && t < ${RISE.toFixed(2)}) {
      // Climbing together as one spark.
      float k = t / ${RISE.toFixed(2)};
      p.y = mix(aBurst.y - 5.0, aBurst.y, 1.0 - pow(1.0 - k, 2.2)) - length(aVelocity) * 0.12 * (1.0 - k);
      size = 3.0;
      vAlpha = 0.12;
    } else if (t >= ${RISE.toFixed(2)} && t < ${(RISE + LIFE).toFixed(2)}) {
      float b = t - ${RISE.toFixed(2)};
      float k = b / ${LIFE.toFixed(2)};
      p += aVelocity * (1.0 - exp(-b * 2.6)) - vec3(0.0, 0.42 * b * b, 0.0);
      size = mix(13.0, 4.0, k);
      vAlpha = pow(1.0 - k, 1.1) * (0.75 + 0.25 * sin(b * 40.0 + aStart * 50.0 + aVelocity.x * 30.0));
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = size * uPixelRatio * (10.0 / -mv.z);
    vColor = aColor;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4(vColor, pow(max(0.0, 1.0 - d), 1.6) * vAlpha);
    #include <colorspace_fragment>
  }
`;

const palette = ['#f7dfa8', '#cdb8ff', '#ffd1ea', '#fff9f3', '#f2a9d3'].map((c) => new THREE.Color(c));

interface FireworksProps {
  /** Each new number starts the display again. Zero means nothing has started. */
  run: number;
  shells: number;
}

/** All shells are a single draw call, and their flight is worked out on the graphics card. */
export function Fireworks({ run, shells }: FireworksProps) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const { width, height } = useThree((s) => s.viewport);
  const uniforms = useMemo(() => ({ uTime: { value: -1 }, uPixelRatio: { value: 1 } }), []);

  const data = useMemo(() => {
    const perShell = 90;
    const count = shells * perShell;
    const arrays = {
      burst: new Float32Array(count * 3),
      velocity: new Float32Array(count * 3),
      color: new Float32Array(count * 3),
      start: new Float32Array(count),
    };
    const direction = new THREE.Vector3();
    for (let s = 0; s < shells; s += 1) {
      const side = s % 2 ? 1 : -1;
      const centre = [side * width * (0.1 + Math.random() * 0.42), height * (0.22 + Math.random() * 0.26), -3];
      const start = 0.25 + s * 0.42 + Math.random() * 0.2;
      const main = palette[s % palette.length]!;
      const accent = palette[(s + 2) % palette.length]!;
      const power = 1.3 + Math.random() * 0.8;
      for (let i = 0; i < perShell; i += 1) {
        const n = s * perShell + i;
        direction.randomDirection().multiplyScalar(power * (0.82 + Math.random() * 0.2));
        arrays.burst.set(centre, n * 3);
        direction.toArray(arrays.velocity, n * 3);
        (i % 4 === 0 ? accent : main).toArray(arrays.color, n * 3);
        arrays.start[n] = start;
      }
    }
    return arrays;
    // A new run gets new positions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, shells, width > height]);

  useEffect(() => {
    if (material.current) material.current.uniforms.uTime!.value = run > 0 ? 0 : -1;
  }, [run]);

  useFrame(({ gl }, delta) => {
    const u = material.current?.uniforms;
    if (!u || u.uTime!.value < 0) return;
    u.uTime!.value += Math.min(delta, 0.05);
    u.uPixelRatio!.value = gl.getPixelRatio();
  });

  return (
    <points key={run} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.burst, 3]} />
        <bufferAttribute attach="attributes-aBurst" args={[data.burst, 3]} />
        <bufferAttribute attach="attributes-aVelocity" args={[data.velocity, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[data.color, 3]} />
        <bufferAttribute attach="attributes-aStart" args={[data.start, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
