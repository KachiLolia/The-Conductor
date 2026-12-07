import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getEnvMaterials } from '../../data/envMaterials';

const LAMP_Z_POSITIONS = [-4, 8, 18, 30, 40, 52, 62, 74];
const LANE_DASH_COUNT = 22;

export function RouteEnvironments() {
  const materials = useMemo(() => getEnvMaterials(), []);
  const laneInstancedRef = useRef<THREE.InstancedMesh>(null);
  const lampPoleInstancedRef = useRef<THREE.InstancedMesh>(null);
  const lampHeadInstancedRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (laneInstancedRef.current) {
      for (let i = 0; i < LANE_DASH_COUNT; i += 1) {
        dummy.position.set(-2.4, 0.012, -8 + i * 4);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        laneInstancedRef.current.setMatrixAt(i, dummy.matrix);
      }
      laneInstancedRef.current.instanceMatrix.needsUpdate = true;
    }

    if (lampPoleInstancedRef.current && lampHeadInstancedRef.current) {
      LAMP_Z_POSITIONS.forEach((z, idx) => {
        dummy.rotation.set(0, 0, 0);
        dummy.position.set(4.1, 2.35, z);
        dummy.updateMatrix();
        lampPoleInstancedRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(3.65, 4.45, z);
        dummy.updateMatrix();
        lampHeadInstancedRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      lampPoleInstancedRef.current.instanceMatrix.needsUpdate = true;
      lampHeadInstancedRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  return (
    <group name="PortHarcourtRouteEnvironments">
      {/* Continuous Asphalt Road Surface */}
      <mesh
        material={materials.asphalt}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-1.2, 0, 32]}
        receiveShadow
      >
        <planeGeometry args={[12, 112]} />
      </mesh>

      {/* Instanced Lane Markings (1 draw call) */}
      <instancedMesh
        ref={laneInstancedRef}
        args={[undefined, undefined, LANE_DASH_COUNT]}
        material={materials.laneMark}
      >
        <planeGeometry args={[0.2, 1.9]} />
      </instancedMesh>

      {/* Continuous Curbside Sidewalk (+X) & Opposite Median (-X) */}
      <mesh material={materials.curb} position={[5.6, 0.07, 32]} receiveShadow>
        <boxGeometry args={[7.4, 0.14, 112]} />
        </mesh>
      <mesh material={materials.curb} position={[-6.8, 0.08, 32]} receiveShadow>
        <boxGeometry args={[3.2, 0.16, 112]} />
      </mesh>

      {/* Instanced Streetlamp Poles & Heads */}
      <instancedMesh
        ref={lampPoleInstancedRef}
        args={[undefined, undefined, LAMP_Z_POSITIONS.length]}
        material={materials.steelPole}
      >
        <cylinderGeometry args={[0.06, 0.08, 4.4, 8]} />
      </instancedMesh>
      <instancedMesh
        ref={lampHeadInstancedRef}
        args={[undefined, undefined, LAMP_Z_POSITIONS.length]}
        material={materials.lampGlow}
      >
        <boxGeometry args={[0.75, 0.12, 0.24]} />
      </instancedMesh>

      {/* ================================================================ */}
      {/* 1. ELEME / OIL MILL (z = -4 .. +6): Boarding Hub & Market Kiosks */}
      {/* ================================================================ */}
      <group name="Env_ElemeOilMill">
        {/* Bus Stop Signpost */}
        <group position={[2.25, 0.14, 3.2]}>
          <mesh material={materials.steelPole} position={[0, 1.3, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 2.6, 10]} />
          </mesh>
          <mesh material={materials.signs.eleme} position={[0, 2.45, 0]} castShadow>
            <boxGeometry args={[1.15, 0.44, 0.08]} />
          </mesh>
        </group>

        {/* Bus Shelter with Corrugated Zinc Roof & Bench */}
        <group position={[4.9, 0.14, -0.4]}>
          <mesh material={materials.plasterBlue} position={[0.65, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 2.3, 3.4]} />
          </mesh>
          {[-1.5, 1.5].map((z) => (
            <mesh key={`epost-${z}`} material={materials.steelPole} position={[-0.55, 1.15, z]}>
              <cylinderGeometry args={[0.04, 0.04, 2.3, 8]} />
            </mesh>
          ))}
          <mesh material={materials.zincRoof} position={[0.05, 2.36, 0]} rotation={[0, 0, -0.08]} castShadow>
            <boxGeometry args={[1.65, 0.08, 3.6]} />
          </mesh>
          <mesh material={materials.wood} position={[0.2, 0.45, 0]} castShadow>
            <boxGeometry args={[0.52, 0.1, 2.6]} />
          </mesh>
        </group>

        {/* Roadside Market Kiosks */}
        <group position={[6.8, 0.14, 3.8]}>
          <mesh material={materials.plasterWarm} position={[0, 1.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 2.6, 3.4]} />
          </mesh>
          <mesh material={materials.zincRoof} position={[-0.35, 2.68, 0]} rotation={[0, 0, 0.12]}>
            <boxGeometry args={[3.4, 0.08, 3.8]} />
          </mesh>
          <mesh material={materials.plasterGreen} position={[-1.45, 1.95, 0]}>
            <boxGeometry args={[0.9, 0.12, 3.1]} />
          </mesh>
        </group>

        {/* Opposite Side Roadside Building */}
        <mesh material={materials.plasterWarm} position={[-7.6, 2.0, -1.0]} receiveShadow>
          <boxGeometry args={[3.6, 4.0, 7.5]} />
        </mesh>
      </group>

      {/* ================================================================ */}
      {/* 2. ELIOZU (z = 24): Flyover Piers, Overhead Bridge Deck & Kiosk  */}
      {/* ================================================================ */}
      <group position={[0, 0, 24]} name="Env_Eliozu">
        {/* Concrete Flyover Piers */}
        <mesh material={materials.concrete} position={[3.35, 2.15, 0]} castShadow>
          <boxGeometry args={[0.72, 4.3, 0.85]} />
        </mesh>
        <mesh material={materials.concrete} position={[-4.5, 2.15, 0]} castShadow>
          <boxGeometry args={[0.72, 4.3, 0.85]} />
        </mesh>
        {/* Flared Pier Caps */}
        <mesh material={materials.concrete} position={[3.35, 4.15, 0]}>
          <boxGeometry args={[1.25, 0.36, 1.3]} />
        </mesh>
        <mesh material={materials.concrete} position={[-4.5, 4.15, 0]}>
          <boxGeometry args={[1.25, 0.36, 1.3]} />
        </mesh>
        {/* Overhead Flyover Bridge Deck */}
        <mesh material={materials.concrete} position={[-0.6, 4.6, 0]} castShadow>
          <boxGeometry args={[11.8, 0.65, 2.6]} />
        </mesh>
        {/* Bridge Parapet Guardrails */}
        <mesh material={materials.curb} position={[-0.6, 5.1, 1.15]}>
          <boxGeometry args={[11.8, 0.42, 0.18]} />
        </mesh>
        <mesh material={materials.curb} position={[-0.6, 5.1, -1.15]}>
          <boxGeometry args={[11.8, 0.42, 0.18]} />
        </mesh>

        {/* Eliozu Location Sign */}
        <group position={[2.35, 0.14, -2.0]}>
          <mesh material={materials.steelPole} position={[0, 1.35, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 2.7, 8]} />
          </mesh>
          <mesh material={materials.signs.eliozu} position={[0, 2.55, 0]}>
            <boxGeometry args={[1.15, 0.44, 0.08]} />
          </mesh>
        </group>

        {/* Eliozu Roadside Shop */}
        <group position={[6.5, 0.14, -1.5]}>
          <mesh material={materials.plasterBlue} position={[0, 1.4, 0]}>
            <boxGeometry args={[2.8, 2.8, 4.4]} />
          </mesh>
          <mesh material={materials.zincRoof} position={[-0.2, 2.86, 0]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[3.3, 0.08, 4.6]} />
          </mesh>
        </group>
      </group>

      {/* ================================================================ */}
      {/* 3. RUMOKORO (z = 44): Busy Junction, Shops & Traffic Island     */}
      {/* ================================================================ */}
      <group position={[0, 0, 44]} name="Env_Rumokoro">
        {/* Rumokoro Signboard */}
        <group position={[2.35, 0.14, 1.8]}>
          <mesh material={materials.steelPole} position={[0, 1.35, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 2.7, 8]} />
          </mesh>
          <mesh material={materials.signs.rumokoro} position={[0, 2.55, 0]}>
            <boxGeometry args={[1.25, 0.44, 0.08]} />
          </mesh>
        </group>

        {/* Multi-Shop Junction Strip */}
        <group position={[5.6, 0.14, -1.8]}>
          <mesh material={materials.plasterGreen} position={[0, 1.25, 0]}>
            <boxGeometry args={[2.2, 2.5, 2.8]} />
          </mesh>
          <mesh material={materials.zincRoof} position={[-0.2, 2.56, 0]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[2.7, 0.08, 3.0]} />
          </mesh>
        </group>
        <group position={[5.6, 0.14, 1.5]}>
          <mesh material={materials.plasterWarm} position={[0, 1.35, 0]}>
            <boxGeometry args={[2.2, 2.7, 2.6]} />
          </mesh>
          <mesh material={materials.zincRoof} position={[-0.2, 2.76, 0]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[2.7, 0.08, 2.8]} />
          </mesh>
        </group>

        {/* Junction Median / Roundabout Island Across Road */}
        <mesh material={materials.curb} position={[-5.2, 0.2, 0]}>
          <cylinderGeometry args={[1.6, 1.75, 0.32, 16]} />
        </mesh>
        <mesh material={materials.foliage} position={[-5.2, 1.25, 0]}>
          <coneGeometry args={[0.9, 1.6, 10]} />
        </mesh>
      </group>

      {/* ================================================================ */}
      {/* 4. CHOBA (z = 66): Campus Gate Arch, Terminal & Exit Apron      */}
      {/* ================================================================ */}
      <group position={[0, 0, 66]} name="Env_Choba">
        {/* Twin Terracotta Terminal / Campus Gate Pillars */}
        <mesh material={materials.terracotta} position={[4.2, 1.9, 0]} castShadow>
          <boxGeometry args={[0.75, 3.8, 0.75]} />
        </mesh>
        <mesh material={materials.terracotta} position={[6.8, 1.9, 0]} castShadow>
          <boxGeometry args={[0.75, 3.8, 0.75]} />
        </mesh>
        {/* Overhead Arch Beam + Choba Sign */}
        <mesh material={materials.plasterWarm} position={[5.5, 3.95, 0]} castShadow>
          <boxGeometry args={[3.6, 0.55, 0.95]} />
        </mesh>
        <mesh material={materials.signs.choba} position={[5.5, 3.95, -0.52]}>
          <boxGeometry args={[2.1, 0.65, 0.08]} />
        </mesh>

        {/* Roadside Terminal Kiosk */}
        <group position={[6.2, 0.14, 3.2]}>
          <mesh material={materials.plasterBlue} position={[0, 1.25, 0]}>
            <boxGeometry args={[2.4, 2.5, 3.2]} />
          </mesh>
          <mesh material={materials.zincRoof} position={[-0.2, 2.56, 0]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[2.9, 0.08, 3.4]} />
          </mesh>
        </group>

        {/* Roadside Trees */}
        {[-3.2, 4.8].map((zOff) => (
          <group key={`tree-${zOff}`} position={[4.4, 0.14, zOff]}>
            <mesh material={materials.wood} position={[0, 1.1, 0]}>
              <cylinderGeometry args={[0.1, 0.14, 2.2, 8]} />
            </mesh>
            <mesh material={materials.foliage} position={[0, 2.6, 0]}>
              <dodecahedronGeometry args={[0.95, 0]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
