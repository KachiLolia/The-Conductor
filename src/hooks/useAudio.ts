import { useCallback, useEffect, useRef } from 'react';
import { Howl, Howler } from 'howler';
import { SOUND_ASSETS, SoundId } from '../data/audio';
import { useAudioStore } from '../store/audioStore';
import { useRideStore } from '../store/rideStore';

export function useAudio() {
  const soundEnabled = useRideStore((s) => s.soundEnabled);
  const masterVolume = useAudioStore((s) => s.masterVolume);
  const bankRef = useRef<Partial<Record<SoundId, Howl>>>({});

  useEffect(() => {
    Howler.mute(!soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    Howler.volume(masterVolume);
  }, [masterVolume]);

  const getHowl = useCallback((id: SoundId): Howl => {
    const existing = bankRef.current[id];
    if (existing) return existing;

    const meta = SOUND_ASSETS[id];
    const howl = new Howl({
      src: [meta.getSrc()],
      volume: meta.volume,
      loop: meta.loop,
      preload: false,
      onloaderror: (_id, err) => {
        useAudioStore.getState().setLastError(`Audio load error (${id}): ${String(err)}`);
      },
    });
    howl.load();
    bankRef.current[id] = howl;
    return howl;
  }, []);

  const playSound = useCallback(
    (id: SoundId, spatialPos?: [number, number, number]) => {
      if (!useRideStore.getState().soundEnabled) return;
      const howl = getHowl(id);
      if (SOUND_ASSETS[id].loop && howl.playing()) return;
      if (spatialPos) {
        try {
          howl.pos(spatialPos[0], spatialPos[1], spatialPos[2]);
        } catch {
          // Spatial audio optional fallback
        }
      }
      howl.play();
    },
    [getHowl]
  );

  const startLoop = useCallback(
    (id: SoundId, fadeMs = 350, targetVolume?: number, spatialPos?: [number, number, number]) => {
      if (!useRideStore.getState().soundEnabled) return;
      const howl = getHowl(id);
      const targetVol = targetVolume ?? SOUND_ASSETS[id].volume;
      if (spatialPos) {
        try {
          howl.pos(spatialPos[0], spatialPos[1], spatialPos[2]);
        } catch {
          // Spatial audio optional fallback
        }
      }
      if (!howl.playing()) {
        howl.volume(targetVol);
        howl.play();
        if (fadeMs > 0 && Howler.ctx && Howler.ctx.state === 'running') {
          howl.fade(0.01, targetVol, fadeMs);
        }
      } else {
        howl.volume(targetVol);
      }
    },
    [getHowl]
  );

  const setLoopRate = useCallback((id: SoundId, rate: number) => {
    const howl = bankRef.current[id];
    if (howl && howl.playing()) {
      howl.rate(rate);
    }
  }, []);

  const stopLoop = useCallback((id: SoundId, fadeMs = 300) => {
    const howl = bankRef.current[id];
    if (!howl || !howl.playing()) return;
    howl.fade(howl.volume(), 0, fadeMs);
    window.setTimeout(() => {
      if (howl.volume() < 0.02) {
        howl.stop();
      }
    }, fadeMs + 30);
  }, []);

  const stopAll = useCallback(() => {
    Object.values(bankRef.current).forEach((howl) => {
      howl?.stop();
    });
  }, []);

  useEffect(() => {
    return () => {
      Object.values(bankRef.current).forEach((howl) => howl?.unload());
      bankRef.current = {};
    };
  }, []);

  return { playSound, startLoop, setLoopRate, stopLoop, stopAll };
}
