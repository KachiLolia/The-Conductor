import { useEffect, useRef } from 'react';
import { Howler } from 'howler';
import { SOUND_ASSETS } from '../../data/audio';
import { computeBusTravelZ } from '../../data/routeMotion';
import { useAudio } from '../../hooks/useAudio';
import { useAudioStore } from '../../store/audioStore';
import { useRideStore } from '../../store/rideStore';

export function AudioController() {
  // Phase 1 Hand Test state
  const fareStatus = useRideStore((s) => s.fareStatus);
  const conductorReaction = useRideStore((s) => s.conductorReaction);

  // Journey state
  const activeView = useRideStore((s) => s.activeView);
  const soundEnabled = useRideStore((s) => s.soundEnabled);
  const scrollProgress = useRideStore((s) => s.scrollProgress);
  const currentStop = useRideStore((s) => s.currentStop);
  const doorOpen = useRideStore((s) => s.doorOpen);
  const rearDoorsOpen = useRideStore((s) => s.rearDoorsOpen);
  const destinationLocked = useRideStore((s) => s.destinationLocked);
  const journeyPhase = useRideStore((s) => s.journeyPhase);
  const fareCollectionStatus = useRideStore((s) => s.fareCollectionStatus);
  const journeyConductorReaction = useRideStore((s) => s.journeyConductorReaction);
  const selectedDestination = useRideStore((s) => s.selectedDestination);
  const passengerStates = useRideStore((s) => s.passengerStates);

  const musicEnabled = useAudioStore((s) => s.musicEnabled);
  const musicVolume = useAudioStore((s) => s.musicVolume);
  const setMusicDucked = useAudioStore((s) => s.setMusicDucked);

  const { playSound, startLoop, setLoopRate, stopLoop, stopAll } = useAudio();

  // Resume WebAudio context on first user gesture so default-ON sound/music unlocks cleanly
  useEffect(() => {
    const unlock = () => {
      if (Howler.ctx && Howler.ctx.state !== 'running') {
        void Howler.ctx.resume().then(() => {
          const rState = useRideStore.getState();
          const aState = useAudioStore.getState();
          if (!rState.soundEnabled) return;
          if (aState.musicEnabled) {
            startLoop('bgMusic', 350, SOUND_ASSETS.bgMusic.volume);
          }
          startLoop('engineIdle', 350, undefined, [0, 0.8, 2.2]);
          startLoop('roadsideAmbience', 400);
          startLoop('trafficDistant', 500);
        });
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [startLoop]);

  const prevHandStatusRef = useRef(fareStatus);
  const prevDoorRef = useRef(doorOpen);
  const prevRearDoorRef = useRef(rearDoorsOpen);
  const prevLockedRef = useRef(destinationLocked);
  const prevFareStatusRef = useRef(fareCollectionStatus);
  const prevPhaseRef = useRef(journeyPhase);
  const prevProgressRef = useRef(scrollProgress);
  const prevPassengersRef = useRef(passengerStates);
  const hornPlayedInPassRef = useRef(false);
  const prevIntermediateStopRef = useRef(false);

  // Phase 1 Hand Test SFX
  useEffect(() => {
    const prev = prevHandStatusRef.current;
    prevHandStatusRef.current = fareStatus;

    if (fareStatus === 'dragging' && prev === 'idle') {
      playSound('noteGrab');
    }

    if (fareStatus === 'submitted' && prev !== 'submitted') {
      playSound('handSlap');
      const timer = window.setTimeout(() => {
        if (useRideStore.getState().conductorReaction === 'outrage') {
          playSound('conductorOutrage');
        }
      }, 130);
      return () => window.clearTimeout(timer);
    }
  }, [fareStatus, conductorReaction, playSound]);

  // Destination locked click + bus horn + engine start
  useEffect(() => {
    const prevLocked = prevLockedRef.current;
    prevLockedRef.current = destinationLocked;
    if (destinationLocked && !prevLocked) {
      playSound('destSelect');
      playSound('busHorn', [0, 0.9, 3.2]);
      hornPlayedInPassRef.current = true;
      const timer = window.setTimeout(() => {
        playSound('engineStart', [-0.58, 0.9, 2.35]);
      }, 280);
      return () => window.clearTimeout(timer);
    }
  }, [destinationLocked, playSound]);

  // Journey Horn (edge-triggered forward only)
  useEffect(() => {
    const prevP = prevProgressRef.current;
    prevProgressRef.current = scrollProgress;

    if (activeView !== 'greybox') return;
    if (scrollProgress < 0.01) {
      hornPlayedInPassRef.current = false;
    } else if (
      !hornPlayedInPassRef.current &&
      scrollProgress > prevP &&
      scrollProgress >= 0.025 &&
      scrollProgress <= 0.1
    ) {
      hornPlayedInPassRef.current = true;
      playSound('busHorn', [0, 0.9, 3.2]);
    }
  }, [activeView, scrollProgress, playSound]);

  // Door Open / Slam SFX (spatialized at side entrance & rear exit)
  useEffect(() => {
    const prevDoor = prevDoorRef.current;
    prevDoorRef.current = doorOpen;
    if (activeView !== 'greybox') return;

    if (doorOpen && !prevDoor) {
      playSound('doorOpen', [1.1, 1.38, 1.55]);
    } else if (!doorOpen && prevDoor && scrollProgress > 0.3) {
      playSound('doorSlam', [1.1, 1.38, 1.55]);
    }
  }, [activeView, doorOpen, scrollProgress, playSound]);

  useEffect(() => {
    const prevRear = prevRearDoorRef.current;
    prevRearDoorRef.current = rearDoorsOpen;
    if (activeView !== 'greybox') return;

    if (rearDoorsOpen && !prevRear) {
      playSound('doorOpen', [0, 1.38, -3.15]);
    }
  }, [activeView, rearDoorsOpen, playSound]);

  // Multi-step Fare & Change-Return SFX (spatialized at Conductor anchor)
  useEffect(() => {
    const prevFare = prevFareStatusRef.current;
    prevFareStatusRef.current = fareCollectionStatus;
    if (activeView !== 'greybox') return;

    if (fareCollectionStatus === 'payment_received' && prevFare === 'awaiting_payment') {
      playSound('handSlap', [0.42, 1.5, 1.35]);
    } else if (fareCollectionStatus === 'returning_change' && prevFare !== 'returning_change') {
      if (journeyConductorReaction === 'outrage') {
        playSound('conductorOutrage', [0.42, 1.5, 1.35]);
      } else {
        playSound('changeReturn', [0.42, 1.5, 1.35]);
      }
    } else if (fareCollectionStatus === 'completed' && prevFare !== 'completed') {
      playSound('coinChime', [0.42, 1.5, 1.35]);
    }
  }, [activeView, fareCollectionStatus, journeyConductorReaction, playSound]);

  // Passenger boarding & exiting subtle footsteps
  useEffect(() => {
    const prevP = prevPassengersRef.current;
    prevPassengersRef.current = passengerStates;
    if (activeView !== 'greybox') return;

    const changed = Object.keys(passengerStates).some((id) => {
      const curr = passengerStates[id];
      const prev = prevP[id];
      return (
        (curr === 'exiting' && prev === 'onboard') ||
        (id === 'Emeka' && curr === 'onboard' && prev === 'waiting')
      );
    });

    if (changed) {
      playSound('passengerStep', [0.85, 1.0, 1.55]);
    }
  }, [activeView, passengerStates, playSound]);

  // Continuous Background Music (with automatic dialogue/fare ducking),
  // Engine Idle/Travel intensity, Tyre Road noise, Traffic, and Passenger Chatter
  useEffect(() => {
    const prevPhase = prevPhaseRef.current;
    prevPhaseRef.current = journeyPhase;

    if (activeView === 'greybox' && journeyPhase === 'exited' && prevPhase === 'arrived') {
      playSound('droppingShout');
    }

    if (!soundEnabled || activeView !== 'greybox' || journeyPhase === 'exited') {
      stopAll();
      return;
    }

    const routeAlpha = Math.max(0, Math.min(1, (scrollProgress - 0.62) / (0.86 - 0.62)));
    const { isStoppedAtIntermediate, activeStopName, speedFactor } = computeBusTravelZ(
      routeAlpha,
      selectedDestination ?? 'choba'
    );

    // Duck music during fare collection, stop announcements, or arrival
    const shouldDuck =
      journeyPhase === 'boarded' ||
      journeyPhase === 'arrived' ||
      activeStopName !== null ||
      fareCollectionStatus === 'returning_change';
    setMusicDucked(shouldDuck);

    if (musicEnabled) {
      const musicTarget =
        SOUND_ASSETS.bgMusic.volume * (musicVolume / 0.42) * (shouldDuck ? 0.35 : 1);
      startLoop('bgMusic', 500, musicTarget);
    } else {
      stopLoop('bgMusic', 300);
    }

    const isTravelling = journeyPhase === 'travelling' && speedFactor > 0.08;
    if (isTravelling) {
      const engVol = 0.16 + speedFactor * 0.22;
      startLoop('engineTravel', 300, engVol, [0, 0.8, 2.2]);
      setLoopRate('engineTravel', 0.88 + speedFactor * 0.32);
      startLoop('tyreRoad', 300, speedFactor * 0.22);
      stopLoop('engineIdle', 300);
      stopLoop('roadsideAmbience', 350);
    } else {
      startLoop('engineIdle', 350, undefined, [0, 0.8, 2.2]);
      stopLoop('engineTravel', 300);
      stopLoop('tyreRoad', 300);
      startLoop('roadsideAmbience', 400);
    }

    startLoop('trafficDistant', 500);

    // Layered passenger chatter inside the bus when onboard
    const onboardCount = Object.values(passengerStates).filter((s) => s === 'onboard').length;
    if (currentStop >= 3 && currentStop <= 5 && onboardCount > 0) {
      startLoop('passengerChatter', 450, undefined, [-0.1, 1.3, -0.6]);
    } else {
      stopLoop('passengerChatter', 350);
    }

    const wasStopped = prevIntermediateStopRef.current;
    prevIntermediateStopRef.current = isStoppedAtIntermediate;

    if (
      (isStoppedAtIntermediate && !wasStopped) ||
      (journeyPhase === 'arrived' && prevPhase !== 'arrived')
    ) {
      playSound('brakeHiss', [0, 0.5, 0]);
    }
  }, [
    soundEnabled,
    activeView,
    journeyPhase,
    currentStop,
    scrollProgress,
    selectedDestination,
    destinationLocked,
    fareCollectionStatus,
    passengerStates,
    musicEnabled,
    musicVolume,
    setMusicDucked,
    startLoop,
    setLoopRate,
    stopLoop,
    stopAll,
    playSound,
  ]);

  return null;
}
