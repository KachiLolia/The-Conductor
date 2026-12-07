import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRideStore } from '../../store/rideStore';

/**
 * Sequence 6: Your Stop (0.86 -> 1.00)
 * Smoothly decelerates the bus to a halt before the rear doors open for exit.
 */
export function StopSix({ busGroupRef }: { busGroupRef: React.RefObject<THREE.Group | null> }) {
  useFrame((_, delta) => {
    const { scrollProgress, reducedMotion } = useRideStore.getState();
    if (!busGroupRef.current || scrollProgress < 0.85) return;

    const dt = reducedMotion ? 1 : Math.min(1, delta * 8);
    const decelAlpha = THREE.MathUtils.clamp((scrollProgress - 0.86) / 0.05, 0, 1);
    const targetRotX = reducedMotion ? 0 : Math.sin(decelAlpha * Math.PI) * 0.026;

    busGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      busGroupRef.current.rotation.x,
      targetRotX,
      dt
    );
    busGroupRef.current.rotation.z = THREE.MathUtils.lerp(
      busGroupRef.current.rotation.z,
      0,
      dt
    );
    busGroupRef.current.position.y = THREE.MathUtils.lerp(
      busGroupRef.current.position.y,
      0,
      dt
    );
  });

  return <group name="StopSix_YourStop" />;
}
