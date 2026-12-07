import { DESTINATIONS } from '../../data/dialogue';
import { computeBusTravelZ } from '../../data/routeMotion';
import { useRideStore } from '../../store/rideStore';
import { KineticText } from './KineticText';

export function NarrativeBanner() {
  const currentStop = useRideStore((s) => s.currentStop);
  const scrollProgress = useRideStore((s) => s.scrollProgress);
  const journeyPhase = useRideStore((s) => s.journeyPhase);
  const selectedDestination = useRideStore((s) => s.selectedDestination);

  if (journeyPhase === 'exited') return null;

  const destName = selectedDestination ? DESTINATIONS[selectedDestination].name.toUpperCase() : 'PORT HARCOURT';
  const routeAlpha = Math.max(0, Math.min(1, (scrollProgress - 0.62) / (0.86 - 0.62)));
  const { activeStopName } = computeBusTravelZ(routeAlpha, selectedDestination ?? 'choba');

  let headline = 'ENTER WITH YOUR CHANGE.';
  let subline = 'Eleme / Oil Mill · Pick your stop to board.';
  let variantClass = 'narrative-headline is-hero';

  if (currentStop === 2) {
    headline = 'RUST, RIVETS & BLUE PAINT.';
    subline = 'Built for Port Harcourt roads. Look around or scroll to the door.';
    variantClass = 'narrative-headline';
  } else if (currentStop === 3) {
    headline = 'STEP INSIDE. HOLD SOMETHING.';
    subline = 'Boarding through the side entrance.';
    variantClass = 'narrative-headline';
  } else if (currentStop === 4) {
    headline = `FARE TO ${destName}.`;
    subline = 'Settle with the conductor before the bus moves.';
    variantClass = 'narrative-headline';
  } else if (currentStop === 5) {
    if (activeStopName === 'Eliozu') {
      headline = 'ELIOZU! WHO DEY DROP?!';
      subline = 'Mama Ngozi is stepping down at Eliozu.';
      variantClass = 'narrative-headline is-callout';
    } else if (activeStopName === 'Rumokoro') {
      headline = 'RUMOKORO JUNCTION!';
      subline = 'Tunde and Sister Grace are dropping here.';
      variantClass = 'narrative-headline is-callout';
    } else {
      headline = `NEXT STOP: ${destName}!`;
      subline = 'Cruising along East-West Road.';
      variantClass = 'narrative-headline is-callout';
    }
  } else if (currentStop === 6) {
    headline = `YOUR STOP: ${destName}!`;
    subline = 'Shout "DROPPING!" to exit through the rear doors.';
    variantClass = 'narrative-headline is-callout';
  }

  return (
    <div className="narrative-banner" aria-live="polite">
      <KineticText text={headline} className={variantClass} />
      <p className="narrative-sub">{subline}</p>
    </div>
  );
}
