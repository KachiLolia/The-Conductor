import { useAudioStore } from '../../store/audioStore';
import { useRideStore } from '../../store/rideStore';

export function SoundToggle() {
  const soundEnabled = useRideStore((s) => s.soundEnabled);
  const toggleSound = useRideStore((s) => s.toggleSound);
  const musicEnabled = useAudioStore((s) => s.musicEnabled);
  const toggleMusic = useAudioStore((s) => s.toggleMusic);

  return (
    <>
      <button
        type="button"
        className="pill-btn ui-interactive"
        aria-pressed={soundEnabled}
        aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
        onClick={toggleSound}
      >
        <span aria-hidden="true">{soundEnabled ? '🔊' : '🔇'}</span>
        <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
      </button>

      <button
        type="button"
        className="pill-btn ui-interactive"
        aria-pressed={musicEnabled}
        aria-label={musicEnabled ? 'Turn music off' : 'Turn music on'}
        onClick={toggleMusic}
      >
        <span aria-hidden="true">{musicEnabled ? '🎵' : '🚫'}</span>
        <span>{musicEnabled ? 'Music On' : 'Music Off'}</span>
      </button>
    </>
  );
}
