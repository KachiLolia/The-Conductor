import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { ConductorHand } from './ConductorHand';
import { FareNote3D } from './FareNote3D';
import { useRideStore } from '../../store/rideStore';

export function HandTestScene() {
  const conductorReaction = useRideStore((s) => s.conductorReaction);
  const reducedMotion = useRideStore((s) => s.reducedMotion);
  const lowPowerMode = useRideStore((s) => s.lowPowerMode);

  const { camera, size } = useThree();
  const outrageLightRef = useRef<THREE.PointLight>(null);
  const interiorGroupRef = useRef<THREE.Group>(null);
  const shakeRef = useRef({ intensity: 0 });

  // Portrait-aware camera framing: pull back slightly on narrow mobile screens
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const persp = camera as THREE.PerspectiveCamera;
    if (aspect < 0.75) {
      persp.fov = 48;
      persp.position.set(0, 0.12, 4.45);
    } else {
      persp.fov = 40;
      persp.position.set(0, 0.15, 3.85);
    }
    persp.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  useEffect(() => {
    if (conductorReaction === 'outrage') {
      if (!reducedMotion) {
        shakeRef.current.intensity = 1;
        gsap.to(shakeRef.current, {
          intensity: 0,
          duration: 0.75,
          ease: 'power2.out',
        });

        // Subtle bus interior stretch / recoil on outrage
        if (interiorGroupRef.current) {
          gsap.fromTo(
            interiorGroupRef.current.scale,
            { z: 1, x: 1 },
            { z: 1.24, x: 0.94, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out' }
          );
        }
      }

      if (outrageLightRef.current) {
        gsap.fromTo(
          outrageLightRef.current,
          { intensity: 0.5 },
          { intensity: 9.5, duration: 0.2, yoyo: true, repeat: 3, ease: 'power1.inOut' }
        );
      }
    } else if (outrageLightRef.current) {
      gsap.to(outrageLightRef.current, { intensity: 0, duration: 0.3 });
    }
  }, [conductorReaction, reducedMotion]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const aspect = size.width / Math.max(size.height, 1);
    const baseZ = aspect < 0.75 ? 4.45 : 3.85;
    const baseY = aspect < 0.75 ? 0.12 : 0.15;

    if (!reducedMotion && shakeRef.current.intensity > 0.01) {
      const s = shakeRef.current.intensity;
      camera.position.x = Math.sin(t * 48) * 0.09 * s;
      camera.position.y = baseY + Math.cos(t * 41) * 0.07 * s;
      camera.position.z = baseZ - 0.15 * s;
    } else {
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.15);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, baseY, 0.15);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseZ, 0.15);
    }
    camera.lookAt(0, -0.15, 0.4);
  });

  return (
    <>
      <color attach="background" args={['#0B0907']} />
      <fog attach="fog" args={['#0B0907', 4.5, 11]} />

      {/* Warm bus cabin overhead + cool window fill */}
      <ambientLight intensity={0.75} color="#FFF6DC" />
      <directionalLight
        position={[2.4, 3.8, 3.2]}
        intensity={2.1}
        color="#FFF6DC"
        castShadow={!lowPowerMode}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-2.6, 1.4, 1.8]} intensity={3.2} color="#49A3E3" />
      <pointLight ref={outrageLightRef} position={[0.4, 0.6, 1.5]} intensity={0} color="#E8412C" />

      {/* Subtle bus interior ribs & painted panel backdrop */}
      <group ref={interiorGroupRef} position={[0, 0, -1.6]}>
        {/* Bus blue interior panel */}
        <mesh position={[0, 0.4, -0.6]} receiveShadow>
          <planeGeometry args={[9, 5]} />
          <meshStandardMaterial color="#162938" roughness={0.85} metalness={0.2} />
        </mesh>
        {/* Painted bus blue window frame strip */}
        <mesh position={[0, 1.35, -0.45]}>
          <boxGeometry args={[8.5, 0.26, 0.18]} />
          <meshStandardMaterial color="#49A3E3" roughness={0.55} metalness={0.25} />
        </mesh>
        {/* Metal handrail */}
        <mesh position={[0, 1.65, 0.35]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 6.5, 12]} />
          <meshStandardMaterial color="#b9c2c9" roughness={0.35} metalness={0.75} />
        </mesh>
      </group>

      <ConductorHand />
      <FareNote3D />
    </>
  );
}
