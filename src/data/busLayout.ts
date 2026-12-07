import * as THREE from 'three';

export const BUS_COLORS = {
  busBlue: '#49A3E3',
  busBlueDark: '#2c77ad',
  tyreBlack: '#0B0907',
  hornRed: '#E8412C',
  shirtGreen: '#1F7A5A',
  ticketCream: '#FFF6DC',
  glassTint: '#1a2d3d',
  metalTrim: '#7e8891',
  interiorFloor: '#1c1917',
  seatFabric: '#263a47',
} as const;

// Bus dimensions in meters (Y-up, +Z = front of bus, +X = curbside / door side)
export const BUS_DIMS = {
  length: 6.4,
  width: 2.2,
  height: 2.35,
  floorY: 0.48,
  roofY: 2.65,
  wheelRadius: 0.42,
  wheelWidth: 0.26,
  // Side entrance on +X (curbside) near the front
  doorCenterZ: 1.55,
  doorWidth: 1.05,
  doorHeight: 1.85,
} as const;

export const CONDUCTOR_ANCHOR = new THREE.Vector3(0.42, BUS_DIMS.floorY, 1.35);
export const VISITOR_SEAT_ANCHOR = new THREE.Vector3(-0.35, 1.52, -0.35);

export type CameraPresetId =
  | 'approach'
  | 'paintwork'
  | 'doorEntrance'
  | 'passengerSeat'
  | 'windowView'
  | 'rearExit';

export interface CameraWaypoint {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  mobilePosition: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  mobileFov: number;
}

export const CAMERA_WAYPOINTS: Record<CameraPresetId, CameraWaypoint> = {
  approach: {
    id: 'approach',
    label: '1. Approach',
    position: [0.6, 1.45, 7.6],
    mobilePosition: [0.4, 1.5, 9.2],
    lookAt: [0, 1.35, 1.2],
    fov: 42,
    mobileFov: 50,
  },
  paintwork: {
    id: 'paintwork',
    label: '2. Paintwork',
    position: [2.45, 1.55, -0.4],
    mobilePosition: [2.85, 1.55, -0.4],
    lookAt: [1.05, 1.45, 0.2],
    fov: 38,
    mobileFov: 46,
  },
  doorEntrance: {
    id: 'doorEntrance',
    label: '3. Door',
    position: [3.35, 1.52, 1.65],
    mobilePosition: [3.85, 1.52, 1.75],
    lookAt: [0.25, 1.45, 1.45],
    fov: 42,
    mobileFov: 50,
  },
  passengerSeat: {
    id: 'passengerSeat',
    label: '4. Conductor',
    position: [-0.35, 1.52, -0.35],
    mobilePosition: [-0.3, 1.52, -0.55],
    lookAt: [0.42, 1.48, 1.35],
    fov: 46,
    mobileFov: 54,
  },
  windowView: {
    id: 'windowView',
    label: '5. Window',
    position: [-0.25, 1.62, -0.9],
    mobilePosition: [-0.2, 1.62, -0.9],
    lookAt: [2.6, 1.55, -0.6],
    fov: 48,
    mobileFov: 56,
  },
  rearExit: {
    id: 'rearExit',
    label: '6. Rear Exit',
    position: [0, 1.55, -1.6],
    mobilePosition: [0, 1.55, -1.35],
    lookAt: [0, 1.45, -5.2],
    fov: 46,
    mobileFov: 54,
  },
};
