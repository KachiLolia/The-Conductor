import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  getMomentForProgress,
  MOCK_DESTINATIONS,
  NARRATIVE_MOMENTS,
} from '../../data/cameraPath';
import { computeBusTravelZ } from '../../data/routeMotion';
import { useRideStore } from '../../store/rideStore';
import { AboutSection } from '../About/AboutSection';

gsap.registerPlugin(ScrollTrigger);

export function ScrollTrack() {
  const containerRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const selectedDestination = useRideStore((s) => s.selectedDestination);
  const destinationLocked = useRideStore((s) => s.destinationLocked);
  const journeyPhase = useRideStore((s) => s.journeyPhase);
  const cameraMode = useRideStore((s) => s.cameraMode);
  const syncJourneyFromScroll = useRideStore((s) => s.syncJourneyFromScroll);
  const setScrollGateHint = useRideStore((s) => s.setScrollGateHint);
  const setInAboutSection = useRideStore((s) => s.setInAboutSection);
  const setDoorOpen = useRideStore((s) => s.setDoorOpen);
  const setRearDoorsOpen = useRideStore((s) => s.setRearDoorsOpen);

  const destConfig = MOCK_DESTINATIONS[selectedDestination ?? 'choba'];

  useEffect(() => {
    const scroller = containerRef.current;
    const spacer = spacerRef.current;
    if (!scroller || !spacer) return;

    if (!destinationLocked) {
      scroller.scrollTop = 0;
    }

    triggerRef.current?.kill();

    const st = ScrollTrigger.create({
      scroller,
      trigger: spacer,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const state = useRideStore.getState();
        let p = self.progress;
        const max3dScroll = Math.max(1, spacer.offsetHeight - scroller.clientHeight);
        let gateHint: string | null = null;

        // Gate 1: Strict lock at 0 until destination is selected & confirmed
        if (!state.destinationLocked) {
          p = 0;
          if (scroller.scrollTop !== 0) {
            scroller.scrollTop = 0;
          }
          gateHint = 'Select and lock your destination to begin the journey.';
        }

        // Gate 2: Cannot travel (Moment 5+) until fare + change transaction is completed
        if (state.destinationLocked && state.fareCollectionStatus !== 'completed' && p > 0.58) {
          p = 0.58;
          scroller.scrollTop = p * max3dScroll;
          gateHint =
            state.fareCollectionStatus === 'returning_change'
              ? 'Collect your change from the conductor before the bus moves.'
              : 'Pay your fare to the conductor before the bus moves.';
        }

        // Gate 3: Cannot scroll past arrival (0.94) into About until "DROPPING!" is triggered
        if (state.journeyPhase === 'arrived' && p > 0.94) {
          p = 0.94;
          scroller.scrollTop = p * max3dScroll;
          gateHint = 'Shout "DROPPING!" (or press D) to exit at your stop.';
        }

        setScrollGateHint(gateHint);
        setInAboutSection(state.journeyPhase === 'exited' && scroller.scrollTop > max3dScroll + 2);

        const moment = getMomentForProgress(p);
        syncJourneyFromScroll(p, moment.id, moment.explorationZone);

        const routeAlpha = Math.max(0, Math.min(1, (p - 0.62) / (0.86 - 0.62)));
        const { doorShouldBeOpen } = computeBusTravelZ(
          routeAlpha,
          state.selectedDestination ?? 'choba'
        );

        const finalStopSideDoor =
          p >= 0.845 && p <= 0.925 && state.fareCollectionStatus === 'completed';
        const shouldOpenSideDoor =
          state.destinationLocked &&
          ((p >= 0.28 && p <= 0.44) || doorShouldBeOpen || finalStopSideDoor);
        const shouldOpenRearDoors =
          state.journeyPhase === 'exited' || (state.journeyPhase === 'arrived' && p >= 0.92);
        setDoorOpen(shouldOpenSideDoor);
        setRearDoorsOpen(shouldOpenRearDoors);
      },
    });

    triggerRef.current = st;

    const handleKeyScroll = (e: KeyboardEvent) => {
      const state = useRideStore.getState();
      if (state.activeView !== 'greybox' || state.cameraMode === 'exploration') return;

      const isScrollKey =
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === ' ' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp';

      if (!state.destinationLocked && isScrollKey) {
        const target = e.target as HTMLElement | null;
        const isInteractiveEl =
          target &&
          (target.tagName === 'BUTTON' ||
            target.tagName === 'INPUT' ||
            target.getAttribute('role') === 'radio');
        if (!isInteractiveEl || e.key === 'PageDown' || e.key === 'PageUp') {
          e.preventDefault();
          setScrollGateHint('Select and lock your destination to begin the journey.');
        }
        return;
      }

      if (e.key === 'PageDown' || e.key === 'PageUp') {
        e.preventDefault();
        const dir = e.key === 'PageDown' ? 1 : -1;
        const nextIdx = Math.max(
          0,
          Math.min(NARRATIVE_MOMENTS.length - 1, state.currentStop - 1 + dir)
        );
        const targetProgress = nextIdx === 0 ? 0 : NARRATIVE_MOMENTS[nextIdx].start + 0.02;
        const max3dScroll = Math.max(1, spacer.offsetHeight - scroller.clientHeight);
        gsap.to(scroller, {
          scrollTop: targetProgress * max3dScroll,
          duration: state.reducedMotion ? 0.05 : 0.75,
          ease: 'power2.inOut',
        });
      }
    };

    window.addEventListener('keydown', handleKeyScroll);

    return () => {
      window.removeEventListener('keydown', handleKeyScroll);
      st.kill();
      triggerRef.current = null;
    };
  }, [
    destinationLocked,
    selectedDestination,
    setDoorOpen,
    setInAboutSection,
    setRearDoorsOpen,
    setScrollGateHint,
    syncJourneyFromScroll,
  ]);

  useEffect(() => {
    const onJumpMoment = (e: Event) => {
      const custom = e as CustomEvent<number>;
      const scroller = containerRef.current;
      const spacer = spacerRef.current;
      if (!scroller || !spacer) return;
      if (!useRideStore.getState().destinationLocked && custom.detail > 1) return;
      const momentIdx = Math.max(0, Math.min(NARRATIVE_MOMENTS.length - 1, custom.detail - 1));
      const targetP =
        momentIdx === 0
          ? 0
          : momentIdx === 5
            ? 0.98
            : NARRATIVE_MOMENTS[momentIdx].start + 0.02;
      const max3dScroll = Math.max(1, spacer.offsetHeight - scroller.clientHeight);
      gsap.to(scroller, {
        scrollTop: targetP * max3dScroll,
        duration: useRideStore.getState().reducedMotion ? 0.05 : 0.75,
        ease: 'power2.inOut',
      });
    };

    const onNudgeRoute = () => {
      const scroller = containerRef.current;
      const spacer = spacerRef.current;
      if (!scroller || !spacer) return;
      const state = useRideStore.getState();
      if (state.currentStop !== 5) return;
      const max3dScroll = Math.max(1, spacer.offsetHeight - scroller.clientHeight);
      const targetP = Math.min(0.84, state.scrollProgress + 0.08);
      gsap.to(scroller, {
        scrollTop: targetP * max3dScroll,
        duration: state.reducedMotion ? 0.05 : 1.1,
        ease: 'power2.inOut',
      });
    };

    window.addEventListener('conductor:jump-moment', onJumpMoment);
    window.addEventListener('conductor:nudge-route', onNudgeRoute);
    return () => {
      window.removeEventListener('conductor:jump-moment', onJumpMoment);
      window.removeEventListener('conductor:nudge-route', onNudgeRoute);
    };
  }, []);

  const lockClass = !destinationLocked
    ? 'is-locked'
    : cameraMode === 'exploration'
      ? 'is-exploring'
      : '';

  return (
    <div
      ref={containerRef}
      className={`scroll-container ${lockClass}`}
      aria-label="Scroll-driven bus journey"
    >
      <div
        ref={spacerRef}
        className="scroll-spacer"
        style={{ height: `${destConfig.scrollHeightVh}vh` }}
        aria-hidden="true"
      />
      {journeyPhase === 'exited' && <AboutSection />}
    </div>
  );
}
