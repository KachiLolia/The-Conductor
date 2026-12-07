import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PALM_TARGET_WORLD } from './ConductorHand';
import { useRideStore } from '../../store/rideStore';

const NOTE_REST_POS = new THREE.Vector3(0, -1.05, 1.35);
const SNAP_RADIUS = 0.85;

function createPlaceholderNoteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Cream-teal Nigerian ₦1,000-inspired placeholder note
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#d8e9df');
    grad.addColorStop(0.5, '#FFF6DC');
    grad.addColorStop(1, '#c5dce8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Decorative border
    ctx.strokeStyle = '#1F7A5A';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 484, 228);

    ctx.strokeStyle = '#49A3E3';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 464, 208);

    // Guilloche-style pattern circle
    ctx.beginPath();
    ctx.arc(256, 128, 72, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(31, 122, 90, 0.28)';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Big ₦1000
    ctx.fillStyle = '#0B0907';
    ctx.font = 'bold 74px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('₦1,000', 256, 122);

    // Corner denominations
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#1F7A5A';
    ctx.textAlign = 'left';
    ctx.fillText('₦1000', 38, 56);
    ctx.textAlign = 'right';
    ctx.fillText('₦1000', 474, 208);

    // Clear placeholder label
    ctx.fillStyle = '#E8412C';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PORT HARCOURT FARE NOTE · PLACEHOLDER', 256, 188);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function FareNote3D() {
  const fareStatus = useRideStore((s) => s.fareStatus);
  const reducedMotion = useRideStore((s) => s.reducedMotion);
  const setFareStatus = useRideStore((s) => s.setFareStatus);
  const submitFare = useRideStore((s) => s.submitFare);

  const meshRef = useRef<THREE.Mesh>(null);
  const isDraggingRef = useRef(false);
  const dragPosRef = useRef(NOTE_REST_POS.clone());
  const prevPosRef = useRef(NOTE_REST_POS.clone());

  const { camera, gl } = useThree();

  const noteTexture = useMemo(() => createPlaceholderNoteTexture(), []);
  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0.35, 1).normalize(), -1.1), []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointerNdc = useMemo(() => new THREE.Vector2(), []);
  const intersectPoint = useMemo(() => new THREE.Vector3(), []);

  // Store original flat vertex positions for paper-bend deformation
  const baseGeoPositions = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1.18, 0.58, 12, 6);
    return {
      geometry: geo,
      initialZ: Float32Array.from(
        (geo.attributes.position as THREE.BufferAttribute).array as Float32Array
      ),
    };
  }, []);

  useEffect(() => {
    return () => {
      noteTexture.dispose();
      baseGeoPositions.geometry.dispose();
    };
  }, [noteTexture, baseGeoPositions]);

  // Reset position when user clicks "Try again"
  useEffect(() => {
    if (fareStatus === 'idle') {
      isDraggingRef.current = false;
      dragPosRef.current.copy(NOTE_REST_POS);
    }
  }, [fareStatus]);

  useEffect(() => {
    const dom = gl.domElement;

    const updatePointerFromClient = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(dragPlane, intersectPoint)) {
        // Clamp to comfortable viewport bounds
        dragPosRef.current.set(
          THREE.MathUtils.clamp(intersectPoint.x, -1.6, 1.6),
          THREE.MathUtils.clamp(intersectPoint.y, -1.45, 1.35),
          THREE.MathUtils.clamp(intersectPoint.z, 0.1, 1.6)
        );

        const distToPalm = dragPosRef.current.distanceTo(PALM_TARGET_WORLD);
        if (distToPalm < SNAP_RADIUS || dragPosRef.current.y > -0.1) {
          setFareStatus('hovering_hand');
        } else {
          setFareStatus('dragging');
        }
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      updatePointerFromClient(e.clientX, e.clientY);
    };

    const handlePointerUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      document.body.style.cursor = 'auto';

      const status = useRideStore.getState().fareStatus;
      if (status === 'hovering_hand') {
        submitFare();
      } else {
        setFareStatus('idle');
        dragPosRef.current.copy(NOTE_REST_POS);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [camera, dragPlane, gl.domElement, intersectPoint, pointerNdc, raycaster, setFareStatus, submitFare]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (fareStatus === 'submitted') return;
    e.stopPropagation();
    isDraggingRef.current = true;
    document.body.style.cursor = 'grabbing';
    setFareStatus('dragging');
  };

  useFrame(({ clock }, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (fareStatus === 'submitted') {
      // Snap into palm, then slightly drop/crumble away during outrage
      const target = PALM_TARGET_WORLD.clone().add(new THREE.Vector3(0, -0.04, 0.12));
      mesh.position.lerp(target, reducedMotion ? 1 : Math.min(1, dt * 14));
      mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, -0.55, dt * 10);
      mesh.rotation.z = THREE.MathUtils.lerp(mesh.rotation.z, 0.25, dt * 10);
      mesh.scale.lerp(new THREE.Vector3(0.76, 0.76, 0.76), dt * 10);
      return;
    }

    const targetPos = isDraggingRef.current
      ? dragPosRef.current
      : NOTE_REST_POS.clone().add(
          new THREE.Vector3(0, reducedMotion ? 0 : Math.sin(t * 2.2) * 0.035, 0)
        );

    mesh.position.lerp(targetPos, reducedMotion ? 1 : Math.min(1, dt * 16));
    mesh.scale.lerp(
      new THREE.Vector3(isDraggingRef.current ? 1.06 : 1, isDraggingRef.current ? 1.06 : 1, 1),
      dt * 12
    );

    // Tilt note naturally with drag velocity
    const vx = (mesh.position.x - prevPosRef.current.x) / Math.max(dt, 0.001);
    const vy = (mesh.position.y - prevPosRef.current.y) / Math.max(dt, 0.001);
    prevPosRef.current.copy(mesh.position);

    const targetRotZ = isDraggingRef.current ? THREE.MathUtils.clamp(-vx * 0.035, -0.32, 0.32) : -0.06;
    const targetRotX = isDraggingRef.current ? THREE.MathUtils.clamp(-0.25 + vy * 0.025, -0.6, 0.2) : -0.22;
    mesh.rotation.z = THREE.MathUtils.lerp(mesh.rotation.z, targetRotZ, dt * 10);
    mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, targetRotX, dt * 10);

    // Subtle paper bend along X edges
    if (!reducedMotion) {
      const posAttr = baseGeoPositions.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const init = baseGeoPositions.initialZ;
      const flutterAmp = isDraggingRef.current ? 0.055 : 0.018;
      for (let i = 0; i < posAttr.count; i += 1) {
        const x = init[i * 3];
        const y = init[i * 3 + 1];
        arr[i * 3 + 2] =
          init[i * 3 + 2] + Math.sin(x * 3.5 + t * 5.2) * flutterAmp + y * y * 0.08;
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={baseGeoPositions.geometry}
      position={NOTE_REST_POS}
      rotation={[-0.22, 0, -0.06]}
      onPointerDown={handlePointerDown}
      onPointerOver={() => {
        if (!isDraggingRef.current && fareStatus !== 'submitted') {
          document.body.style.cursor = 'grab';
        }
      }}
      onPointerOut={() => {
        if (!isDraggingRef.current) {
          document.body.style.cursor = 'auto';
        }
      }}
      castShadow
      name="FareNote1000_Placeholder"
    >
      <meshStandardMaterial
        map={noteTexture}
        roughness={0.72}
        metalness={0.04}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
