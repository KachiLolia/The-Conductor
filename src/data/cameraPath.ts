import * as THREE from 'three';
import { ExplorationZone, NarrativeMomentId } from '../store/rideStore';
import { DESTINATIONS, DestinationId, DestinationSpec } from './dialogue';

export const MOCK_DESTINATIONS: Record<DestinationId, DestinationSpec> = DESTINATIONS;

export interface NarrativeMomentConfig {
  id: NarrativeMomentId;
  title: string;
  start: number;
  end: number;
  explorationZone: ExplorationZone;
  maxYawRad: number;
  minPitchRad: number;
  maxPitchRad: number;
}

export const NARRATIVE_MOMENTS: NarrativeMomentConfig[] = [
  {
    id: 1,
    title: '1. The Horn',
    start: 0.0,
    end: 0.14,
    explorationZone: 'exterior',
    maxYawRad: 0.45,
    minPitchRad: -0.18,
    maxPitchRad: 0.25,
  },
  {
    id: 2,
    title: '2. The Paintwork',
    start: 0.14,
    end: 0.3,
    explorationZone: 'exterior',
    maxYawRad: 0.65,
    minPitchRad: -0.22,
    maxPitchRad: 0.28,
  },
  {
    id: 3,
    title: '3. The Door',
    start: 0.3,
    end: 0.46,
    explorationZone: 'none',
    maxYawRad: 0,
    minPitchRad: 0,
    maxPitchRad: 0,
  },
  {
    id: 4,
    title: '4. The Change',
    start: 0.46,
    end: 0.62,
    explorationZone: 'interior',
    maxYawRad: 1.08,
    minPitchRad: -0.32,
    maxPitchRad: 0.38,
  },
  {
    id: 5,
    title: '5. The Route',
    start: 0.62,
    end: 0.86,
    explorationZone: 'interior',
    maxYawRad: 1.15,
    minPitchRad: -0.32,
    maxPitchRad: 0.38,
  },
  {
    id: 6,
    title: '6. Your Stop',
    start: 0.86,
    end: 1.0,
    explorationZone: 'none',
    maxYawRad: 0,
    minPitchRad: 0,
    maxPitchRad: 0,
  },
];

export function getMomentForProgress(progress: number): NarrativeMomentConfig {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  for (let i = 0; i < NARRATIVE_MOMENTS.length; i += 1) {
    const m = NARRATIVE_MOMENTS[i];
    if (p >= m.start && (p < m.end || i === NARRATIVE_MOMENTS.length - 1)) {
      return m;
    }
  }
  return NARRATIVE_MOMENTS[0];
}

interface Keyframe {
  t: number;
  pos: [number, number, number];
  mobilePos: [number, number, number];
  look: [number, number, number];
  fov: number;
  mobileFov: number;
}

const CAMERA_KEYFRAMES: Keyframe[] = [
  // 1. The Horn (approach)
  {
    t: 0.0,
    pos: [0.6, 1.45, 7.6],
    mobilePos: [0.45, 1.5, 9.1],
    look: [0, 1.35, 1.2],
    fov: 42,
    mobileFov: 50,
  },
  {
    t: 0.14,
    pos: [0.55, 1.45, 5.1],
    mobilePos: [0.5, 1.48, 6.2],
    look: [0.15, 1.38, 1.8],
    fov: 42,
    mobileFov: 50,
  },
  // 2. The Paintwork (exterior sweep)
  {
    t: 0.21,
    pos: [2.35, 1.55, 2.7],
    mobilePos: [2.75, 1.55, 2.9],
    look: [1.05, 1.45, 1.1],
    fov: 38,
    mobileFov: 46,
  },
  {
    t: 0.3,
    pos: [2.45, 1.55, -0.45],
    mobilePos: [2.85, 1.55, -0.45],
    look: [1.05, 1.45, 0.25],
    fov: 38,
    mobileFov: 46,
  },
  // 3. The Door (move to entrance -> pass through doorway -> settle into visitor seat)
  {
    t: 0.35,
    pos: [3.05, 1.52, 1.62],
    mobilePos: [3.45, 1.52, 1.68],
    look: [0.35, 1.48, 1.48],
    fov: 42,
    mobileFov: 50,
  },
  {
    t: 0.4,
    pos: [0.95, 1.52, 1.56],
    mobilePos: [0.95, 1.52, 1.56],
    look: [0.15, 1.48, 1.1],
    fov: 45,
    mobileFov: 52,
  },
  {
    t: 0.46,
    pos: [-0.35, 1.52, -0.35],
    mobilePos: [-0.32, 1.52, -0.48],
    look: [0.42, 1.48, 1.35],
    fov: 46,
    mobileFov: 54,
  },
  // 4. The Change (inside visitor seat looking at conductor)
  {
    t: 0.62,
    pos: [-0.35, 1.52, -0.35],
    mobilePos: [-0.32, 1.52, -0.48],
    look: [0.42, 1.48, 1.35],
    fov: 46,
    mobileFov: 54,
  },
  // 5. The Route (look toward window & aisle during travel)
  {
    t: 0.74,
    pos: [-0.3, 1.56, -0.55],
    mobilePos: [-0.28, 1.56, -0.65],
    look: [1.9, 1.5, -0.15],
    fov: 48,
    mobileFov: 56,
  },
  {
    t: 0.86,
    pos: [-0.3, 1.54, -0.7],
    mobilePos: [-0.28, 1.54, -0.75],
    look: [0.35, 1.48, 1.2],
    fov: 46,
    mobileFov: 54,
  },
  // 6. Your Stop (turn to rear & exit out rear doors)
  {
    t: 0.92,
    pos: [0, 1.55, -1.6],
    mobilePos: [0, 1.55, -1.4],
    look: [0, 1.45, -5.2],
    fov: 46,
    mobileFov: 54,
  },
  {
    t: 1.0,
    pos: [0, 1.55, -4.9],
    mobilePos: [0, 1.55, -5.4],
    look: [0, 1.45, -8.5],
    fov: 46,
    mobileFov: 54,
  },
];

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();

export function sampleCinematicPose(
  progress: number,
  isPortrait: boolean,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3
): number {
  const p = THREE.MathUtils.clamp(progress, 0, 1);

  let k0 = CAMERA_KEYFRAMES[0];
  let k1 = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];

  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i += 1) {
    if (p >= CAMERA_KEYFRAMES[i].t && p <= CAMERA_KEYFRAMES[i + 1].t) {
      k0 = CAMERA_KEYFRAMES[i];
      k1 = CAMERA_KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, k1.t - k0.t);
  const rawAlpha = THREE.MathUtils.clamp((p - k0.t) / span, 0, 1);
  // Smoothstep easing between keyframes
  const alpha = rawAlpha * rawAlpha * (3 - 2 * rawAlpha);

  _a.set(...(isPortrait ? k0.mobilePos : k0.pos));
  _b.set(...(isPortrait ? k1.mobilePos : k1.pos));
  outPos.lerpVectors(_a, _b, alpha);

  _a.set(...k0.look);
  _b.set(...k1.look);
  outLook.lerpVectors(_a, _b, alpha);

  const fov0 = isPortrait ? k0.mobileFov : k0.fov;
  const fov1 = isPortrait ? k1.mobileFov : k1.fov;
  return THREE.MathUtils.lerp(fov0, fov1, alpha);
}
