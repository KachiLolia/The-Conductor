import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BUS_COLORS, BUS_DIMS, CONDUCTOR_ANCHOR } from '../../data/busLayout';
import { getBusMaterials } from '../../data/busMaterials';
import { evaluatePassengerState, PASSENGER_MANIFEST } from '../../data/passengers';
import { computeBusTravelZ } from '../../data/routeMotion';
import { useRideStore } from '../../store/rideStore';

const SEAT_ROWS_Z = [-2.2, -1.3, -0.4, 0.5];
const HAND_STRAP_Z = [-2.0, -1.05, -0.1, 0.85];

interface BgPassengerSpec {
  id: string;
  position: [number, number, number];
  shirtColor: string;
  baseYaw: number;
  phase: number;
  scaleY: number;
}

const SEAT_Y = BUS_DIMS.floorY + 0.03;

// Additional background passengers in unoccupied seats (never blocking visitor or named seats)
const BG_PASSENGERS: BgPassengerSpec[] = [
  { id: 'BgPassenger_1', position: [0.68, SEAT_Y, -2.2], shirtColor: '#a65c38', baseYaw: -0.1, phase: 0.4, scaleY: 1.02 },
  { id: 'BgPassenger_2', position: [-0.78, SEAT_Y, -1.3], shirtColor: '#425b47', baseYaw: -0.32, phase: 1.7, scaleY: 0.96 },
  { id: 'BgPassenger_3', position: [-0.42, SEAT_Y, -1.3], shirtColor: '#6e5b7b', baseYaw: 0.14, phase: 2.9, scaleY: 1.0 },
  { id: 'BgPassenger_4', position: [0.68, SEAT_Y, -0.4], shirtColor: '#8c733d', baseYaw: 0.22, phase: 4.1, scaleY: 0.98 },
];

// Preserved export for compatibility; runtime uses PASSENGER_MANIFEST
export const PASSENGER_PLACEHOLDERS = PASSENGER_MANIFEST.filter((p) => p.boardsAt === 'origin');

export function BusInterior() {
  const conductorRef = useRef<THREE.Group>(null);
  const conductorArmRef = useRef<THREE.Mesh>(null);
  const steeringWheelRef = useRef<THREE.Mesh>(null);
  const driverRef = useRef<THREE.Group>(null);
  const passengerRefs = useRef<(THREE.Group | null)[]>([]);
  const bgPassengerRefs = useRef<(THREE.Group | null)[]>([]);
  const targetVecRef = useRef(new THREE.Vector3());

  const busMaterials = useMemo(() => getBusMaterials(), []);

  useFrame(({ clock }, delta) => {
    const {
      scrollProgress,
      reducedMotion,
      journeyConductorReaction,
      fareCollectionStatus,
      selectedDestination,
    } = useRideStore.getState();
    const dt = reducedMotion ? 1 : Math.min(1, delta * 6.5);
    const t = clock.getElapsedTime();

    const routeAlpha = THREE.MathUtils.clamp((scrollProgress - 0.62) / (0.86 - 0.62), 0, 1);
    const { speedFactor } = computeBusTravelZ(routeAlpha, selectedDestination ?? 'choba');

    // Smooth conductor transitions (no snapping)
    const isInside = scrollProgress >= 0.3 && scrollProgress < 0.86;
    if (conductorRef.current && conductorArmRef.current) {
      let targetYaw = 0;
      let targetArmX = 1.15;
      if (isInside && !reducedMotion) {
        if (fareCollectionStatus === 'payment_received' || fareCollectionStatus === 'calculating_change') {
          targetYaw = 0.06;
          targetArmX = 0.72; // Pull hand closer to inspect/count note
        } else if (fareCollectionStatus === 'returning_change') {
          targetYaw = -0.1;
          targetArmX = 1.42; // Extend arm forward toward visitor to present change
        } else if (journeyConductorReaction === 'outrage') {
          targetYaw = Math.sin(t * 10) * 0.16;
          targetArmX = 0.65 + Math.sin(t * 14) * 0.25;
        } else if (journeyConductorReaction === 'promise_change') {
          targetYaw = Math.sin(t * 2.2) * 0.1;
          targetArmX = 0.95 + Math.sin(t * 3.2) * 0.12;
        } else {
          targetYaw = Math.sin(t * 1.4) * 0.08;
          targetArmX = 1.15 + Math.sin(t * 2.6) * 0.12;
        }
      }
      conductorRef.current.rotation.y = THREE.MathUtils.lerp(
        conductorRef.current.rotation.y,
        targetYaw,
        dt
      );
      conductorArmRef.current.rotation.x = THREE.MathUtils.lerp(
        conductorArmRef.current.rotation.x,
        targetArmX,
        dt
      );
    }

    // Smooth driver steering proportional to bus speed
    if (steeringWheelRef.current && driverRef.current) {
      const steer = reducedMotion ? 0 : Math.sin(t * 1.8) * (0.04 + speedFactor * 0.22);
      steeringWheelRef.current.rotation.z = THREE.MathUtils.lerp(
        steeringWheelRef.current.rotation.z,
        steer,
        dt
      );
      driverRef.current.rotation.z = THREE.MathUtils.lerp(
        driverRef.current.rotation.z,
        steer * 0.18,
        dt
      );
    }

    // Destination-aware passenger boarding/dropping & smooth stand/walk interpolation
    PASSENGER_MANIFEST.forEach((p, idx) => {
      const group = passengerRefs.current[idx];
      if (!group) return;
      const evalState = evaluatePassengerState(p, scrollProgress, selectedDestination);
      group.visible = evalState.visible;

      const isMoving = evalState.status === 'exiting' || (p.boardsAt === 'eliozu' && evalState.targetPos[0] < 2.0 && evalState.targetPos[0] > -0.7);
      const standLift = isMoving && evalState.targetPos[1] >= BUS_DIMS.floorY ? 0.16 : 0;
      targetVecRef.current.set(evalState.targetPos[0], evalState.targetPos[1] + standLift, evalState.targetPos[2]);

      const dx = targetVecRef.current.x - group.position.x;
      const dz = targetVecRef.current.z - group.position.z;
      group.position.lerp(targetVecRef.current, dt);

      const moveDist = Math.hypot(dx, dz);
      const targetYaw =
        isMoving && moveDist > 0.04
          ? Math.atan2(dx, dz)
          : reducedMotion || evalState.status !== 'onboard'
            ? 0
            : Math.sin(t * (1.1 + idx * 0.25) + idx) * (0.03 + speedFactor * 0.07);
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetYaw, dt);
    });

    // Staggered independent idle motion for background passengers
    BG_PASSENGERS.forEach((bp, idx) => {
      const grp = bgPassengerRefs.current[idx];
      if (!grp) return;
      const idleYaw = reducedMotion
        ? bp.baseYaw
        : bp.baseYaw + Math.sin(t * (0.85 + idx * 0.19) + bp.phase) * (0.06 + speedFactor * 0.08);
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, idleYaw, dt);
    });
  });

  const charMaterials = useMemo(() => {
    const shirts: Record<string, THREE.MeshStandardMaterial> = {};
    PASSENGER_MANIFEST.forEach((p) => {
      shirts[p.shirtColor] = new THREE.MeshStandardMaterial({
        color: p.shirtColor,
        roughness: 0.78,
      });
    });
    BG_PASSENGERS.forEach((bp) => {
      if (!shirts[bp.shirtColor]) {
        shirts[bp.shirtColor] = new THREE.MeshStandardMaterial({
          color: bp.shirtColor,
          roughness: 0.8,
        });
      }
    });

    return {
      conductorStandIn: new THREE.MeshStandardMaterial({
        color: BUS_COLORS.shirtGreen,
        roughness: 0.7,
        transparent: true,
        opacity: 0.85,
      }),
      conductorHead: new THREE.MeshStandardMaterial({
        color: '#5c3824',
        roughness: 0.65,
      }),
      driverShirt: new THREE.MeshStandardMaterial({
        color: '#34495e',
        roughness: 0.75,
      }),
      passengerTrousers: new THREE.MeshStandardMaterial({
        color: '#1f2326',
        roughness: 0.85,
      }),
      shirts,
    };
  }, []);

  useEffect(() => {
    return () => {
      charMaterials.conductorStandIn.dispose();
      charMaterials.conductorHead.dispose();
      charMaterials.driverShirt.dispose();
      charMaterials.passengerTrousers.dispose();
      Object.values(charMaterials.shirts).forEach((m) => m.dispose());
    };
  }, [charMaterials]);

  return (
    <group name="BusInterior_Final">
      {/* Worn rubber floor */}
      <mesh
        material={busMaterials.floor}
        position={[0, BUS_DIMS.floorY, 0]}
        receiveShadow
        name="InteriorFloor"
      >
        <boxGeometry args={[BUS_DIMS.width - 0.2, 0.06, BUS_DIMS.length - 0.2]} />
      </mesh>

      {/* Central aisle metal tread strip */}
      <mesh material={busMaterials.chrome} position={[0, BUS_DIMS.floorY + 0.034, -0.15]}>
        <boxGeometry args={[0.58, 0.01, BUS_DIMS.length - 0.8]} />
      </mesh>

      {/* Interior lower wall cladding */}
      <mesh material={busMaterials.interiorWall} position={[-BUS_DIMS.width / 2 + 0.11, 0.9, 0]}>
        <boxGeometry args={[0.02, 0.82, BUS_DIMS.length - 0.24]} />
      </mesh>
      <mesh material={busMaterials.interiorWall} position={[BUS_DIMS.width / 2 - 0.11, 0.9, -1.1]}>
        <boxGeometry args={[0.02, 0.82, 4.1]} />
      </mesh>

      {/* Interior ceiling + structural ribs */}
      <mesh material={busMaterials.ceiling} position={[0, BUS_DIMS.roofY - 0.08, 0]}>
        <boxGeometry args={[BUS_DIMS.width - 0.24, 0.04, BUS_DIMS.length - 0.24]} />
      </mesh>
      {[-2.2, -1.0, 0.2, 1.4, 2.4].map((z) => (
        <mesh key={`rib-${z}`} material={busMaterials.interiorWall} position={[0, BUS_DIMS.roofY - 0.11, z]}>
          <boxGeometry args={[BUS_DIMS.width - 0.26, 0.03, 0.06]} />
        </mesh>
      ))}

      {/* Overhead grab rail + hanging hand-straps */}
      <mesh
        material={busMaterials.chrome}
        position={[0, 2.34, 0.1]}
        rotation={[Math.PI / 2, 0, 0]}
        name="OverheadHandrail"
      >
        <cylinderGeometry args={[0.024, 0.024, 4.8, 12]} />
      </mesh>
      {HAND_STRAP_Z.map((z) => (
        <group key={`strap-${z}`} position={[0, 2.24, z]}>
          <mesh material={busMaterials.rubberTrim} position={[0, 0.05, 0]}>
            <boxGeometry args={[0.03, 0.12, 0.02]} />
          </mesh>
          <mesh material={busMaterials.rubberTrim} position={[0, -0.04, 0]}>
            <torusGeometry args={[0.045, 0.012, 6, 12]} />
          </mesh>
        </group>
      ))}

      {/* Passenger bench seats with worn vinyl & tubular steel frames */}
      {SEAT_ROWS_Z.map((z, idx) => (
        <group key={`row-${z}`} name={`SeatRow_${idx + 1}`}>
          {/* Left 2-seater bench */}
          <group position={[-0.64, BUS_DIMS.floorY + 0.03, z]}>
            <mesh material={busMaterials.seatVinyl} position={[0, 0.38, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.68, 0.12, 0.44]} />
            </mesh>
            <mesh material={busMaterials.seatVinyl} position={[0, 0.68, -0.18]} castShadow>
              <boxGeometry args={[0.68, 0.56, 0.1]} />
            </mesh>
            {/* Seat-back grab handle */}
            <mesh material={busMaterials.chrome} position={[0.18, 0.98, -0.18]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.016, 0.016, 0.28, 8]} />
            </mesh>
            {/* Tubular steel legs */}
            {[-0.26, 0.26].map((lx) => (
              <mesh key={`lleg-${lx}`} material={busMaterials.chrome} position={[lx, 0.18, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.36, 8]} />
              </mesh>
            ))}
          </group>

          {/* Right single bench */}
          <group position={[0.68, BUS_DIMS.floorY + 0.03, z]}>
            <mesh material={busMaterials.seatVinyl} position={[0, 0.38, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.58, 0.12, 0.44]} />
            </mesh>
            <mesh material={busMaterials.seatVinyl} position={[0, 0.68, -0.18]} castShadow>
              <boxGeometry args={[0.58, 0.56, 0.1]} />
            </mesh>
            <mesh material={busMaterials.chrome} position={[-0.14, 0.98, -0.18]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.016, 0.016, 0.24, 8]} />
            </mesh>
            {[-0.2, 0.2].map((lx) => (
              <mesh key={`rleg-${lx}`} material={busMaterials.chrome} position={[lx, 0.18, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.36, 8]} />
              </mesh>
            ))}
          </group>
        </group>
      ))}

      {/* Detailed Driver Cockpit */}
      <group position={[-0.58, BUS_DIMS.floorY + 0.03, 2.35]} name="DriverCockpit">
        <mesh material={busMaterials.seatVinyl} position={[0, 0.42, -0.1]}>
          <boxGeometry args={[0.52, 0.12, 0.46]} />
        </mesh>
        <mesh material={busMaterials.seatVinyl} position={[0, 0.74, -0.3]}>
          <boxGeometry args={[0.52, 0.58, 0.1]} />
        </mesh>
        {/* Molded dashboard + instrument binnacle */}
        <mesh material={busMaterials.dash} position={[0.42, 0.65, 0.55]}>
          <boxGeometry args={[1.65, 0.55, 0.42]} />
        </mesh>
        <mesh material={busMaterials.chrome} position={[0, 0.95, 0.56]}>
          <boxGeometry args={[0.38, 0.12, 0.04]} />
        </mesh>
        {/* Gear stick */}
        <mesh material={busMaterials.chrome} position={[0.38, 0.56, 0.22]} rotation={[0.2, 0, -0.1]}>
          <cylinderGeometry args={[0.015, 0.015, 0.45, 8]} />
        </mesh>
        <mesh material={busMaterials.rubberTrim} position={[0.4, 0.78, 0.26]}>
          <sphereGeometry args={[0.035, 8, 8]} />
        </mesh>
        {/* Steering column & wheel */}
        <mesh
          ref={steeringWheelRef}
          material={busMaterials.rubberTrim}
          position={[0, 0.92, 0.38]}
          rotation={[0.55, 0, 0]}
        >
          <torusGeometry args={[0.2, 0.028, 10, 24]} />
        </mesh>

        {/* Driver Greybox Stand-In (preserved for Stage 6) */}
        <group ref={driverRef} position={[0, 0.44, -0.06]} name="DriverGreyboxStandIn">
          <mesh material={charMaterials.driverShirt} position={[0, 0.32, 0]} castShadow>
            <capsuleGeometry args={[0.19, 0.36, 6, 12]} />
          </mesh>
          <mesh material={charMaterials.conductorHead} position={[0, 0.74, 0.03]} castShadow>
            <sphereGeometry args={[0.14, 14, 14]} />
          </mesh>
          <mesh
            material={charMaterials.driverShirt}
            position={[-0.18, 0.42, 0.2]}
            rotation={[1.25, 0, -0.15]}
          >
            <capsuleGeometry args={[0.055, 0.32, 6, 10]} />
          </mesh>
          <mesh
            material={charMaterials.driverShirt}
            position={[0.18, 0.42, 0.2]}
            rotation={[1.25, 0, 0.15]}
          >
            <capsuleGeometry args={[0.055, 0.32, 6, 10]} />
          </mesh>
        </group>
      </group>

      {/* Seated & Boarding/Dropping Passenger Placeholders */}
      {PASSENGER_MANIFEST.map((p, idx) => (
        <group
          key={p.id}
          ref={(el) => {
            passengerRefs.current[idx] = el;
          }}
          position={p.seatPos}
          visible={p.boardsAt === 'origin'}
          name={`${p.id}_GreyboxStandIn`}
        >
          <mesh
            material={charMaterials.passengerTrousers}
            position={[0, 0.46, 0.12]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <capsuleGeometry args={[0.11, 0.22, 6, 10]} />
          </mesh>
          <mesh
            material={charMaterials.shirts[p.shirtColor]}
            position={[0, 0.74, -0.02]}
            castShadow
          >
            <capsuleGeometry args={[0.17, 0.34, 6, 12]} />
          </mesh>
          <mesh material={charMaterials.conductorHead} position={[0, 1.13, 0]} castShadow>
            <sphereGeometry args={[0.13, 14, 14]} />
          </mesh>
        </group>
      ))}

      {/* Background Seated Passengers (adds bus occupancy without blocking sightlines) */}
      {BG_PASSENGERS.map((bp, idx) => (
        <group
          key={bp.id}
          ref={(el) => {
            bgPassengerRefs.current[idx] = el;
          }}
          position={bp.position}
          rotation={[0, bp.baseYaw, 0]}
          scale={[1, bp.scaleY, 1]}
          name={bp.id}
        >
          <mesh
            material={charMaterials.passengerTrousers}
            position={[0, 0.46, 0.12]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <capsuleGeometry args={[0.11, 0.22, 6, 10]} />
          </mesh>
          <mesh material={charMaterials.shirts[bp.shirtColor]} position={[0, 0.74, -0.02]} castShadow>
            <capsuleGeometry args={[0.17, 0.34, 6, 12]} />
          </mesh>
          <mesh material={charMaterials.conductorHead} position={[0, 1.13, 0]} castShadow>
            <sphereGeometry args={[0.13, 12, 12]} />
          </mesh>
        </group>
      ))}

      {/* Conductor Stand-In Anchor (preserved for Stage 6) */}
      <group
        ref={conductorRef}
        position={[CONDUCTOR_ANCHOR.x, CONDUCTOR_ANCHOR.y, CONDUCTOR_ANCHOR.z]}
        name="ConductorGreyboxStandIn"
      >
        <mesh material={charMaterials.conductorStandIn} position={[0, 1.12, 0]} castShadow>
          <capsuleGeometry args={[0.22, 0.48, 8, 16]} />
        </mesh>
        <mesh material={busMaterials.dash} position={[-0.1, 0.42, 0]}>
          <capsuleGeometry args={[0.085, 0.62, 6, 12]} />
        </mesh>
        <mesh material={busMaterials.dash} position={[0.1, 0.42, 0]}>
          <capsuleGeometry args={[0.085, 0.62, 6, 12]} />
        </mesh>
        <mesh material={charMaterials.conductorHead} position={[0, 1.68, 0]} castShadow>
          <sphereGeometry args={[0.16, 16, 16]} />
        </mesh>
        <mesh
          ref={conductorArmRef}
          material={charMaterials.conductorStandIn}
          position={[-0.22, 1.24, -0.24]}
          rotation={[1.15, 0, 0.25]}
        >
          <capsuleGeometry args={[0.065, 0.42, 6, 12]} />
        </mesh>
      </group>
    </group>
  );
}
