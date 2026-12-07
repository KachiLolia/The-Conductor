import { useEffect } from 'react';
import { getRouteDialogue } from '../../data/dialogue';
import { useRideStore } from '../../store/rideStore';

export function DialoguePanel() {
  const journeyPhase = useRideStore((s) => s.journeyPhase);
  const selectedDestination = useRideStore((s) => s.selectedDestination);
  const scrollProgress = useRideStore((s) => s.scrollProgress);
  const dialogueReply = useRideStore((s) => s.dialogueReply);
  const chidiInteractionDone = useRideStore((s) => s.chidiInteractionDone);
  const selectDialogueChoice = useRideStore((s) => s.selectDialogueChoice);
  const clearDialogueReply = useRideStore((s) => s.clearDialogueReply);

  // After visitor replies to Chidi, show the reply briefly, then dismiss & advance the scene
  useEffect(() => {
    if (!dialogueReply) return;
    const timer = window.setTimeout(() => {
      clearDialogueReply();
      window.dispatchEvent(new CustomEvent('conductor:nudge-route'));
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [dialogueReply, clearDialogueReply]);

  if (!selectedDestination || journeyPhase !== 'travelling') {
    return null;
  }

  const routeAlpha = Math.max(0, Math.min(1, (scrollProgress - 0.62) / (0.86 - 0.62)));
  const activeEvent = getRouteDialogue(selectedDestination, routeAlpha);

  if (!dialogueReply && chidiInteractionDone && activeEvent.id.startsWith('route-chidi-')) {
    return null;
  }

  return (
    <section
      className="dialogue-card ui-interactive"
      aria-label="Bus conversation"
      role="status"
      aria-live="polite"
    >
      <span className="caption-speaker">
        {dialogueReply ? dialogueReply.speaker : activeEvent.speaker}
      </span>
      <p className="dialogue-line" style={{ margin: '4px 0 0' }}>
        “{dialogueReply ? dialogueReply.text : activeEvent.text}”
      </p>

      {!dialogueReply && activeEvent.choices && (
        <div className="dialogue-choices" role="group" aria-label="Reply options">
          {activeEvent.choices.map((c) => (
            <button
              key={c.id}
              type="button"
              className="pill-btn"
              onClick={() => selectDialogueChoice(c.id, c.replySpeaker, c.replyText)}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
