import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BUS_DIMS } from '../../data/busLayout';
import { getBusMaterials } from '../../data/busMaterials';
import { DESTINATIONS } from '../../data/dialogue';
import { computeBusTravelZ } from '../../data/routeMotion';
import { useRideStore } from '../../store/rideStore';
import { SceneText } from '../Typography/SceneText';

const WHEEL_POSITIONS: [number, number, number][] = [
  [-0.98, BUS_DIMS.wheelRadius, 2.05],
  [0.98, BUS_DIMS.wheelRadius, 2.05],
  [-0.98, BUS_DIMS.wheelRadius, -1.95],
  [0.98, BUS_DIMS.wheelRadius, -1.95],
];

const LEFT_PILLAR_Z = [-3.1, -1.9, -0.7, 0.5, 1.7, 3.1];
const RIGHT_PILLAR_Z = [-3.1, -1.9, -0.7, 0.95, 2.15, 3.1];

export function BusExterior() {
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const rivetMeshRef = useRef<THREE.InstancedMesh>(null);
  const selectedDestination = useRideStore((s) => s.selectedDestination);
  const materials = useMemo(() => getBusMaterials(), []);

  // Populate instanced rivets along side body seams (1 draw call total)
  const rivetCount = 44;
  useEffect(() => {
    const mesh = rivetMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const halfW = BUS_DIMS.width / 2;
    let idx = 0;

    for (let i = 0; i < 22; i += 1) {
      const z = -2.95 + i * 0.28;
      // Left side seam rivets
      dummy.position.set(-halfW - 0.005, 1.3, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);

      // Right side seam rivets (skip open doorway z: 1.02..2.08)
      if (z < 1.0 || z > 2.1) {
        dummy.position.set(halfW + 0.005, 1.3, z);
      } else {
        dummy.position.set(halfW + 0.005, 2.26, z);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(() => {
    const { scrollProgress, selectedDestination, reducedMotion } = useRideStore.getState();
    if (reducedMotion) return;
    const routeAlpha = THREE.MathUtils.clamp((scrollProgress - 0.62) / (0.86 - 0.62), 0, 1);
    const { distanceZ } = computeBusTravelZ(routeAlpha, selectedDestination ?? 'choba');
    const wheelAngle = distanceZ / BUS_DIMS.wheelRadius;
    wheelRefs.current.forEach((w) => {
      if (w) w.rotation.x = wheelAngle;
    });
  });

  const halfW = BUS_DIMS.width / 2;

  return (
    <group name="BusExterior_Final">
      {/* Underbody chassis & rust-edged skirt */}
      <mesh material={materials.rubberTrim} position={[0, 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[BUS_DIMS.width - 0.14, 0.2, BUS_DIMS.length - 0.1]} />
      </mesh>
      <mesh material={materials.rustMetal} position={[0, 0.48, 0]}>
        <boxGeometry args={[BUS_DIMS.width - 0.02, 0.05, BUS_DIMS.length - 0.04]} />
      </mesh>

      {/* Left Side (-X): Lower body panel + rubbing strake */}
      <mesh material={materials.paint} position={[-halfW + 0.05, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.86, BUS_DIMS.length]} />
      </mesh>
      <mesh material={materials.rubberTrim} position={[-halfW - 0.01, 0.88, 0]}>
        <boxGeometry args={[0.03, 0.07, BUS_DIMS.length - 0.12]} />
      </mesh>
      {/* Left Side: Upper roof rail */}
      <mesh material={materials.paint} position={[-halfW + 0.05, 2.45, 0]} castShadow>
        <boxGeometry args={[0.1, 0.4, BUS_DIMS.length]} />
      </mesh>
      {/* Left Side: Window pillars + rubber seals */}
      {LEFT_PILLAR_Z.map((z) => (
        <mesh
          key={`lp-${z}`}
          material={materials.paint}
          position={[-halfW + 0.05, 1.79, z]}
          castShadow
        >
          <boxGeometry args={[0.1, 0.94, 0.14]} />
        </mesh>
      ))}
      <mesh material={materials.rubberTrim} position={[-halfW + 0.05, 1.33, 0]}>
        <boxGeometry args={[0.11, 0.03, BUS_DIMS.length - 0.2]} />
      </mesh>
      <mesh material={materials.rubberTrim} position={[-halfW + 0.05, 2.24, 0]}>
        <boxGeometry args={[0.11, 0.03, BUS_DIMS.length - 0.2]} />
      </mesh>
      <mesh material={materials.glass} position={[-halfW + 0.05, 1.79, 0]}>
        <boxGeometry args={[0.03, 0.88, BUS_DIMS.length - 0.28]} />
      </mesh>

      {/* Right Side (+X, curbside): Lower body split around entrance door */}
      <mesh material={materials.paint} position={[halfW - 0.05, 0.9, -1.09]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.86, 4.22]} />
      </mesh>
      <mesh material={materials.rubberTrim} position={[halfW + 0.01, 0.88, -1.12]}>
        <boxGeometry args={[0.03, 0.07, 4.1]} />
      </mesh>
      <mesh material={materials.paint} position={[halfW - 0.05, 0.9, 2.64]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.86, 1.12]} />
      </mesh>
      <mesh material={materials.rubberTrim} position={[halfW + 0.01, 0.88, 2.64]}>
        <boxGeometry args={[0.03, 0.07, 1.02]} />
      </mesh>
      {/* Right Side: Upper roof rail */}
      <mesh material={materials.paint} position={[halfW - 0.05, 2.45, 0]} castShadow>
        <boxGeometry args={[0.1, 0.4, BUS_DIMS.length]} />
      </mesh>
      {/* Right Side: Window pillars */}
      {RIGHT_PILLAR_Z.map((z) => (
        <mesh
          key={`rp-${z}`}
          material={materials.paint}
          position={[halfW - 0.05, 1.79, z]}
          castShadow
        >
          <boxGeometry args={[0.1, 0.94, 0.14]} />
        </mesh>
      ))}
      <mesh material={materials.glass} position={[halfW - 0.05, 1.79, -1.08]}>
        <boxGeometry args={[0.03, 0.88, 3.9]} />
      </mesh>
      <mesh material={materials.glass} position={[halfW - 0.05, 1.79, 2.62]}>
        <boxGeometry args={[0.03, 0.88, 0.85]} />
      </mesh>
      {/* Entrance step & rust edge */}
      <mesh material={materials.rustMetal} position={[halfW - 0.12, 0.34, BUS_DIMS.doorCenterZ]}>
        <boxGeometry args={[0.26, 0.08, BUS_DIMS.doorWidth]} />
      </mesh>

      {/* Instanced Rivets */}
      <instancedMesh ref={rivetMeshRef} args={[undefined, undefined, rivetCount]}>
        <sphereGeometry args={[0.013, 6, 6]} />
        <primitive object={materials.chrome} attach="material" />
      </instancedMesh>

      {/* Front Face (+Z = +3.2) */}
      <group position={[0, 0, BUS_DIMS.length / 2 - 0.05]} name="BusFront">
        <mesh material={materials.paint} position={[0, 0.94, 0]} castShadow receiveShadow>
          <boxGeometry args={[BUS_DIMS.width, 0.92, 0.12]} />
        </mesh>
        {/* Heavy front bumper */}
        <mesh material={materials.rubberTrim} position={[0, 0.42, 0.07]} castShadow>
          <boxGeometry args={[BUS_DIMS.width + 0.08, 0.22, 0.2]} />
        </mesh>
        {/* Front number plate area */}
        <mesh material={materials.plate} position={[0, 0.44, 0.18]}>
          <boxGeometry args={[0.48, 0.12, 0.02]} />
        </mesh>
        {/* Slatted radiator grille */}
        <mesh material={materials.rubberTrim} position={[0, 0.82, 0.07]}>
          <boxGeometry args={[1.08, 0.32, 0.04]} />
        </mesh>
        {[0.73, 0.82, 0.91].map((y) => (
          <mesh key={`grille-${y}`} material={materials.chrome} position={[0, y, 0.095]}>
            <boxGeometry args={[1.0, 0.02, 0.02]} />
          </mesh>
        ))}
        {/* Headlights + Chrome Bezels + Indicators */}
        {[-0.78, 0.78].map((x) => (
          <group key={`hl-${x}`} position={[x, 0.82, 0.07]}>
            <mesh material={materials.chrome}>
              <boxGeometry args={[0.34, 0.22, 0.03]} />
            </mesh>
            <mesh material={materials.headlight} position={[0, 0, 0.015]}>
              <boxGeometry args={[0.28, 0.16, 0.02]} />
            </mesh>
            <mesh
              material={materials.indicator}
              position={[x < 0 ? -0.19 : 0.19, 0, 0.01]}
            >
              <boxGeometry args={[0.07, 0.16, 0.03]} />
            </mesh>
          </group>
        ))}
        {/* Windshield & Rubber Seal */}
        <mesh material={materials.glass} position={[0, 1.84, 0.01]}>
          <boxGeometry args={[BUS_DIMS.width - 0.24, 0.9, 0.04]} />
        </mesh>
        {/* Windscreen wipers */}
        {[-0.45, 0.35].map((x) => (
          <mesh
            key={`wiper-${x}`}
            material={materials.rubberTrim}
            position={[x, 1.56, 0.05]}
            rotation={[0, 0, -0.35]}
          >
            <boxGeometry args={[0.025, 0.48, 0.02]} />
          </mesh>
        ))}
        {/* Side-view wing mirrors */}
        {[-halfW - 0.14, halfW + 0.14].map((x) => (
          <group key={`mirror-${x}`} position={[x, 1.72, 0.06]}>
            <mesh material={materials.rubberTrim} position={[x < 0 ? 0.08 : -0.08, 0, -0.04]}>
              <boxGeometry args={[0.18, 0.03, 0.03]} />
            </mesh>
            <mesh material={materials.rubberTrim}>
              <boxGeometry args={[0.06, 0.28, 0.14]} />
            </mesh>
          </group>
        ))}
        {/* Destination header box + 3D Route Sign */}
        <mesh material={materials.paint} position={[0, 2.45, 0]} castShadow>
          <boxGeometry args={[BUS_DIMS.width, 0.38, 0.12]} />
        </mesh>
        <mesh material={materials.rubberTrim} position={[0, 2.44, 0.07]}>
          <boxGeometry args={[1.42, 0.22, 0.03]} />
        </mesh>
        <SceneText
          position={[0, 2.44, 0.095]}
          fontSize={0.11}
          color="#FFF6DC"
          maxWidth={1.35}
        >
          {selectedDestination
            ? `ELEME -> ${DESTINATIONS[selectedDestination].name.toUpperCase()}`
            : 'ELEME / OIL MILL'}
        </SceneText>
      </group>

      {/* Rear Frame (-Z = -3.2) */}
      <group position={[0, 0, -BUS_DIMS.length / 2 + 0.05]} name="BusRear">
        <mesh material={materials.paint} position={[-0.9, 1.48, 0]} castShadow>
          <boxGeometry args={[0.4, 2.0, 0.12]} />
        </mesh>
        <mesh material={materials.paint} position={[0.9, 1.48, 0]} castShadow>
          <boxGeometry args={[0.4, 2.0, 0.12]} />
        </mesh>
        <mesh material={materials.paint} position={[0, 2.45, 0]} castShadow>
          <boxGeometry args={[BUS_DIMS.width, 0.38, 0.12]} />
        </mesh>
        <mesh material={materials.rubberTrim} position={[0, 0.42, -0.07]} castShadow>
          <boxGeometry args={[BUS_DIMS.width + 0.08, 0.22, 0.2]} />
        </mesh>
        {/* Rear number plate */}
        <mesh material={materials.plate} position={[0, 0.44, -0.18]}>
          <boxGeometry args={[0.48, 0.12, 0.02]} />
        </mesh>
        {/* Tail lights + amber indicators */}
        {[-0.9, 0.9].map((x) => (
          <group key={`tl-${x}`} position={[x, 0.88, -0.07]}>
            <mesh material={materials.brakeLight}>
              <boxGeometry args={[0.24, 0.16, 0.04]} />
            </mesh>
            <mesh material={materials.indicator} position={[0, 0.13, 0]}>
              <boxGeometry args={[0.24, 0.07, 0.04]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Roof, drip rails, roof rack bars, and vent hatch */}
      <mesh material={materials.roof} position={[0, BUS_DIMS.roofY, 0]} castShadow receiveShadow>
        <boxGeometry args={[BUS_DIMS.width - 0.08, 0.12, BUS_DIMS.length - 0.06]} />
      </mesh>
      {[-0.75, 0.75].map((x) => (
        <mesh key={`rack-${x}`} material={materials.rustMetal} position={[x, BUS_DIMS.roofY + 0.09, -0.3]}>
          <boxGeometry args={[0.04, 0.05, 4.4]} />
        </mesh>
      ))}
      <mesh material={materials.rubberTrim} position={[0, BUS_DIMS.roofY + 0.09, 0.4]} castShadow>
        <boxGeometry args={[0.75, 0.07, 0.75]} />
      </mesh>

      {/* 4 Detailed Wheels + Wheel Arch Mudflaps */}
      {WHEEL_POSITIONS.map((pos, idx) => (
        <group key={`wheel-${idx}`} position={pos} name={`Wheel_${idx + 1}`}>
          <group
            ref={(el) => {
              wheelRefs.current[idx] = el;
            }}
          >
            <mesh material={materials.tyre} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry
                args={[BUS_DIMS.wheelRadius, BUS_DIMS.wheelRadius, BUS_DIMS.wheelWidth, 24]}
              />
            </mesh>
            {/* Tyre sidewall ring */}
            <mesh material={materials.rubberTrim} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[BUS_DIMS.wheelRadius * 0.72, 0.045, 8, 20]} />
            </mesh>
            {/* Steel rim & hubcap */}
            <mesh material={materials.rim} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.22, 0.22, BUS_DIMS.wheelWidth + 0.02, 16]} />
            </mesh>
            <mesh material={materials.chrome} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.09, 0.09, BUS_DIMS.wheelWidth + 0.04, 12]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
