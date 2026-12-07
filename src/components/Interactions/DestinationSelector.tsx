import { DESTINATIONS, DestinationId } from '../../data/dialogue';
import { useRideStore } from '../../store/rideStore';

const DEST_IDS: DestinationId[] = ['eliozu', 'rumokoro', 'choba'];

export function DestinationSelector() {
  const journeyPhase = useRideStore((s) => s.journeyPhase);
  const selectedDestination = useRideStore((s) => s.selectedDestination);
  const destinationLocked = useRideStore((s) => s.destinationLocked);
  const selectDestination = useRideStore((s) => s.selectDestination);
  const confirmDestination = useRideStore((s) => s.confirmDestination);

  if (journeyPhase !== 'selecting_destination') return null;

  return (
    <section
      className="interaction-card ui-interactive"
      aria-label="Choose your bus destination"
    >
      <span className="brand-kicker">Eleme / Oil Mill · Boarding</span>
      <h2 className="interaction-title">WHERE YOU DEY GO?</h2>
      <p className="interaction-sub">
        Select and lock your stop to unlock scrolling. Once locked, destination cannot change.
      </p>

      <div className="dest-grid" role="radiogroup" aria-label="Destinations">
        {DEST_IDS.map((id) => {
          const d = DESTINATIONS[id];
          const isSelected = selectedDestination === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={destinationLocked}
              className={`dest-option ${isSelected ? 'is-selected' : ''}`}
              onClick={() => selectDestination(id)}
            >
              <span className="dest-name">{d.name}</span>
              <span className="dest-route">{d.routeLabel}</span>
              <span className="dest-fare">₦{d.fare.toLocaleString()}</span>
            </button>
          );
        })}
      </div>

      <div className="action-row" style={{ marginTop: 12 }}>
        <button
          type="button"
          className="action-btn"
          disabled={!selectedDestination}
          onClick={() => {
            confirmDestination();
          }}
        >
          {selectedDestination
            ? `Lock ${DESTINATIONS[selectedDestination].name} (₦${DESTINATIONS[selectedDestination].fare.toLocaleString()})`
            : 'Choose a destination first'}
        </button>
      </div>
    </section>
  );
}
