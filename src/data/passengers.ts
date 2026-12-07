import * as THREE from 'three';
import { BUS_DIMS } from './busLayout';
import { DestinationId } from './dialogue';

export type PassengerStatus = 'waiting' | 'onboard' | 'exiting' | 'departed';

export interface PassengerSpec {
  id: string;
  name: string;
  destination: DestinationId;
  boardsAt: 'origin' | 'eliozu';
  seatPos: [number, number, number];
  shirtColor: string;
}

const SEAT_Y = BUS_DIMS.floorY + 0.03;

/**
 * Deterministic passenger manifest.
 * Visitor occupies left row 3 (x: -0.35, z: -0.4), which is kept open.
 */
export const PASSENGER_MANIFEST: PassengerSpec[] = [
  {
    id: 'MamaNgozi',
    name: 'Mama Ngozi',
    destination: 'eliozu',
    boardsAt: 'origin',
    seatPos: [-0.78, SEAT_Y, -2.2],
    shirtColor: '#7a4b3a',
  },
  {
    id: 'Tunde',
    name: 'Tunde',
    destination: 'rumokoro',
    boardsAt: 'origin',
    seatPos: [0.68, SEAT_Y, -1.3],
    shirtColor: '#3a5f7a',
  },
  {
    id: 'Chidi',
    name: 'Chidi',
    destination: 'choba',
    boardsAt: 'origin',
    seatPos: [-0.78, SEAT_Y, 0.5],
    shirtColor: '#8c6d3f',
  },
  {
    id: 'SisterGrace',
    name: 'Sister Grace',
    destination: 'rumokoro',
    boardsAt: 'origin',
    seatPos: [0.68, SEAT_Y, 0.5],
    shirtColor: '#4c6b53',
  },
  {
    id: 'Emeka',
    name: 'Emeka',
    destination: 'choba',
    boardsAt: 'eliozu',
    seatPos: [-0.78, SEAT_Y, -2.2], // Takes Mama Ngozi's vacated seat at Eliozu
    shirtColor: '#6b4c7a',
  },
];

const DOORWAY_POS: [number, number, number] = [0.85, SEAT_Y, BUS_DIMS.doorCenterZ];
const OUTSIDE_CURB_POS: [number, number, number] = [2.15, 0.14, BUS_DIMS.doorCenterZ];

function sampleWaypoints(
  points: [number, number, number][],
  t: number
): [number, number, number] {
  const clamped = THREE.MathUtils.clamp(t, 0, 1);
  if (points.length === 1) return points[0];
  const segCount = points.length - 1;
  const scaled = clamped * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const p0 = points[idx];
  const p1 = points[idx + 1];
  return [
    THREE.MathUtils.lerp(p0[0], p1[0], localT),
    THREE.MathUtils.lerp(p0[1], p1[1], localT),
    THREE.MathUtils.lerp(p0[2], p1[2], localT),
  ];
}

function getAislePos(seatPos: [number, number, number]): [number, number, number] {
  return [0.05, SEAT_Y, seatPos[2]];
}

/**
 * Evaluates a passenger's deterministic status, 3D position along seat <-> aisle <-> doorway <-> curb,
 * and visibility from scrollProgress (0..1) and visitorDest.
 */
export function evaluatePassengerState(
  p: PassengerSpec,
  scrollProgress: number,
  visitorDest: DestinationId | null
): { status: PassengerStatus; targetPos: [number, number, number]; visible: boolean } {
  const dest = visitorDest ?? 'choba';
  const routeAlpha = THREE.MathUtils.clamp((scrollProgress - 0.62) / (0.86 - 0.62), 0, 1);
  const aislePos = getAislePos(p.seatPos);
  const exitPath: [number, number, number][] = [p.seatPos, aislePos, DOORWAY_POS, OUTSIDE_CURB_POS];
  const boardPath: [number, number, number][] = [OUTSIDE_CURB_POS, DOORWAY_POS, aislePos, p.seatPos];

  if (p.boardsAt === 'origin') {
    // Check if visitor ends trip before this passenger's stop
    const staysOnboard =
      (dest === 'eliozu' && p.destination !== 'eliozu') ||
      (dest === 'rumokoro' && p.destination === 'choba');

    if (staysOnboard) {
      return { status: 'onboard', targetPos: p.seatPos, visible: true };
    }

    // Final-stop exit window (scrollProgress 0.85..0.92) when passenger's stop === visitorDest
    if (p.destination === dest) {
      const startP = p.id === 'SisterGrace' || p.id === 'Emeka' ? 0.865 : 0.85;
      const endP = startP + 0.055;
      if (scrollProgress < startP) {
        return { status: 'onboard', targetPos: p.seatPos, visible: true };
      }
      if (scrollProgress < endP) {
        const t = (scrollProgress - startP) / (endP - startP);
        return { status: 'exiting', targetPos: sampleWaypoints(exitPath, t), visible: true };
      }
      return { status: 'departed', targetPos: OUTSIDE_CURB_POS, visible: false };
    }

    // Intermediate-stop exit windows (inside stationary Moment 5 windows)
    let exitStartA = 0.28;
    let exitEndA = 0.345;
    if (p.destination === 'eliozu' && dest === 'rumokoro') {
      exitStartA = 0.415;
      exitEndA = 0.485;
    } else if (p.destination === 'rumokoro' && dest === 'choba') {
      exitStartA = p.id === 'SisterGrace' ? 0.67 : 0.625;
      exitEndA = exitStartA + 0.07;
    }

    if (routeAlpha < exitStartA) {
      return { status: 'onboard', targetPos: p.seatPos, visible: true };
    }
    if (routeAlpha < exitEndA) {
      const t = (routeAlpha - exitStartA) / (exitEndA - exitStartA);
      return { status: 'exiting', targetPos: sampleWaypoints(exitPath, t), visible: true };
    }
    return { status: 'departed', targetPos: OUTSIDE_CURB_POS, visible: false };
  }

  // Emeka boards at Eliozu only if visitor continues past Eliozu
  if (dest === 'eliozu') {
    return { status: 'waiting', targetPos: OUTSIDE_CURB_POS, visible: false };
  }

  const boardStartA = dest === 'rumokoro' ? 0.49 : 0.35;
  const boardEndA = dest === 'rumokoro' ? 0.565 : 0.415;

  if (routeAlpha < boardStartA) {
    // Visible waiting on the Eliozu curb as bus approaches Eliozu
    return {
      status: 'waiting',
      targetPos: OUTSIDE_CURB_POS,
      visible: routeAlpha >= boardStartA - 0.14,
    };
  }
  if (routeAlpha < boardEndA) {
    const t = (routeAlpha - boardStartA) / (boardEndA - boardStartA);
    return {
      status: 'waiting',
      targetPos: sampleWaypoints(boardPath, t),
      visible: true,
    };
  }

  // Emeka's destination is Choba: stays onboard at Rumokoro, exits at Choba arrival
  if (dest === 'choba') {
    const exitStartP = 0.87;
    const exitEndP = 0.925;
    if (scrollProgress >= exitStartP && scrollProgress < exitEndP) {
      const t = (scrollProgress - exitStartP) / (exitEndP - exitStartP);
      return { status: 'exiting', targetPos: sampleWaypoints(exitPath, t), visible: true };
    }
    if (scrollProgress >= exitEndP) {
      return { status: 'departed', targetPos: OUTSIDE_CURB_POS, visible: false };
    }
  }

  return { status: 'onboard', targetPos: p.seatPos, visible: true };
}
