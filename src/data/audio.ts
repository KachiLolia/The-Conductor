// Stage 11.5 Audio Asset Manifest & Procedural Placeholder WAV Generator.
// Organised into 6 categories: music, ambience, bus, conductor, passengers, interactions.
// All procedural WAVs are clearly marked `isPlaceholder: true` so they can be
// swapped 1-for-1 with recorded/licensed .mp3/.ogg files in `public/audio/`.

function encodeWavDataUri(samples: Float32Array, sampleRate = 22050): string {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function createPaperRustleUri(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.11);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const env = Math.sin(Math.PI * t) * Math.exp(-t * 4);
    const noise = Math.random() * 2 - 1;
    const prev = i > 0 ? out[i - 1] : 0;
    out[i] = (noise * 0.45 - prev * 0.35) * env * 0.5;
  }
  return encodeWavDataUri(out, sr);
}

function createPalmSlapUri(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.18);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const env = Math.exp(-t * 28);
    const thump = Math.sin(2 * Math.PI * (140 - t * 320) * t);
    const snap = (Math.random() * 2 - 1) * Math.exp(-t * 55);
    out[i] = (thump * 0.65 + snap * 0.4) * env * 0.75;
  }
  return encodeWavDataUri(out, sr);
}

function createOutrageStingUri(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.55);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const env = Math.min(1, t / 0.02) * Math.exp(-t * 3.8);
    const f1 = 310 + Math.sin(t * 28) * 14;
    const f2 = 415 + Math.sin(t * 28) * 18;
    const horn =
      Math.tanh((Math.sin(2 * Math.PI * f1 * t) + 0.85 * Math.sin(2 * Math.PI * f2 * t)) * 1.4) *
      0.45;
    const sub = Math.sin(2 * Math.PI * 82 * t) * Math.exp(-t * 7) * 0.45;
    out[i] = (horn + sub) * env;
  }
  return encodeWavDataUri(out, sr);
}

function createBusHornUri(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.42);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const env = Math.min(1, t / 0.025) * Math.min(1, (0.42 - t) / 0.04);
    const tone =
      Math.sin(2 * Math.PI * 340 * t) +
      0.85 * Math.sin(2 * Math.PI * 425 * t) +
      0.3 * Math.sin(2 * Math.PI * 680 * t);
    out[i] = Math.tanh(tone * 0.9) * env * 0.45;
  }
  return encodeWavDataUri(out, sr);
}

function createEngineStartUri(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.65);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const env = Math.min(1, t / 0.05) * Math.exp(-t * 2.1);
    const crank = Math.sin(2 * Math.PI * (24 + t * 48) * t) * 0.55;
    const rattle = (Math.random() * 2 - 1) * 0.25 * Math.exp(-t * 3);
    out[i] = Math.tanh((crank + rattle) * 1.2) * env * 0.65;
  }
  return encodeWavDataUri(out, sr);
}

function createDoorSlideUri(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.34);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const env = Math.sin((t / 0.34) * Math.PI);
    const rattle = Math.sin(2 * Math.PI * 65 * t) * 0.22;
    const slide = (Math.random() * 2 - 1) * 0.28;
    out[i] = (rattle + slide) * env * 0.6;
  }
  return encodeWavDataUri(out, sr);
}

function createDoorSlamUri(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.24);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const thud = Math.sin(2 * Math.PI * (95 - t * 180) * t) * Math.exp(-t * 22);
    const latch = (Math.random() * 2 - 1) * Math.exp(-t * 48) * 0.45;
    out[i] = (thud * 0.8 + latch) * 0.8;
  }
  return encodeWavDataUri(out, sr);
}

function createBrakeHissUri(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.38);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const env = Math.min(1, t / 0.04) * Math.exp(-t * 5.2);
    const hiss = (Math.random() * 2 - 1) * 0.35;
    const squeal = Math.sin(2 * Math.PI * 1450 * t) * 0.08 * Math.exp(-t * 7);
    out[i] = (hiss + squeal) * env;
  }
  return encodeWavDataUri(out, sr);
}

function createCoinChimeUri(baseHz = 1320): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.25);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const env = Math.exp(-t * 14);
    out[i] =
      (Math.sin(2 * Math.PI * baseHz * t) * 0.4 +
        Math.sin(2 * Math.PI * (baseHz * 1.5) * t) * 0.3) *
      env;
  }
  return encodeWavDataUri(out, sr);
}

function createSoftClickUri(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.07);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    out[i] = Math.sin(2 * Math.PI * 620 * t) * Math.exp(-t * 55) * 0.45;
  }
  return encodeWavDataUri(out, sr);
}

function createEngineLoopUri(rpmHz: number, roadNoise: number): string {
  const sr = 22050;
  const len = sr * 1;
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const chug =
      Math.sin(2 * Math.PI * rpmHz * t) * 0.32 + Math.sin(2 * Math.PI * rpmHz * 2 * t) * 0.16;
    const road = (Math.random() * 2 - 1) * roadNoise;
    out[i] = Math.tanh((chug + road) * 0.9) * 0.35;
  }
  return encodeWavDataUri(out, sr);
}

function createRoadsideLoopUri(density: number): string {
  const sr = 22050;
  const len = sr * 1;
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const rumble = Math.sin(2 * Math.PI * 52 * t) * 0.12;
    const air = (Math.random() * 2 - 1) * density;
    out[i] = (rumble + air) * 0.25;
  }
  return encodeWavDataUri(out, sr);
}

function createPlaceholderMusicLoopUri(): string {
  const sr = 22050;
  const len = sr * 2; // 2-second 120 BPM rhythmic groove placeholder
  const out = new Float32Array(len);
  const notes = [110, 146.83, 164.81, 130.81];
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const beat = Math.floor(t * 2) % notes.length;
    const beatFrac = (t * 2) % 1;
    const bassEnv = Math.exp(-beatFrac * 4.5);
    const kickEnv = Math.exp(-((t * 2) % 0.5) * 20);
    const hatEnv = Math.exp(-((t * 4) % 0.25) * 32);
    const bass = Math.sin(2 * Math.PI * notes[beat] * t) * bassEnv * 0.42;
    const kick = Math.sin(2 * Math.PI * 64 * t) * kickEnv * 0.38;
    const shaker = (Math.random() * 2 - 1) * hatEnv * 0.14;
    out[i] = Math.tanh(bass + kick + shaker) * 0.72;
  }
  return encodeWavDataUri(out, sr);
}

function createChatterLoopUri(): string {
  const sr = 22050;
  const len = sr * 2; // 2-second layered vocal-formant cabin murmur
  const out = new Float32Array(len);
  for (let i = 0; i < len; i += 1) {
    const t = i / sr;
    const mod1 = 0.5 + 0.5 * Math.sin(2 * Math.PI * 2.5 * t);
    const mod2 = 0.5 + 0.5 * Math.sin(2 * Math.PI * 3.5 * t + 1.1);
    const v1 = Math.sin(2 * Math.PI * (165 + Math.sin(t * 9) * 22) * t) * mod1 * 0.24;
    const v2 = Math.sin(2 * Math.PI * (235 + Math.cos(t * 7) * 28) * t) * mod2 * 0.2;
    const breath = (Math.random() * 2 - 1) * 0.08 * (mod1 + mod2) * 0.5;
    out[i] = Math.tanh(v1 + v2 + breath) * 0.55;
  }
  return encodeWavDataUri(out, sr);
}

export type SoundCategory =
  | 'music'
  | 'ambience'
  | 'bus'
  | 'conductor'
  | 'passengers'
  | 'interactions';

export type SoundId =
  | 'bgMusic'
  | 'noteGrab'
  | 'handSlap'
  | 'conductorOutrage'
  | 'busHorn'
  | 'engineStart'
  | 'doorOpen'
  | 'doorSlam'
  | 'brakeHiss'
  | 'coinChime'
  | 'changeReturn'
  | 'destSelect'
  | 'droppingShout'
  | 'passengerStep'
  | 'passengerChatter'
  | 'engineIdle'
  | 'engineTravel'
  | 'tyreRoad'
  | 'roadsideAmbience'
  | 'trafficDistant';

export interface SoundAssetMeta {
  id: SoundId;
  category: SoundCategory;
  label: string;
  licence: string;
  isPlaceholder: boolean;
  loop: boolean;
  volume: number;
  recordedPath: string;
  getSrc: () => string;
}

export const SOUND_ASSETS: Record<SoundId, SoundAssetMeta> = {
  // music/
  bgMusic: {
    id: 'bgMusic',
    category: 'music',
    label: 'Background groove placeholder (awaiting final licensed Nigerian soundtrack)',
    licence: 'Placeholder groove (replace with licensed /audio/music/ph-bus-groove.mp3)',
    isPlaceholder: true,
    loop: true,
    volume: 0.38,
    recordedPath: '/audio/music/ph-bus-groove.mp3',
    getSrc: createPlaceholderMusicLoopUri,
  },
  // ambience/
  roadsideAmbience: {
    id: 'roadsideAmbience',
    category: 'ambience',
    label: 'Roadside street & market ambience (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: true,
    volume: 0.2,
    recordedPath: '/audio/ambience/roadside-ambience.mp3',
    getSrc: () => createRoadsideLoopUri(0.14),
  },
  trafficDistant: {
    id: 'trafficDistant',
    category: 'ambience',
    label: 'Distant roadside traffic hum (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: true,
    volume: 0.14,
    recordedPath: '/audio/ambience/traffic-distant.mp3',
    getSrc: () => createRoadsideLoopUri(0.08),
  },
  // bus/
  busHorn: {
    id: 'busHorn',
    category: 'bus',
    label: 'Two-tone bus horn (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.75,
    recordedPath: '/audio/bus/bus-horn.mp3',
    getSrc: createBusHornUri,
  },
  engineStart: {
    id: 'engineStart',
    category: 'bus',
    label: 'Bus engine crank/start (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.5,
    recordedPath: '/audio/bus/engine-start.mp3',
    getSrc: createEngineStartUri,
  },
  doorOpen: {
    id: 'doorOpen',
    category: 'bus',
    label: 'Sliding door open (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.5,
    recordedPath: '/audio/bus/door-open.mp3',
    getSrc: createDoorSlideUri,
  },
  doorSlam: {
    id: 'doorSlam',
    category: 'bus',
    label: 'Sliding door slam (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.65,
    recordedPath: '/audio/bus/door-slam.mp3',
    getSrc: createDoorSlamUri,
  },
  brakeHiss: {
    id: 'brakeHiss',
    category: 'bus',
    label: 'Bus brake hiss (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.45,
    recordedPath: '/audio/bus/brake-hiss.mp3',
    getSrc: createBrakeHissUri,
  },
  engineIdle: {
    id: 'engineIdle',
    category: 'bus',
    label: 'Bus diesel idle loop (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: true,
    volume: 0.22,
    recordedPath: '/audio/bus/engine-idle.mp3',
    getSrc: () => createEngineLoopUri(34, 0.04),
  },
  engineTravel: {
    id: 'engineTravel',
    category: 'bus',
    label: 'Bus travel loop (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: true,
    volume: 0.3,
    recordedPath: '/audio/bus/engine-travel.mp3',
    getSrc: () => createEngineLoopUri(58, 0.09),
  },
  tyreRoad: {
    id: 'tyreRoad',
    category: 'bus',
    label: 'Tyres rolling on asphalt loop (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: true,
    volume: 0.2,
    recordedPath: '/audio/bus/tyre-road.mp3',
    getSrc: () => createRoadsideLoopUri(0.22),
  },
  // conductor/
  conductorOutrage: {
    id: 'conductorOutrage',
    category: 'conductor',
    label: 'Conductor outrage sting (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.62,
    recordedPath: '/audio/conductor/outrage-sting.mp3',
    getSrc: createOutrageStingUri,
  },
  // passengers/
  passengerStep: {
    id: 'passengerStep',
    category: 'passengers',
    label: 'Passenger boarding/exiting footstep cue (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.38,
    recordedPath: '/audio/passengers/passenger-step.mp3',
    getSrc: createSoftClickUri,
  },
  passengerChatter: {
    id: 'passengerChatter',
    category: 'passengers',
    label: 'Layered passenger cabin chatter placeholder (awaiting voice recordings)',
    licence: 'Placeholder ambience (replace with /audio/passengers/chatter-loop.mp3)',
    isPlaceholder: true,
    loop: true,
    volume: 0.28,
    recordedPath: '/audio/passengers/chatter-loop.mp3',
    getSrc: createChatterLoopUri,
  },
  // interactions/
  destSelect: {
    id: 'destSelect',
    category: 'interactions',
    label: 'Destination lock click (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.42,
    recordedPath: '/audio/interactions/dest-select.mp3',
    getSrc: createSoftClickUri,
  },
  noteGrab: {
    id: 'noteGrab',
    category: 'interactions',
    label: 'Paper note rustle (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.45,
    recordedPath: '/audio/interactions/note-grab.mp3',
    getSrc: createPaperRustleUri,
  },
  handSlap: {
    id: 'handSlap',
    category: 'interactions',
    label: 'Palm slap (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.62,
    recordedPath: '/audio/interactions/hand-slap.mp3',
    getSrc: createPalmSlapUri,
  },
  coinChime: {
    id: 'coinChime',
    category: 'interactions',
    label: 'Fare confirmation chime (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.48,
    recordedPath: '/audio/interactions/fare-confirm.mp3',
    getSrc: () => createCoinChimeUri(1320),
  },
  changeReturn: {
    id: 'changeReturn',
    category: 'interactions',
    label: 'Change return chime (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.52,
    recordedPath: '/audio/interactions/change-return.mp3',
    getSrc: () => createCoinChimeUri(1568),
  },
  droppingShout: {
    id: 'droppingShout',
    category: 'interactions',
    label: 'Dropping arrival cue (procedural WAV placeholder)',
    licence: 'Original procedural synthesis (Project-owned)',
    isPlaceholder: true,
    loop: false,
    volume: 0.6,
    recordedPath: '/audio/interactions/dropping-cue.mp3',
    getSrc: createBusHornUri,
  },
};
