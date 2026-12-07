import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { useRideStore } from '../../store/rideStore';

/**
 * Phase 1 Placeholder Rigged Conductor Hand.
 * Replaced in Phase 3 with the final Blender-rigged GLB (`conductor-hand.glb`).
 */
export const IS_PLACEHOLDER_HAND_RIG = true;
export const PALM_TARGET_WORLD = new THREE.Vector3(0, 0.28, 0.25);

interface FingerSpec {
  name: string;
  basePos: [number, number, number];
  baseRotZ: number;
  lengths: [number, number, number];
  radii: [number, number, number];
  idleCurl: number;
}

const FINGERS: FingerSpec[] = [
  {
    name: 'index',
    basePos: [-0.3, 0.44, 0.03],
    baseRotZ: 0.08,
    lengths: [0.34, 0.24, 0.18],
    radii: [0.068, 0.058, 0.048],
    idleCurl: 0.42,
  },
  {
    name: 'middle',
    basePos: [-0.09, 0.47, 0.04],
    baseRotZ: 0.02,
    lengths: [0.38, 0.27, 0.2],
    radii: [0.072, 0.06, 0.05],
    idleCurl: 0.48,
  },
  {
    name: 'ring',
    basePos: [0.12, 0.45, 0.02],
    baseRotZ: -0.04,
    lengths: [0.35, 0.25, 0.18],
    radii: [0.068, 0.056, 0.046],
    idleCurl: 0.56,
  },
  {
    name: 'pinky',
    basePos: [0.31, 0.39, -0.01],
    baseRotZ: -0.11,
    lengths: [0.27, 0.2, 0.15],
    radii: [0.058, 0.048, 0.04],
    idleCurl: 0.65,
  },
];

export function ConductorHand() {
  const conductorReaction = useRideStore((s) => s.conductorReaction);
  const reducedMotion = useRideStore((s) => s.reducedMotion);

  const armGroupRef = useRef<THREE.Group>(null);
  const wristGroupRef = useRef<THREE.Group>(null);
  const thumbBaseRef = useRef<THREE.Group>(null);
  const thumbTipRef = useRef<THREE.Group>(null);
  const fingerProxRefs = useRef<(THREE.Group | null)[]>([]);
  const fingerMidRefs = useRef<(THREE.Group | null)[]>([]);
  const fingerDistRefs = useRef<(THREE.Group | null)[]>([]);
  const targetRingRef = useRef<THREE.Mesh>(null);

  const animState = useRef({
    curlOffset: 0,
    splay: 0,
    wristTiltX: -0.68,
    wristTiltZ: 0,
    armY: 0.12,
    armZ: 0,
    shakeAmp: 0,
  });

  const skinMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#5c3824',
        roughness: 0.58,
        metalness: 0.04,
      }),
    []
  );

  const palmCreaseMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#764b33',
        roughness: 0.65,
        metalness: 0.02,
      }),
    []
  );

  const sleeveMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1F7A5A',
        roughness: 0.85,
        metalness: 0.02,
      }),
    []
  );

  const cuffButtonMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFF6DC',
        roughness: 0.35,
        metalness: 0.25,
      }),
    []
  );

  useEffect(() => {
    return () => {
      skinMaterial.dispose();
      palmCreaseMaterial.dispose();
      sleeveMaterial.dispose();
      cuffButtonMaterial.dispose();
    };
  }, [skinMaterial, palmCreaseMaterial, sleeveMaterial, cuffButtonMaterial]);

  useEffect(() => {
    const state = animState.current;
    gsap.killTweensOf(state);

    if (conductorReaction === 'waiting') {
      gsap.to(state, {
        curlOffset: 0,
        splay: 0,
        wristTiltX: -0.68,
        wristTiltZ: 0,
        armY: 0.12,
        armZ: 0,
        shakeAmp: 0,
        duration: reducedMotion ? 0.15 : 0.45,
        ease: 'power2.out',
      });
    } else if (conductorReaction === 'anticipating') {
      gsap.to(state, {
        curlOffset: -0.22,
        splay: 0.08,
        wristTiltX: -0.58,
        wristTiltZ: 0,
        armY: 0.2,
        armZ: 0.08,
        shakeAmp: 0,
        duration: reducedMotion ? 0.1 : 0.25,
        ease: 'back.out(1.7)',
      });
    } else if (conductorReaction === 'outrage') {
      if (reducedMotion) {
        gsap.to(state, {
          curlOffset: -0.35,
          splay: 0.2,
          wristTiltX: -0.35,
          wristTiltZ: 0.15,
          armY: 0.3,
          armZ: 0.15,
          shakeAmp: 0,
          duration: 0.2,
        });
        return;
      }

      const tl = gsap.timeline();
      // 1. Snap fingers onto note
      tl.to(state, {
        curlOffset: 0.55,
        splay: -0.04,
        wristTiltX: -0.82,
        armY: 0.05,
        duration: 0.11,
        ease: 'power3.in',
      });
      // 2. Recoil & fling fingers wide in disbelief
      tl.to(state, {
        curlOffset: -0.38,
        splay: 0.22,
        wristTiltX: -0.25,
        wristTiltZ: 0.18,
        armY: 0.36,
        armZ: 0.24,
        shakeAmp: 1,
        duration: 0.22,
        ease: 'back.out(2.4)',
      });
      // 3. Settle shake while holding outraged gesture
      tl.to(state, {
        shakeAmp: 0.15,
        duration: 0.75,
        ease: 'power2.out',
      });
    }
  }, [conductorReaction, reducedMotion]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const s = animState.current;

    const idleBob = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.025;
    const outrageShake =
      !reducedMotion && s.shakeAmp > 0.01 ? Math.sin(t * 36) * 0.16 * s.shakeAmp : 0;

    if (armGroupRef.current) {
      armGroupRef.current.position.y = s.armY + idleBob;
      armGroupRef.current.position.z = s.armZ;
      armGroupRef.current.rotation.z = outrageShake * 0.45;
    }

    if (wristGroupRef.current) {
      wristGroupRef.current.rotation.x = s.wristTiltX + outrageShake * 0.6;
      wristGroupRef.current.rotation.z = s.wristTiltZ + outrageShake;
    }

    // Subtle beckoning pulse when waiting
    const beckon =
      conductorReaction === 'waiting' && !reducedMotion
        ? Math.max(0, Math.sin(t * 2.4)) * 0.18
        : 0;

    FINGERS.forEach((f, idx) => {
      const prox = fingerProxRefs.current[idx];
      const mid = fingerMidRefs.current[idx];
      const dist = fingerDistRefs.current[idx];

      const fingerBeckon = idx < 2 ? beckon : beckon * 0.4;
      const baseCurl = Math.max(-0.15, f.idleCurl + s.curlOffset + fingerBeckon);

      if (prox) {
        prox.rotation.x = baseCurl;
        prox.rotation.z = f.baseRotZ + (idx - 1.5) * -s.splay;
      }
      if (mid) {
        mid.rotation.x = Math.max(-0.08, baseCurl * 1.15);
      }
      if (dist) {
        dist.rotation.x = Math.max(-0.05, baseCurl * 0.9);
      }
    });

    if (thumbBaseRef.current && thumbTipRef.current) {
      thumbBaseRef.current.rotation.x = 0.28 + s.curlOffset * 0.55;
      thumbBaseRef.current.rotation.z = 0.55 + s.splay * 0.9;
      thumbTipRef.current.rotation.x = 0.35 + s.curlOffset * 0.65;
    }

    if (targetRingRef.current) {
      const showRing = conductorReaction !== 'outrage';
      targetRingRef.current.visible = showRing;
      if (showRing) {
        const pulse = conductorReaction === 'anticipating' ? 1.16 : 1 + Math.sin(t * 3.5) * 0.05;
        targetRingRef.current.scale.setScalar(pulse);
      }
    }
  });

  return (
    <group ref={armGroupRef} position={[0, 0.12, 0]} name="ConductorHandRig_Placeholder">
      {/* Forearm + Conductor Shirt Sleeve (#1F7A5A) */}
      <group position={[0, -0.78, -0.55]} rotation={[0.75, 0, 0]}>
        <mesh material={skinMaterial} position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.27, 0.55, 20]} />
        </mesh>
        <mesh material={sleeveMaterial} position={[0, -0.35, 0]} castShadow>
          <cylinderGeometry args={[0.31, 0.35, 0.95, 22]} />
        </mesh>
        {/* Sleeve cuff fold */}
        <mesh material={sleeveMaterial} position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.325, 0.325, 0.16, 22]} />
        </mesh>
        <mesh material={cuffButtonMaterial} position={[0.29, 0.08, 0.14]}>
          <sphereGeometry args={[0.032, 12, 12]} />
        </mesh>
      </group>

      {/* Wrist Pivot */}
      <group ref={wristGroupRef} position={[0, -0.15, 0]} rotation={[-0.68, 0, 0]}>
        {/* Sculpted Palm */}
        <mesh material={skinMaterial} position={[0, 0.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.68, 0.24]} />
        </mesh>
        {/* Rounded palm sides & inner palm pad */}
        <mesh material={palmCreaseMaterial} position={[0, 0.14, 0.09]} receiveShadow>
          <sphereGeometry args={[0.33, 18, 16]} />
        </mesh>
        {/* Thenar eminence (thumb muscle pad) */}
        <mesh
          material={palmCreaseMaterial}
          position={[-0.25, -0.02, 0.12]}
          rotation={[0, 0, 0.45]}
          scale={[0.85, 1.2, 0.7]}
        >
          <sphereGeometry args={[0.18, 14, 14]} />
        </mesh>

        {/* Subtle visual target ring on palm when waiting for fare */}
        <mesh ref={targetRingRef} position={[0, 0.16, 0.22]}>
          <ringGeometry args={[0.19, 0.24, 32]} />
          <meshBasicMaterial
            color={conductorReaction === 'anticipating' ? '#FFF6DC' : '#49A3E3'}
            transparent
            opacity={conductorReaction === 'anticipating' ? 0.85 : 0.42}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Thumb */}
        <group ref={thumbBaseRef} position={[-0.4, 0.04, 0.08]} rotation={[0.28, -0.35, 0.55]}>
          <mesh material={skinMaterial} position={[0, 0.14, 0]} castShadow>
            <capsuleGeometry args={[0.078, 0.2, 8, 14]} />
          </mesh>
          <group ref={thumbTipRef} position={[0, 0.29, 0]}>
            <mesh material={skinMaterial} position={[0, 0.11, 0]} castShadow>
              <capsuleGeometry args={[0.066, 0.16, 8, 14]} />
            </mesh>
          </group>
        </group>

        {/* 4 Articulated Fingers */}
        {FINGERS.map((f, idx) => (
          <group
            key={f.name}
            ref={(el) => {
              fingerProxRefs.current[idx] = el;
            }}
            position={f.basePos}
            rotation={[f.idleCurl, 0, f.baseRotZ]}
          >
            <mesh material={skinMaterial} position={[0, f.lengths[0] * 0.5, 0]} castShadow>
              <capsuleGeometry args={[f.radii[0], f.lengths[0] * 0.72, 8, 12]} />
            </mesh>

            <group
              ref={(el) => {
                fingerMidRefs.current[idx] = el;
              }}
              position={[0, f.lengths[0], 0]}
            >
              <mesh material={skinMaterial} position={[0, f.lengths[1] * 0.5, 0]} castShadow>
                <capsuleGeometry args={[f.radii[1], f.lengths[1] * 0.72, 8, 12]} />
              </mesh>

              <group
                ref={(el) => {
                  fingerDistRefs.current[idx] = el;
                }}
                position={[0, f.lengths[1], 0]}
              >
                <mesh material={skinMaterial} position={[0, f.lengths[2] * 0.5, 0]} castShadow>
                  <capsuleGeometry args={[f.radii[2], f.lengths[2] * 0.7, 8, 12]} />
                </mesh>
              </group>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
