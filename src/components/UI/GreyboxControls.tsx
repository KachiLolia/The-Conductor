import { getMomentForProgress, MOCK_DESTINATIONS } from '../../data/cameraPath';
import { computeBusTravelZ } from '../../data/routeMotion';
import { useRideStore } from '../../store/rideStore';
import { DestinationSelector } from '../Interactions/DestinationSelector';
import { DialoguePanel } from '../Interactions/DialoguePanel';
import { DroppingInteraction } from '../Interactions/DroppingInteraction';
import { FareInteraction } from '../Interactions/FareInteraction';
import { NarrativeBanner } from '../Typography/NarrativeBanner';
import { AccessibilityControls } from './AccessibilityControls';
import { SoundToggle } from './SoundToggle';

export function GreyboxControls() {
  const scrollProgress = useRideStore((s) => s.scrollProgress);
  const cameraMode = useRideStore((s) => s.cameraMode);
  const explorationZone = useRideStore((s) => s.explorationZone);
  const selectedDestination = useRideStore((s) => s.selectedDestination);
  const destinationLocked = useRideStore((s) => s.destinationLocked);
  const fareAmount = useRideStore((s) => s.fareAmount);
  const journeyPhase = useRideStore((s) => s.journeyPhase);
  const passengerStates = useRideStore((s) => s.passengerStates);
  const scrollGateHint = useRideStore((s) => s.scrollGateHint);
  const inAboutSection = useRideStore((s) => s.inAboutSection);

  const setCameraMode = useRideStore((s) => s.setCameraMode);
  const requestLookReset = useRideStore((s) => s.requestLookReset);

  if (inAboutSection) {
    return null;
  }

  const activeMoment = getMomentForProgress(scrollProgress);
  const destConfig = MOCK_DESTINATIONS[selectedDestination ?? 'choba'];
  const pct = Math.round(scrollProgress * 100);

  const onboardCount = Object.values(passengerStates).filter((s) => s === 'onboard').length;

  const routeAlpha = Math.max(0, Math.min(1, (scrollProgress - 0.62) / (0.86 - 0.62)));
  const { activeStopName } = computeBusTravelZ(routeAlpha, selectedDestination ?? 'choba');
  const stopIdx = Math.min(
    destConfig.routeStops.length - 1,
    Math.floor(routeAlpha * destConfig.routeStops.length)
  );

  const stopBanner =
    activeStopName === 'Eliozu'
      ? 'STOPPED AT ELIOZU · Mama Ngozi exiting, Emeka boarding'
      : activeStopName === 'Rumokoro'
        ? 'STOPPED AT RUMOKORO · Tunde & Sister Grace exiting'
        : null;

  const scrollCue =
    scrollGateHint ??
    stopBanner ??
    (journeyPhase === 'exited'
      ? 'You have arrived — scroll down for About ↓'
      : journeyPhase === 'ready_to_board'
        ? 'Scroll down to inspect the bus and board ↓'
        : activeMoment.id === 5 && destinationLocked
          ? `Route: ${destConfig.routeStops.join(' → ')} · Passing ${destConfig.routeStops[stopIdx]}`
          : null);

  return (
    <div className="ui-overlay">
      <header>
        <div className="top-bar">
          <div className="brand-badge">
            <h1 className="brand-title">THE CONDUCTOR</h1>
          </div>

          <div className="controls-cluster" role="group" aria-label="Experience settings">
            <SoundToggle />
            <AccessibilityControls />
          </div>
        </div>

        <div className="fare-hud">
          {destinationLocked && selectedDestination && (
            <div className="fare-pill" role="status" aria-live="polite">
              <span className="fare-label">
                {destConfig.name} · ₦{fareAmount.toLocaleString()} · NPCs Onboard: {onboardCount}
              </span>
            </div>
          )}
          <NarrativeBanner />
          {scrollCue && <p className="instruction-hint">{scrollCue}</p>}
        </div>
      </header>

      <div className="stage-center-slot">
        <DestinationSelector />
        <FareInteraction />
        <DialoguePanel />
        <DroppingInteraction />
      </div>

      {journeyPhase !== 'exited' && (
        <footer className="greybox-dock ui-interactive">
          {/* Scroll Progress Bar */}
          <div
            style={{
              width: '100%',
              maxWidth: 420,
              height: 4,
              borderRadius: 999,
              background: 'rgba(255, 246, 220, 0.16)',
              overflow: 'hidden',
            }}
            aria-hidden="true"
          >
            <div
              style={{
                width: `${pct}%`,
                height: '100%',
                background: '#49A3E3',
                transition: 'width 0.1s linear',
              }}
            />
          </div>

          {/* Camera Handoff Controls */}
          <div className="greybox-row" role="group" aria-label="Camera mode controls">
            {explorationZone !== 'none' ? (
              <>
                <button
                  type="button"
                  className="pill-btn"
                  aria-pressed={cameraMode === 'exploration'}
                  onClick={() =>
                    setCameraMode(cameraMode === 'exploration' ? 'cinematic' : 'exploration')
                  }
                >
                  {cameraMode === 'exploration'
                    ? 'Return to Ride (Esc)'
                    : `Look Around (${explorationZone})`}
                </button>
                {cameraMode === 'exploration' && (
                  <button type="button" className="pill-btn" onClick={requestLookReset}>
                    Reset Camera (R)
                  </button>
                )}
              </>
            ) : (
              <span className="mode-badge">Cinematic Transition (Locked)</span>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}
