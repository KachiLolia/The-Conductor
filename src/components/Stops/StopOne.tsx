import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRideStore } from '../../store/rideStore';

/**
 * Sequence 1: The Horn (0.00 -> 0.14, Eleme/Oil Mill)
 * Smoothly blends headlight horn pulse and bus braking settle on approach.
 */
export function StopOne({ busGroupRef }: { busGroupRef: React.RefObject<THREE.Group | null> }) {
  const hornGlowRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }, delta) => {
    const { scrollProgress, reducedMotion } = useRideStore.getState();
    const dt = reducedMotion ? 1 : Math.min(1, delta * 8);

    if (hornGlowRef.current) {
      const hornActive = scrollProgress >= 0.02 && scrollProgress <= 0.09;
      const targetIntensity = hornActive
        ? 2.2 + Math.sin(clock.getElapsedTime() * 18) * 1.4
        : 0;
      hornGlowRef.current.intensity = THREE.MathUtils.lerp(
        hornGlowRef.current.intensity,
        targetIntensity,
        dt
      );
    }

    if (busGroupRef.current && scrollProgress < 0.16) {
      const brakeAlpha = Math.sin(THREE.MathUtils.clamp(scrollProgress / 0.14, 0, 1) * Math.PI);
      const targetRotX = reducedMotion ? 0 : brakeAlpha * 0.022;
      busGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        busGroupRef.current.rotation.x,
        targetRotX,
        dt
      );
    }
  });

  return (
    <group name="StopOne_TheHorn">
      <pointLight
        ref={hornGlowRef}
        position={[0, 0.95, 3.6]}
        intensity={0}
        distance={5}
        color="#FFF6DC"
      />
    </group>
  );
}
