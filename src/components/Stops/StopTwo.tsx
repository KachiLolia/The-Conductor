import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BUS_COLORS, BUS_DIMS } from '../../data/busLayout';
import { useRideStore } from '../../store/rideStore';
import { SceneText } from '../Typography/SceneText';

const SLOGANS = [
  { id: 'slogan-1', text: 'NO HURRY', z: 0.45, y: 1.05, color: BUS_COLORS.ticketCream },
  { id: 'slogan-2', text: 'PORT HARCOURT', z: -0.75, y: 1.12, color: BUS_COLORS.hornRed },
  { id: 'slogan-3', text: 'SHARP SHARP', z: -1.95, y: 1.02, color: BUS_COLORS.ticketCream },
];

/**
 * Sequence 2: The Paintwork (0.14 -> 0.30, Eleme/Oil Mill)
 * 3D slogans on the curbside panel peel outward subtly as the camera sweeps past.
 */
export function StopTwo() {
  const groupRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame(() => {
    const { scrollProgress, reducedMotion } = useRideStore.getState();
    const localAlpha = THREE.MathUtils.clamp((scrollProgress - 0.14) / (0.3 - 0.14), 0, 1);

    groupRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const stagger = THREE.MathUtils.clamp((localAlpha - idx * 0.18) / 0.5, 0, 1);
      const lift = reducedMotion ? 0 : Math.sin(stagger * Math.PI) * 0.22;
      grp.position.x = BUS_DIMS.width / 2 + 0.025 + lift;
      grp.rotation.z = reducedMotion ? 0 : lift * 0.16;
    });
  });

  return (
    <group name="StopTwo_ThePaintwork">
      {SLOGANS.map((s, idx) => (
        <group
          key={s.id}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
          position={[BUS_DIMS.width / 2 + 0.025, s.y, s.z]}
          rotation={[0, Math.PI / 2, 0]}
          name={`PaintworkSlogan_${idx + 1}`}
        >
          <SceneText position={[0, 0, 0]} fontSize={0.14} color={s.color} maxWidth={1.2}>
            {s.text}
          </SceneText>
        </group>
      ))}
    </group>
  );
}
