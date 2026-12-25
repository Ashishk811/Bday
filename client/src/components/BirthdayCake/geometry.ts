import * as THREE from 'three';

export const colors = {
  plum: '#241533',
  royal: '#5a3a80',
  lavender: '#bca7e8',
  pink: '#f4ddeb',
  rose: '#e9b9d3',
  gold: '#e8c98b',
  cream: '#fff9f3',
};

/** Small repeatable random numbers, so the cake looks the same on every visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** A cake tier: a cylinder with softly rounded edges, standing on y = 0. */
export function tierGeometry(radius: number, height: number, bevel = 0.07) {
  const points = [new THREE.Vector2(0, 0), new THREE.Vector2(radius - bevel, 0)];
  for (let i = 0; i <= 5; i += 1) {
    const a = -Math.PI / 2 + (i / 5) * (Math.PI / 2);
    points.push(new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, bevel + Math.sin(a) * bevel));
  }
  for (let i = 0; i <= 5; i += 1) {
    const a = (i / 5) * (Math.PI / 2);
    points.push(new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, height - bevel + Math.sin(a) * bevel));
  }
  points.push(new THREE.Vector2(0, height));
  return new THREE.LatheGeometry(points, 72);
}

/**
 * Poured icing: a smooth skin over the top of a tier that runs down the side in
 * drops of uneven length. One mesh, built by sweeping a profile around the tier.
 */
export function icingGeometry(radius: number, drops: number, length: number, seed: number) {
  const random = seeded(seed);
  const around = drops * 14;
  const reach = Array.from({ length: drops }, () => length * (0.35 + random() * 0.65));

  const vertices: number[] = [];
  const indices: number[] = [];
  let ring = 0;

  for (let i = 0; i < around; i += 1) {
    const angle = (i / around) * Math.PI * 2;
    const position = (i / around) * drops;
    const drop = Math.floor(position);
    const bump = Math.pow(Math.sin((position - drop) * Math.PI), 1.15);
    const fall = 0.09 + reach[drop]! * bump;
    const thick = 0.035 + 0.03 * bump;

    const profile: Array<[number, number]> = [
      [0, 0.04],
      [radius * 0.6, 0.045],
      [radius - 0.09, 0.045],
      [radius - 0.02, 0.03],
      [radius + thick * 0.8, -0.02],
      [radius + thick, -0.07],
      [radius + thick, -fall * 0.6],
      [radius + thick * 1.25, -fall + 0.03],
      [radius + thick * 0.9, -fall - 0.015],
      [radius - 0.02, -fall - 0.02],
    ];
    ring = profile.length;
    for (const [r, y] of profile) vertices.push(Math.cos(angle) * r, y, Math.sin(angle) * r);
  }
  for (let i = 0; i < around; i += 1) {
    const next = (i + 1) % around;
    for (let j = 0; j < ring - 1; j += 1) {
      const a = i * ring + j;
      const b = next * ring + j;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** A piped cream kiss. */
export function kissGeometry() {
  const points: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const ripple = 1 + 0.1 * Math.sin(t * Math.PI * 5);
    points.push(new THREE.Vector2(0.1 * Math.pow(1 - t, 0.75) * ripple + 0.002, t * 0.17));
  }
  return new THREE.LatheGeometry(points, 14);
}

export function flameGeometry() {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    points.push(new THREE.Vector2(Math.sin(Math.pow(t, 0.62) * Math.PI) * 0.055 + 0.0005, t * 0.24));
  }
  return new THREE.LatheGeometry(points, 14);
}

export function balloonGeometry() {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i <= 26; i += 1) {
    const t = (i / 26) * Math.PI;
    const y = -Math.cos(t);
    const taper = y < 0 ? 1 + y * 0.2 : 1;
    points.push(new THREE.Vector2(Math.sin(t) * 0.5 * taper + 0.0005, y * 0.6));
  }
  return new THREE.LatheGeometry(points, 32);
}

const solid = (shape: THREE.Shape, depth: number, bevel: number) => {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geometry.center();
  return geometry;
};

export function heartGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.42);
  s.bezierCurveTo(-0.18, -0.24, -0.52, -0.02, -0.5, 0.24);
  s.bezierCurveTo(-0.48, 0.5, -0.14, 0.54, 0, 0.28);
  s.bezierCurveTo(0.14, 0.54, 0.48, 0.5, 0.5, 0.24);
  s.bezierCurveTo(0.52, -0.02, 0.18, -0.24, 0, -0.42);
  return solid(s, 0.12, 0.07);
}

export function starGeometry(inner = 0.24) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 ? inner : 0.5;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return solid(s, 0.1, 0.045);
}

/** Soft round glow, drawn once and shared by flames and halos. */
export function glowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  gradient.addColorStop(0.6, 'rgba(255,255,255,0.1)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}
