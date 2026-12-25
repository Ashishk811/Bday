import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

export interface Placement {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
}

interface InstancesProps {
  geometry: THREE.BufferGeometry;
  placements: Placement[];
  metal?: boolean;
  glow?: number;
}

/** Draws many copies of one shape in a single call. */
export function Instances({ geometry, placements, metal = false, glow = 0 }: InstancesProps) {
  const mesh = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const target = mesh.current;
    if (!target) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    placements.forEach((p, i) => {
      dummy.position.set(...p.position);
      dummy.rotation.set(...(p.rotation ?? [0, 0, 0]));
      dummy.scale.setScalar(p.scale ?? 1);
      dummy.updateMatrix();
      target.setMatrixAt(i, dummy.matrix);
      target.setColorAt(i, color.set(p.color ?? '#ffffff'));
    });
    target.instanceMatrix.needsUpdate = true;
    if (target.instanceColor) target.instanceColor.needsUpdate = true;
    target.computeBoundingSphere();
  }, [placements]);

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, placements.length]}>
      <meshStandardMaterial
        metalness={metal ? 0.85 : 0}
        roughness={metal ? 0.28 : 0.45}
        emissive={glow ? '#e8c98b' : '#000000'}
        emissiveIntensity={glow}
      />
    </instancedMesh>
  );
}
