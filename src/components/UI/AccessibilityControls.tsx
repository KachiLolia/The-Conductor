import { useRideStore } from '../../store/rideStore';

export function AccessibilityControls() {
  const reducedMotion = useRideStore((s) => s.reducedMotion);
  const toggleReducedMotion = useRideStore((s) => s.toggleReducedMotion);
  const dayMode = useRideStore((s) => s.dayMode);
  const toggleDayMode = useRideStore((s) => s.toggleDayMode);

  return (
    <>
      <button
        type="button"
        className="pill-btn ui-interactive"
        aria-pressed={!reducedMotion}
        aria-label={reducedMotion ? 'Switch to full motion' : 'Switch to reduced motion'}
        onClick={toggleReducedMotion}
      >
        {reducedMotion ? 'Reduced Motion' : 'Full Motion'}
      </button>

      <button
        type="button"
        className="pill-btn ui-interactive"
        aria-pressed={dayMode}
        aria-label={dayMode ? 'Switch to night mode' : 'Switch to day mode'}
        onClick={toggleDayMode}
      >
        <span aria-hidden="true">{dayMode ? '☀️' : '🌙'}</span>
        <span>{dayMode ? 'Day' : 'Night'}</span>
      </button>
    </>
  );
}
