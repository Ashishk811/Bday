import { Environment, Lightformer } from '@react-three/drei';
import { colors } from '../BirthdayCake/geometry';

/** Reflections made from a few glowing panels, so no large environment image has to be downloaded. */
export function StudioLight() {
  return (
    <Environment resolution={64} frames={1} environmentIntensity={0.6}>
      <Lightformer intensity={2.2} color={colors.cream} position={[0, 4, 3]} scale={[7, 3, 1]} />
      <Lightformer intensity={1.8} color={colors.lavender} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
      <Lightformer intensity={1.6} color={colors.pink} position={[5, 1, 2]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
      <Lightformer intensity={0.7} color={colors.gold} position={[0, 0, -6]} scale={[8, 5, 1]} />
      <Lightformer form="ring" intensity={2} color={colors.cream} position={[2, 3, 5]} scale={1.4} />
    </Environment>
  );
}
