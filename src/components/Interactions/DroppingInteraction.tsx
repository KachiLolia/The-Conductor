import { useEffect } from 'react';
import { DESTINATIONS } from '../../data/dialogue';
import { useRideStore } from '../../store/rideStore';

export function DroppingInteraction() {
  const journeyPhase = useRideStore((s) => s.journeyPhase);
  const selectedDestination = useRideStore((s) => s.selectedDestination);
  const triggerDroppingExit = useRideStore((s) => s.triggerDroppingExit);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (useRideStore.getState().journeyPhase !== 'arrived') return;
      if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        triggerDroppingExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerDroppingExit]);

  if (!selectedDestination || journeyPhase !== 'arrived') {
    return null;
  }

  const destName = DESTINATIONS[selectedDestination].name;

  return (
    <section className="interaction-card ui-interactive" aria-label="Stop arrival control">
      <span className="brand-kicker">Arriving at {destName}</span>
      <p className="dialogue-line">
        <strong>Conductor:</strong> “Oya drop if you dey drop”
      </p>
      <div className="action-row" style={{ marginTop: 10 }}>
        <button
          type="button"
          className="action-btn"
          onClick={() => {
            triggerDroppingExit();
            window.dispatchEvent(new CustomEvent('conductor:jump-moment', { detail: 6 }));
          }}
        >
          SHOUT “DROPPING!” (D)
        </button>
      </div>
    </section>
  );
}
