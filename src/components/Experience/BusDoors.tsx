import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BUS_DIMS } from '../../data/busLayout';
import { getBusMaterials } from '../../data/busMaterials';
import { useRideStore } from '../../store/rideStore';

export function BusDoors() {
  const doorOpen = useRideStore((s) => s.doorOpen);
  const rearDoorsOpen = useRideStore((s) => s.rearDoorsOpen);
  const reducedMotion = useRideStore((s) => s.reducedMotion);

  const sideDoorRef = useRef<THREE.Group>(null);
  const rearLeftRef = useRef<THREE.Group>(null);
  const rearRightRef = useRef<THREE.Group>(null);

  const materials = useMemo(() => getBusMaterials(), []);

  useFrame((_, delta) => {
    const speed = reducedMotion ? 30 : Math.min(1, delta * 7.5);

    // Side sliding door slides backward (-Z) and slightly outward (+X) when open
    if (sideDoorRef.current) {
      const targetZ = doorOpen ? BUS_DIMS.doorCenterZ - 1.02 : BUS_DIMS.doorCenterZ;
      const targetX = doorOpen ? BUS_DIMS.width / 2 + 0.03 : BUS_DIMS.width / 2 - 0.04;
      sideDoorRef.current.position.z = THREE.MathUtils.lerp(
        sideDoorRef.current.position.z,
        targetZ,
        speed
      );
      sideDoorRef.current.position.x = THREE.MathUtils.lerp(
        sideDoorRef.current.position.x,
        targetX,
        speed
      );
    }

    // Rear double doors swing outward
    const targetRearAngle = rearDoorsOpen ? 1.85 : 0;
    if (rearLeftRef.current) {
      rearLeftRef.current.rotation.y = THREE.MathUtils.lerp(
        rearLeftRef.current.rotation.y,
        -targetRearAngle,
        speed
      );
    }
    if (rearRightRef.current) {
      rearRightRef.current.rotation.y = THREE.MathUtils.lerp(
        rearRightRef.current.rotation.y,
        targetRearAngle,
        speed
      );
    }
  });

  return (
    <group name="BusDoors_Final">
      {/* Side Door Top Sliding Track Rail */}
      <mesh
        material={materials.chrome}
        position={[BUS_DIMS.width / 2 + 0.01, 2.27, BUS_DIMS.doorCenterZ - 0.5]}
      >
        <boxGeometry args={[0.04, 0.04, 2.15]} />
      </mesh>

      {/* Side Entrance Sliding Door (+X curbside) */}
      <group
        ref={sideDoorRef}
        position={[BUS_DIMS.width / 2 - 0.04, 1.38, BUS_DIMS.doorCenterZ]}
        name="SideEntranceDoor"
      >
        <mesh material={materials.paint} position={[0, -0.45, 0]} castShadow>
          <boxGeometry args={[0.07, 0.9, BUS_DIMS.doorWidth]} />
        </mesh>
        {/* Lower rust/kick-plate */}
        <mesh material={materials.rustMetal} position={[0, -0.85, 0]}>
          <boxGeometry args={[0.08, 0.1, BUS_DIMS.doorWidth]} />
        </mesh>
        {/* Window seal & glass */}
        <mesh material={materials.rubberTrim} position={[0, 0.42, 0]}>
          <boxGeometry args={[0.06, 0.86, BUS_DIMS.doorWidth - 0.08]} />
        </mesh>
        <mesh material={materials.glass} position={[0, 0.42, 0]}>
          <boxGeometry args={[0.075, 0.78, BUS_DIMS.doorWidth - 0.16]} />
        </mesh>
        {/* Exterior & interior handles */}
        <mesh material={materials.chrome} position={[0.045, -0.02, 0.38]}>
          <boxGeometry args={[0.03, 0.22, 0.04]} />
        </mesh>
        <mesh material={materials.chrome} position={[-0.045, -0.02, 0.32]}>
          <boxGeometry args={[0.03, 0.26, 0.04]} />
        </mesh>
      </group>

      {/* Rear Double Exit Doors (-Z = -3.15) */}
      <group position={[0, 1.38, -BUS_DIMS.length / 2 + 0.05]} name="RearExitDoors">
        {/* Left leaf (hinged at x = -0.7) */}
        <group ref={rearLeftRef} position={[-0.7, 0, 0]}>
          <mesh material={materials.paint} position={[0.35, -0.42, 0]} castShadow>
            <boxGeometry args={[0.68, 0.96, 0.08]} />
          </mesh>
          <mesh material={materials.rubberTrim} position={[0.35, 0.42, 0]}>
            <boxGeometry args={[0.62, 0.76, 0.06]} />
          </mesh>
          <mesh material={materials.glass} position={[0.35, 0.42, 0]}>
            <boxGeometry args={[0.52, 0.66, 0.075]} />
          </mesh>
          {/* Hinges & handle */}
          <mesh material={materials.chrome} position={[0.03, 0.35, -0.045]}>
            <cylinderGeometry args={[0.018, 0.018, 0.1, 8]} />
          </mesh>
          <mesh material={materials.chrome} position={[0.03, -0.45, -0.045]}>
            <cylinderGeometry args={[0.018, 0.018, 0.1, 8]} />
          </mesh>
          <mesh material={materials.chrome} position={[0.62, -0.02, -0.05]}>
            <boxGeometry args={[0.04, 0.18, 0.03]} />
          </mesh>
        </group>

        {/* Right leaf (hinged at x = +0.7) */}
        <group ref={rearRightRef} position={[0.7, 0, 0]}>
          <mesh material={materials.paint} position={[-0.35, -0.42, 0]} castShadow>
            <boxGeometry args={[0.68, 0.96, 0.08]} />
          </mesh>
          <mesh material={materials.rubberTrim} position={[-0.35, 0.42, 0]}>
            <boxGeometry args={[0.62, 0.76, 0.06]} />
          </mesh>
          <mesh material={materials.glass} position={[-0.35, 0.42, 0]}>
            <boxGeometry args={[0.52, 0.66, 0.075]} />
          </mesh>
          <mesh material={materials.chrome} position={[-0.03, 0.35, -0.045]}>
            <cylinderGeometry args={[0.018, 0.018, 0.1, 8]} />
          </mesh>
          <mesh material={materials.chrome} position={[-0.03, -0.45, -0.045]}>
            <cylinderGeometry args={[0.018, 0.018, 0.1, 8]} />
          </mesh>
          <mesh material={materials.chrome} position={[-0.62, -0.02, -0.05]}>
            <boxGeometry args={[0.04, 0.18, 0.03]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
