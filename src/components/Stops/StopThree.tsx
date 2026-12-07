import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRideStore } from '../../store/rideStore';

/**
 * Sequence 3: The Door (0.30 -> 0.46, Eleme/Oil Mill)
 * Smoothly damps the boarding suspension dip when the side door closes.
 */
export function StopThree({ busGroupRef }: { busGroupRef: React.RefObject<THREE.Group | null> }) {
  useFrame((_, delta) => {
    const { scrollProgress, reducedMotion } = useRideStore.getState();
    if (!busGroupRef.current) return;
    if (scrollProgress < 0.28 || scrollProgress > 0.5) return;

    const dt = reducedMotion ? 1 : Math.min(1, delta * 10);
    let targetY = 0;
    let targetRotZ = 0;

    if (!reducedMotion && scrollProgress >= 0.42 && scrollProgress <= 0.47) {
      const slamAlpha = (scrollProgress - 0.42) / 0.05;
      targetY = Math.sin(slamAlpha * Math.PI) * -0.032;
      targetRotZ = Math.sin(slamAlpha * Math.PI) * 0.012;
    }

    busGroupRef.current.position.y = THREE.MathUtils.lerp(
      busGroupRef.current.position.y,
      targetY,
      dt
    );
    busGroupRef.current.rotation.z = THREE.MathUtils.lerp(
      busGroupRef.current.rotation.z,
      targetRotZ,
      dt
    );
  });

  return <group name="StopThree_TheDoor" />;
}
