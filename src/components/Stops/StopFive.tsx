import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BUS_COLORS } from '../../data/busLayout';
import { DESTINATIONS } from '../../data/dialogue';
import { computeBusTravelZ } from '../../data/routeMotion';
import { useRideStore } from '../../store/rideStore';
import { SceneText } from '../Typography/SceneText';

/**
 * Sequence 5: The Route (0.62 -> 0.86)
 * Coordinates road rumble/lean by bus speedFactor and displays 3D route callouts
 * outside the bus window when approaching or stopping at each destination.
 */
export function StopFive({ busGroupRef }: { busGroupRef: React.RefObject<THREE.Group | null> }) {
  const calloutRef = useRef<THREE.Group>(null);
  const currentStop = useRideStore((s) => s.currentStop);
  const scrollProgress = useRideStore((s) => s.scrollProgress);
  const selectedDestination = useRideStore((s) => s.selectedDestination);

  const routeAlpha = THREE.MathUtils.clamp((scrollProgress - 0.62) / (0.86 - 0.62), 0, 1);
  const { activeStopName } = computeBusTravelZ(routeAlpha, selectedDestination ?? 'choba');
  const destLabel = selectedDestination ? DESTINATIONS[selectedDestination].name.toUpperCase() : 'CHOBA';
  const calloutText = activeStopName ? `${activeStopName.toUpperCase()}!` : `${destLabel}!`;

  useFrame(({ clock }, delta) => {
    const { scrollProgress: p, reducedMotion, selectedDestination: dest } = useRideStore.getState();
    const dt = reducedMotion ? 1 : Math.min(1, delta * 8);
    const alpha = THREE.MathUtils.clamp((p - 0.62) / (0.86 - 0.62), 0, 1);
    const { speedFactor } = computeBusTravelZ(alpha, dest ?? 'choba');
    const t = clock.getElapsedTime();

    if (busGroupRef.current && p >= 0.58 && p <= 0.88) {
      const active = p >= 0.62 && p < 0.86 && !reducedMotion;
      const targetY = active ? Math.sin(t * 9.5) * 0.012 * speedFactor : 0;
      const targetRotZ = active ? Math.sin(t * 1.4) * 0.016 * speedFactor : 0;
      const targetRotX = active ? Math.cos(t * 2.1) * 0.008 * speedFactor : 0;

      busGroupRef.current.position.y = THREE.MathUtils.lerp(busGroupRef.current.position.y, targetY, dt);
      busGroupRef.current.rotation.z = THREE.MathUtils.lerp(busGroupRef.current.rotation.z, targetRotZ, dt);
      busGroupRef.current.rotation.x = THREE.MathUtils.lerp(busGroupRef.current.rotation.x, targetRotX, dt);
    }

    if (calloutRef.current) {
      const showCallout = p >= 0.64 && p < 0.86;
      calloutRef.current.visible = showCallout;
      if (showCallout && !reducedMotion) {
        calloutRef.current.position.y = 1.95 + Math.sin(t * 2.2) * 0.06;
      }
    }
  });

  return (
    <group name="StopFive_TheRoute">
      <group
        ref={calloutRef}
        position={[1.85, 1.95, 0.2]}
        rotation={[0, -Math.PI / 2.6, 0]}
        visible={currentStop === 5}
      >
        <SceneText position={[0, 0, 0]} fontSize={0.26} color={BUS_COLORS.busBlue} maxWidth={2.4}>
          {calloutText}
        </SceneText>
      </group>
    </group>
  );
}
