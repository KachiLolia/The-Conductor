import { useRideStore } from '../../store/rideStore';
import { SoundToggle } from './SoundToggle';
import { AccessibilityControls } from './AccessibilityControls';

export function HandTestOverlay() {
  const fareStatus = useRideStore((s) => s.fareStatus);
  const captionText = useRideStore((s) => s.captionText);
  const captionSubtext = useRideStore((s) => s.captionSubtext);
  const submitFare = useRideStore((s) => s.submitFare);
  const resetHandTest = useRideStore((s) => s.resetHandTest);
  const setActiveView = useRideStore((s) => s.setActiveView);

  const hintText =
    fareStatus === 'hovering_hand'
      ? 'Release to drop ₦1,000 into his hand'
      : fareStatus === 'dragging'
        ? 'Move the note up into his palm'
        : fareStatus === 'submitted'
          ? 'Conductor reaction triggered'
          : 'Drag the ₦1,000 note into his hand (or tap below)';

  return (
    <div className="ui-overlay">
      <header>
        <div className="top-bar">
          <div className="brand-badge">
            <span className="brand-kicker">Phase 1 · Hand Test</span>
            <h1 className="brand-title">THE CONDUCTOR</h1>
          </div>

          <div className="controls-cluster" role="group" aria-label="Experience settings">
            <button
              type="button"
              className="pill-btn ui-interactive"
              onClick={() => setActiveView('greybox')}
            >
              Greybox Bus
            </button>
            <SoundToggle />
            <AccessibilityControls />
          </div>
        </div>

        <div className="fare-hud">
          <div className="fare-pill" role="status" aria-live="polite">
            <span className="fare-label">Bus Fare</span>
            <span className="fare-amount">₦300</span>
          </div>
          <p className="instruction-hint">{hintText}</p>
        </div>
      </header>

      <footer className="bottom-dock">
        {captionText && (
          <div className="caption-box" role="status" aria-live="assertive">
            <span className="caption-speaker">Conductor</span>
            <p className="caption-text">{captionText}</p>
            {captionSubtext && <p className="caption-sub">{captionSubtext}</p>}
          </div>
        )}

        <div className="action-row ui-interactive">
          {fareStatus !== 'submitted' ? (
            <button
              type="button"
              className="action-btn"
              onClick={submitFare}
              aria-label="Hand over ₦1,000 note to the conductor"
            >
              Hand over ₦1,000 note
            </button>
          ) : (
            <button type="button" className="action-btn secondary" onClick={resetHandTest}>
              Try again
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
