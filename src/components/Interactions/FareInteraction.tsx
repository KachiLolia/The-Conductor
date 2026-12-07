import { useEffect, useRef, useState } from 'react';
import { DESTINATIONS, getFareRequestDialogue } from '../../data/dialogue';
import { useRideStore } from '../../store/rideStore';

const NOTE_OPTIONS = [500, 700, 1000, 2000] as const;

export function FareInteraction() {
  const journeyPhase = useRideStore((s) => s.journeyPhase);
  const scrollProgress = useRideStore((s) => s.scrollProgress);
  const selectedDestination = useRideStore((s) => s.selectedDestination);
  const fareAmount = useRideStore((s) => s.fareAmount);
  const fareCollectionStatus = useRideStore((s) => s.fareCollectionStatus);
  const tenderedAmount = useRideStore((s) => s.tenderedAmount);
  const changeDue = useRideStore((s) => s.changeDue);
  const fareFeedback = useRideStore((s) => s.fareFeedback);

  const submitJourneyFare = useRideStore((s) => s.submitJourneyFare);
  const advanceFareToCalculating = useRideStore((s) => s.advanceFareToCalculating);
  const advanceFareToReturningOrComplete = useRideStore(
    (s) => s.advanceFareToReturningOrComplete
  );
  const collectReturnedChange = useRideStore((s) => s.collectReturnedChange);

  const dropZoneRef = useRef<HTMLDivElement>(null);
  const [draggingNote, setDraggingNote] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const startPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoverDrop, setHoverDrop] = useState(false);
  const [completedAtProgress, setCompletedAtProgress] = useState<number | null>(null);

  // Track scroll position when transaction completes so scrolling again dismisses the card
  useEffect(() => {
    if (fareCollectionStatus === 'completed' && completedAtProgress === null) {
      setCompletedAtProgress(useRideStore.getState().scrollProgress);
    } else if (fareCollectionStatus === 'not_started' || fareCollectionStatus === 'awaiting_payment') {
      setCompletedAtProgress(null);
    }
  }, [fareCollectionStatus, completedAtProgress]);

  // Coordinate visible multi-step payment -> calculating -> returning_change sequence
  useEffect(() => {
    if (fareCollectionStatus === 'payment_received') {
      const t = window.setTimeout(() => advanceFareToCalculating(), 420);
      return () => window.clearTimeout(t);
    }
    if (fareCollectionStatus === 'calculating_change') {
      const t = window.setTimeout(() => advanceFareToReturningOrComplete(), 480);
      return () => window.clearTimeout(t);
    }
  }, [fareCollectionStatus, advanceFareToCalculating, advanceFareToReturningOrComplete]);

  const dismissedByScroll =
    fareCollectionStatus === 'completed' &&
    completedAtProgress !== null &&
    scrollProgress > completedAtProgress + 0.015;

  if (
    !selectedDestination ||
    dismissedByScroll ||
    (journeyPhase !== 'boarded' && journeyPhase !== 'fare_collected')
  ) {
    return null;
  }

  const dest = DESTINATIONS[selectedDestination];
  const prompt = getFareRequestDialogue(selectedDestination);

  const checkDropHit = (clientX: number, clientY: number) => {
    const rect = dropZoneRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return (
      clientX >= rect.left - 16 &&
      clientX <= rect.right + 16 &&
      clientY >= rect.top - 16 &&
      clientY <= rect.bottom + 16
    );
  };

  const handlePointerDown = (note: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (fareCollectionStatus !== 'awaiting_payment') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startPosRef.current = { x: e.clientX, y: e.clientY };
    setDraggingNote(note);
    setDragOffset({ x: 0, y: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (draggingNote === null) return;
    setDragOffset({
      x: e.clientX - startPosRef.current.x,
      y: e.clientY - startPosRef.current.y,
    });
    setHoverDrop(checkDropHit(e.clientX, e.clientY));
  };

  const handlePointerUp = (note: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (draggingNote === null) return;
    const moved = Math.hypot(
      e.clientX - startPosRef.current.x,
      e.clientY - startPosRef.current.y
    );
    const hitDrop = checkDropHit(e.clientX, e.clientY);
    setDraggingNote(null);
    setDragOffset({ x: 0, y: 0 });
    setHoverDrop(false);

    if (hitDrop || moved < 8) {
      submitJourneyFare(note);
    }
  };

  return (
    <section className="interaction-card ui-interactive" aria-label="Fare collection">
      <div className="fare-header-row">
        <span className="brand-kicker">
          {dest.name} · Locked Fare: ₦{fareAmount.toLocaleString()}
        </span>
      </div>

      <p className="dialogue-line">
        <strong>{prompt.speaker}:</strong> “{prompt.text}”
      </p>

      {fareCollectionStatus === 'awaiting_payment' && (
        <>
          <div
            ref={dropZoneRef}
            className={`conductor-dropzone ${hoverDrop ? 'is-hovered' : ''}`}
            aria-label="Conductor's hand drop target"
          >
            {hoverDrop
              ? 'Release note to hand it to the Conductor'
              : 'Drag a note here (or tap a note) to pay'}
          </div>

          <div className="note-grid" role="group" aria-label="Choose note to pay">
            {NOTE_OPTIONS.map((note) => {
              const isDragging = draggingNote === note;
              return (
                <button
                  key={note}
                  type="button"
                  className={`note-btn ${isDragging ? 'is-dragging' : ''}`}
                  style={
                    isDragging
                      ? {
                          transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(1.06)`,
                        }
                      : undefined
                  }
                  onPointerDown={(e) => handlePointerDown(note, e)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={(e) => handlePointerUp(note, e)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      submitJourneyFare(note);
                    }
                  }}
                >
                  ₦{note.toLocaleString()}
                </button>
              );
            })}
          </div>
        </>
      )}

      {fareFeedback && (
        <div className="fare-result" role="status" aria-live="polite">
          <p className="dialogue-line" style={{ margin: 0 }}>
            <strong>Conductor:</strong> “{fareFeedback}”
          </p>
          {tenderedAmount !== null &&
            (fareCollectionStatus === 'returning_change' ||
              fareCollectionStatus === 'completed') && (
              <p className="interaction-sub" style={{ margin: '4px 0 0' }}>
                Paid: ₦{tenderedAmount.toLocaleString()} · Change: ₦
                {changeDue.toLocaleString()}
              </p>
            )}
        </div>
      )}

      {fareCollectionStatus === 'returning_change' && (
        <div className="action-row" style={{ marginTop: 10 }}>
          <button
            type="button"
            className="action-btn secondary"
            onClick={collectReturnedChange}
          >
            Collect ₦{changeDue.toLocaleString()} Change
          </button>
        </div>
      )}

      {fareCollectionStatus === 'completed' && (
        <p className="instruction-hint" style={{ marginTop: 10 }}>
          Transaction complete — scroll down to continue the journey ↓
        </p>
      )}
    </section>
  );
}
