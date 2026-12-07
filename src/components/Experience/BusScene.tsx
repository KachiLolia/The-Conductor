import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BusExterior } from './BusExterior';
import { BusInterior } from './BusInterior';
import { BusDoors } from './BusDoors';
import { RouteEnvironments } from '../Environment/RouteEnvironments';
import { StopOne } from '../Stops/StopOne';
import { StopTwo } from '../Stops/StopTwo';
import { StopThree } from '../Stops/StopThree';
import { StopFour } from '../Stops/StopFour';
import { StopFive } from '../Stops/StopFive';
import { StopSix } from '../Stops/StopSix';
import { getBusMaterials } from '../../data/busMaterials';
import { getEnvMaterials } from '../../data/envMaterials';
import { computeBusTravelZ } from '../../data/routeMotion';
import { useRideStore } from '../../store/rideStore';

export function BusScene() {
  const lowPowerMode = useRideStore((s) => s.lowPowerMode);
  const dayMode = useRideStore((s) => s.dayMode);
  const { gl, scene } = useThree();
  const busGroupRef = useRef<THREE.Group>(null);
  const envGroupRef = useRef<THREE.Group>(null);

  // Sync headlight & streetlamp emissive intensity with Day/Night mode
  useEffect(() => {
    const busMats = getBusMaterials();
    const envMats = getEnvMaterials();
    busMats.headlight.emissiveIntensity = dayMode ? 0.15 : 0.85;
    busMats.brakeLight.emissiveIntensity = dayMode ? 0.35 : 0.75;
    envMats.lampGlow.emissiveIntensity = dayMode ? 0.08 : 0.9;
  }, [dayMode]);

  // Record real WebGLRenderer stats for performance inspection
  useEffect(() => {
    const id = window.setTimeout(() => {
      let lights = 0;
      let meshes = 0;
      scene.traverse((obj) => {
        if ((obj as THREE.Light).isLight) lights += 1;
        if ((obj as THREE.Mesh).isMesh) meshes += 1;
      });
      (window as unknown as Record<string, unknown>).__CONDUCTOR_PERF__ = {
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        lights,
        meshes,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        lowPowerMode,
      };
    }, 300);
    return () => window.clearTimeout(id);
  }, [gl, scene, lowPowerMode]);

  // Move roadside environment past the bus using smooth acceleration/stop plateaus
  useFrame(() => {
    if (!envGroupRef.current) return;
    const { scrollProgress, selectedDestination } = useRideStore.getState();
    const routeAlpha = THREE.MathUtils.clamp((scrollProgress - 0.62) / (0.86 - 0.62), 0, 1);
    const { distanceZ } = computeBusTravelZ(routeAlpha, selectedDestination ?? 'choba');
    envGroupRef.current.position.z = -distanceZ;
  });

  const skyColor = dayMode ? '#7fb2d9' : '#10151b';

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, dayMode ? 16 : 12, dayMode ? 44 : 34]} />

      {/* Exterior + Cabin Lighting (Day vs Night) */}
      <ambientLight intensity={dayMode ? 0.95 : 0.65} color={dayMode ? '#fff9eb' : '#FFF6DC'} />
      <directionalLight
        position={[6, 9, 7]}
        intensity={dayMode ? 2.45 : 1.75}
        color={dayMode ? '#fff5dc' : '#d8e9ff'}
        castShadow={!lowPowerMode}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {!lowPowerMode && (
        <directionalLight
          position={[-5, 4, -6]}
          intensity={dayMode ? 0.95 : 0.75}
          color={dayMode ? '#bde0ff' : '#49A3E3'}
        />
      )}
      {/* Cabin interior overhead fill */}
      <pointLight
        position={[0, 2.25, 0.8]}
        intensity={dayMode ? 1.2 : 2.3}
        distance={6}
        color="#FFF6DC"
      />
      <pointLight
        position={[0, 2.25, -1.6]}
        intensity={dayMode ? 1.0 : 1.9}
        distance={6}
        color="#FFF6DC"
      />

      {/* Bus Assembly + Six Narrative Sequences */}
      <group ref={busGroupRef} name="PortHarcourtBus_Final">
        <BusExterior />
        <BusInterior />
        <BusDoors />

        <StopOne busGroupRef={busGroupRef} />
        <StopTwo />
        <StopThree busGroupRef={busGroupRef} />
        <StopFour />
        <StopFive busGroupRef={busGroupRef} />
        <StopSix busGroupRef={busGroupRef} />
      </group>

      {/* Final Stylised Route Environments (Eleme/Oil Mill -> Eliozu -> Rumokoro -> Choba) */}
      <group ref={envGroupRef} name="RouteEnvironments_Container">
        <RouteEnvironments />
      </group>
    </>
  );
}
