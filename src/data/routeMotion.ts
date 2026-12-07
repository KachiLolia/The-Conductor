import * as THREE from 'three';
import { DestinationId } from './dialogue';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export interface RouteMotionSample {
  distanceZ: number;
  isStoppedAtIntermediate: boolean;
  activeStopName: 'Eliozu' | 'Rumokoro' | null;
  doorShouldBeOpen: boolean;
  speedFactor: number;
}

/**
 * Computes smooth bus travel distance (in meters) during Moment 5 (routeAlpha: 0..1),
 * with explicit stationary stop windows so passengers visibly exit and board
 * while the bus is completely stopped and the side door is open.
 */
export function computeBusTravelZ(routeAlpha: number, dest: DestinationId): RouteMotionSample {
  const a = THREE.MathUtils.clamp(routeAlpha, 0, 1);

  if (dest === 'eliozu') {
    const z = smoothstep(0.0, 0.9, a) * 24;
    const speedFactor = a > 0.02 && a < 0.88 ? Math.sin((a / 0.9) * Math.PI) : 0;
    return {
      distanceZ: z,
      isStoppedAtIntermediate: false,
      activeStopName: null,
      doorShouldBeOpen: false,
      speedFactor,
    };
  }

  if (dest === 'rumokoro') {
    // 0.00 -> 0.40: travel 0 -> 24m (Eliozu)
    // 0.40 -> 0.58: STATIONARY at Eliozu (door open 0.41..0.57, Mama Ngozi exits, Emeka boards)
    // 0.58 -> 0.94: travel 24 -> 44m (Rumokoro)
    if (a <= 0.4) {
      return {
        distanceZ: smoothstep(0.0, 0.4, a) * 24,
        isStoppedAtIntermediate: false,
        activeStopName: null,
        doorShouldBeOpen: false,
        speedFactor: Math.sin((a / 0.4) * Math.PI),
      };
    }
    if (a < 0.58) {
      return {
        distanceZ: 24,
        isStoppedAtIntermediate: true,
        activeStopName: 'Eliozu',
        doorShouldBeOpen: a >= 0.41 && a <= 0.57,
        speedFactor: 0,
      };
    }
    return {
      distanceZ: 24 + smoothstep(0.58, 0.94, a) * 20,
      isStoppedAtIntermediate: false,
      activeStopName: null,
      doorShouldBeOpen: false,
      speedFactor: a < 0.94 ? Math.sin(((a - 0.58) / 0.36) * Math.PI) : 0,
    };
  }

  // choba:
  // 0.00 -> 0.27: travel 0 -> 24m (Eliozu)
  // 0.27 -> 0.43: STATIONARY at Eliozu (door open 0.28..0.42)
  // 0.43 -> 0.61: travel 24 -> 44m (Rumokoro)
  // 0.61 -> 0.77: STATIONARY at Rumokoro (door open 0.62..0.76)
  // 0.77 -> 0.96: travel 44 -> 66m (Choba)
  if (a <= 0.27) {
    return {
      distanceZ: smoothstep(0.0, 0.27, a) * 24,
      isStoppedAtIntermediate: false,
      activeStopName: null,
      doorShouldBeOpen: false,
      speedFactor: Math.sin((a / 0.27) * Math.PI),
    };
  }
  if (a < 0.43) {
    return {
      distanceZ: 24,
      isStoppedAtIntermediate: true,
      activeStopName: 'Eliozu',
      doorShouldBeOpen: a >= 0.28 && a <= 0.42,
      speedFactor: 0,
    };
  }
  if (a <= 0.61) {
    return {
      distanceZ: 24 + smoothstep(0.43, 0.61, a) * 20,
      isStoppedAtIntermediate: false,
      activeStopName: null,
      doorShouldBeOpen: false,
      speedFactor: Math.sin(((a - 0.43) / 0.18) * Math.PI),
    };
  }
  if (a < 0.77) {
    return {
      distanceZ: 44,
      isStoppedAtIntermediate: true,
      activeStopName: 'Rumokoro',
      doorShouldBeOpen: a >= 0.62 && a <= 0.76,
      speedFactor: 0,
    };
  }
  return {
    distanceZ: 44 + smoothstep(0.77, 0.96, a) * 22,
    isStoppedAtIntermediate: false,
    activeStopName: null,
    doorShouldBeOpen: false,
    speedFactor: a < 0.96 ? Math.sin(((a - 0.77) / 0.19) * Math.PI) : 0,
  };
}
