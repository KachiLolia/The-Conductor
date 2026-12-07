import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BUS_COLORS, BUS_DIMS } from '../../data/busLayout';
import { useRideStore } from '../../store/rideStore';

const VISITOR_HAND_POS = new THREE.Vector3(-0.22, 1.36, 0.16);
const CONDUCTOR_HAND_POS = new THREE.Vector3(0.22, 1.54, 1.04);

function createSimpleNoteTexture(bg: string, label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#0B0907';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 112);
  ctx.fillStyle = '#0B0907';
  ctx.font = 'bold 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sequence 4: The Change (0.46 -> 0.62, Inside the bus)
 * Renders the fare handoff zone, 3D payment note moving to the conductor's hand,
 * and 3D change note returning from the conductor to the visitor.
 */
export function StopFour() {
  const ringRef = useRef<THREE.Mesh>(null);
  const paymentNoteRef = useRef<THREE.Mesh>(null);
  const changeNoteRef = useRef<THREE.Mesh>(null);

  const payTex = useMemo(() => createSimpleNoteTexture('#d8e9df', 'FARE'), []);
  const changeTex = useMemo(() => createSimpleNoteTexture('#FFF6DC', 'CHANGE'), []);

  useEffect(() => {
    return () => {
      payTex.dispose();
      changeTex.dispose();
    };
  }, [payTex, changeTex]);

  useFrame(({ clock }, delta) => {
    const { scrollProgress, reducedMotion, fareCollectionStatus, changeDue } =
      useRideStore.getState();
    const dt = reducedMotion ? 1 : Math.min(1, delta * 9);

    if (ringRef.current) {
      const active = scrollProgress >= 0.46 && scrollProgress < 0.62;
      ringRef.current.visible = active;
      if (active && !reducedMotion) {
        const pulse = 1 + Math.sin(clock.getElapsedTime() * 3.5) * 0.08;
        ringRef.current.scale.setScalar(pulse);
      }
    }

    // 3D Payment Note: moves from visitor -> conductor hand
    if (paymentNoteRef.current) {
      const showPay =
        fareCollectionStatus === 'payment_received' ||
        fareCollectionStatus === 'calculating_change';
      paymentNoteRef.current.visible = showPay;
      if (showPay) {
        paymentNoteRef.current.position.lerp(CONDUCTOR_HAND_POS, dt);
      } else {
        paymentNoteRef.current.position.copy(VISITOR_HAND_POS);
      }
    }

    // 3D Change Note: moves from conductor hand -> visitor when returning_change
    if (changeNoteRef.current) {
      const showChange = fareCollectionStatus === 'returning_change' && changeDue > 0;
      changeNoteRef.current.visible = showChange;
      if (showChange) {
        changeNoteRef.current.position.lerp(VISITOR_HAND_POS, dt);
        if (!reducedMotion) {
          changeNoteRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 4) * 0.08;
        }
      } else {
        changeNoteRef.current.position.copy(CONDUCTOR_HAND_POS);
      }
    }
  });

  return (
    <group name="StopFour_TheChange">
      {/* Reserved fare handoff zone marker on the aisle floor */}
      <mesh
        ref={ringRef}
        position={[0.12, BUS_DIMS.floorY + 0.05, 0.72]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
      >
        <ringGeometry args={[0.18, 0.24, 28]} />
        <meshBasicMaterial
          color={BUS_COLORS.busBlue}
          transparent
          opacity={0.75}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 3D Payment Note (Visitor -> Conductor) */}
      <mesh
        ref={paymentNoteRef}
        position={VISITOR_HAND_POS}
        rotation={[-0.4, 0.2, 0]}
        visible={false}
        name="JourneyPaymentNote3D"
      >
        <planeGeometry args={[0.32, 0.16]} />
        <meshStandardMaterial map={payTex} roughness={0.65} side={THREE.DoubleSide} />
      </mesh>

      {/* 3D Change Note (Conductor -> Visitor) */}
      <mesh
        ref={changeNoteRef}
        position={CONDUCTOR_HAND_POS}
        rotation={[-0.35, -0.15, 0]}
        visible={false}
        name="JourneyChangeNote3D"
      >
        <planeGeometry args={[0.32, 0.16]} />
        <meshStandardMaterial map={changeTex} roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
