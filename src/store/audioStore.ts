import { create } from 'zustand';

const VOLUME_STORAGE_KEY = 'the-conductor:master-volume';

function readSessionVolume(): number {
  if (typeof window === 'undefined') return 0.75;
  try {
    const raw = window.sessionStorage.getItem(VOLUME_STORAGE_KEY);
    if (!raw) return 0.75;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : 0.75;
  } catch {
    return 0.75;
  }
}

export interface AudioState {
  masterVolume: number;
  musicEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  ambienceVolume: number;
  dialogueVolume: number;
  musicDucked: boolean;
  activeDialogueId: string | null;
  lastError: string | null;

  toggleMusic: () => void;
  setMasterVolume: (vol: number) => void;
  setMusicVolume: (vol: number) => void;
  setMusicDucked: (ducked: boolean) => void;
  setActiveDialogueId: (id: string | null) => void;
  setLastError: (err: string | null) => void;
}

export const useAudioStore = create<AudioState>((set) => ({
  masterVolume: readSessionVolume(),
  musicEnabled: true,
  musicVolume: 0.42,
  sfxVolume: 0.85,
  ambienceVolume: 0.55,
  dialogueVolume: 0.9,
  musicDucked: false,
  activeDialogueId: null,
  lastError: null,

  toggleMusic: () => set((state) => ({ musicEnabled: !state.musicEnabled })),

  setMasterVolume: (vol) => {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.75));
    try {
      window.sessionStorage.setItem(VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage restrictions
    }
    set({ masterVolume: clamped });
  },
  setMusicVolume: (vol) =>
    set({ musicVolume: Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.42)) }),
  setMusicDucked: (musicDucked) => set({ musicDucked }),
  setActiveDialogueId: (activeDialogueId) => set({ activeDialogueId }),
  setLastError: (lastError) => set({ lastError }),
}));
