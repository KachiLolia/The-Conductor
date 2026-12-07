import {
  JourneyConductorReaction,
  JourneyFareStatus,
  JourneyPhase,
} from '../store/rideStore';
import { PassengerStatus } from './passengers';

export type ConductorClipName =
  | 'idle'
  | 'calling'
  | 'waiting'
  | 'pull'
  | 'fare_request'
  | 'outrage'
  | 'promise'
  | 'respect'
  | 'announce'
  | 'signal_drop';

export type DriverClipName =
  | 'idle'
  | 'driving'
  | 'steer'
  | 'look_conductor'
  | 'react_bump'
  | 'slow_down'
  | 'stop';

export type PassengerClipName =
  | 'seated_idle'
  | 'look_around'
  | 'talking'
  | 'react_conductor'
  | 'prepare_exit'
  | 'stand_exit'
  | 'board';

export const CHARACTER_ASSET_PATHS = {
  conductor: '/models/characters/conductor.glb',
  driver: '/models/characters/driver.glb',
  MamaNgozi: '/models/characters/passenger-mama-ngozi.glb',
  Tunde: '/models/characters/passenger-tunde.glb',
  Chidi: '/models/characters/passenger-chidi.glb',
  SisterGrace: '/models/characters/passenger-sister-grace.glb',
  Emeka: '/models/characters/passenger-emeka.glb',
} as const;

export function resolveConductorClip(
  journeyPhase: JourneyPhase,
  scrollProgress: number,
  reaction: JourneyConductorReaction,
  fareStatus?: JourneyFareStatus
): ConductorClipName {
  if (journeyPhase === 'selecting_destination' || journeyPhase === 'ready_to_board') {
    return scrollProgress > 0.14 ? 'calling' : 'idle';
  }
  if (journeyPhase === 'boarding') {
    return 'pull';
  }
  if (journeyPhase === 'boarded') {
    if (fareStatus === 'payment_received' || fareStatus === 'calculating_change') {
      return 'waiting';
    }
    if (fareStatus === 'returning_change') {
      return 'promise';
    }
    return 'fare_request';
  }
  if (journeyPhase === 'fare_collected') {
    if (reaction === 'outrage') return 'outrage';
    if (reaction === 'promise_change') return 'promise';
    if (reaction === 'respect') return 'respect';
    return 'waiting';
  }
  if (journeyPhase === 'travelling') {
    return scrollProgress > 0.78 ? 'announce' : 'idle';
  }
  if (journeyPhase === 'arrived' || journeyPhase === 'exited') {
    return 'signal_drop';
  }
  return 'idle';
}

export function resolveDriverClip(
  journeyPhase: JourneyPhase,
  speedFactor: number,
  isStoppedAtIntermediate: boolean
): DriverClipName {
  if (journeyPhase === 'travelling') {
    if (isStoppedAtIntermediate) return 'stop';
    if (speedFactor < 0.2) return 'slow_down';
    return speedFactor > 0.65 ? 'steer' : 'driving';
  }
  if (journeyPhase === 'boarded' || journeyPhase === 'fare_collected') {
    return 'look_conductor';
  }
  if (journeyPhase === 'arrived') {
    return 'stop';
  }
  return 'idle';
}

export function resolvePassengerClip(
  status: PassengerStatus,
  journeyPhase: JourneyPhase
): PassengerClipName {
  if (status === 'exiting') return 'stand_exit';
  if (status === 'waiting') return 'board';
  if (status === 'onboard') {
    if (journeyPhase === 'fare_collected') return 'react_conductor';
    if (journeyPhase === 'arrived') return 'prepare_exit';
    if (journeyPhase === 'travelling') return 'talking';
    return 'seated_idle';
  }
  return 'seated_idle';
}
