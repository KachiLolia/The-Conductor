import { SpeakerRole } from './dialogue';

export interface DialogueScriptEntry {
  id: string;
  characterId: 'conductor' | 'driver' | 'MamaNgozi' | 'Tunde' | 'Chidi' | 'SisterGrace' | 'Emeka';
  speaker: SpeakerRole | 'Emeka';
  text: string;
  audioPath: string;
  triggerCondition: string;
  priority: number;
  interruptible: boolean;
  replayable: boolean;
  recorded: false; // Updated to true once voice recordings are supplied
}

export const DIALOGUE_SCRIPT_MANIFEST: DialogueScriptEntry[] = [
  // 1. The Conductor
  {
    id: 'cond-call-eleme',
    characterId: 'conductor',
    speaker: 'Conductor',
    text: 'Eliozu! Rumokoro! Choba! Enter with your change, we dey move!',
    audioPath: '/audio/voice/conductor/call-eleme.mp3',
    triggerCondition: 'Moment 1–2 at Eleme/Oil Mill',
    priority: 2,
    interruptible: true,
    replayable: true,
    recorded: false,
  },
  {
    id: 'cond-fare-eliozu',
    characterId: 'conductor',
    speaker: 'Conductor',
    text: 'Eliozu! Oga, your money na ₦500. Bring am make we move.',
    audioPath: '/audio/voice/conductor/fare-eliozu.mp3',
    triggerCondition: 'Moment 4 when selectedDestination === eliozu',
    priority: 3,
    interruptible: false,
    replayable: false,
    recorded: false,
  },
  {
    id: 'cond-fare-rumokoro',
    characterId: 'conductor',
    speaker: 'Conductor',
    text: 'Rumokoro passenger! ₦700 sharp-sharp, no story.',
    audioPath: '/audio/voice/conductor/fare-rumokoro.mp3',
    triggerCondition: 'Moment 4 when selectedDestination === rumokoro',
    priority: 3,
    interruptible: false,
    replayable: false,
    recorded: false,
  },
  {
    id: 'cond-fare-choba',
    characterId: 'conductor',
    speaker: 'Conductor',
    text: 'Choba straight! That one na ₦1,200. Show me your note.',
    audioPath: '/audio/voice/conductor/fare-choba.mp3',
    triggerCondition: 'Moment 4 when selectedDestination === choba',
    priority: 3,
    interruptible: false,
    replayable: false,
    recorded: false,
  },
  {
    id: 'cond-announce-stop',
    characterId: 'conductor',
    speaker: 'Conductor',
    text: 'Oya, prepare to shout Dropping!',
    audioPath: '/audio/voice/conductor/announce-stop.mp3',
    triggerCondition: 'Moment 5 approaching visitor selectedDestination',
    priority: 3,
    interruptible: false,
    replayable: false,
    recorded: false,
  },

  // 2. The Driver
  {
    id: 'drv-east-west',
    characterId: 'driver',
    speaker: 'Driver',
    text: 'Conductor, hold that door well! We don enter East-West Road.',
    audioPath: '/audio/voice/driver/east-west.mp3',
    triggerCondition: 'Moment 5 travel start (routeAlpha < 0.25)',
    priority: 2,
    interruptible: true,
    replayable: true,
    recorded: false,
  },
  {
    id: 'drv-stop-ack',
    characterId: 'driver',
    speaker: 'Driver',
    text: 'Hold on, I dey match brake now!',
    audioPath: '/audio/voice/driver/stop-ack.mp3',
    triggerCondition: 'Bus decelerating at stop / arrival',
    priority: 2,
    interruptible: true,
    replayable: true,
    recorded: false,
  },

  // 3. Mama Ngozi
  {
    id: 'mama-pothole',
    characterId: 'MamaNgozi',
    speaker: 'Mama Ngozi',
    text: 'Driver, mind that pothole! My market bag dey under seat o!',
    audioPath: '/audio/voice/passengers/mama-pothole.mp3',
    triggerCondition: 'Moment 5 while MamaNgozi is onboard',
    priority: 1,
    interruptible: true,
    replayable: true,
    recorded: false,
  },
  {
    id: 'mama-drop-eliozu',
    characterId: 'MamaNgozi',
    speaker: 'Mama Ngozi',
    text: 'Conductor, Eliozu! I dey drop here!',
    audioPath: '/audio/voice/passengers/mama-drop-eliozu.mp3',
    triggerCondition: 'MamaNgozi status === exiting at Eliozu',
    priority: 2,
    interruptible: true,
    replayable: false,
    recorded: false,
  },

  // 4. Tunde
  {
    id: 'tunde-rumokoro',
    characterId: 'Tunde',
    speaker: 'Tunde',
    text: 'Rumokoro junction dey hold traffic today o.',
    audioPath: '/audio/voice/passengers/tunde-rumokoro.mp3',
    triggerCondition: 'Tunde status === exiting at Rumokoro',
    priority: 1,
    interruptible: true,
    replayable: false,
    recorded: false,
  },

  // 5. Chidi
  {
    id: 'chidi-chat',
    characterId: 'Chidi',
    speaker: 'Chidi',
    text: 'My guy, hope say road clear reach your bus stop.',
    audioPath: '/audio/voice/passengers/chidi-chat.mp3',
    triggerCondition: 'Moment 5 mid-journey when Chidi is onboard',
    priority: 1,
    interruptible: true,
    replayable: true,
    recorded: false,
  },

  // 6. Sister Grace
  {
    id: 'grace-fare-react',
    characterId: 'SisterGrace',
    speaker: 'Sister Grace',
    text: 'Conductor, take am easy with passenger now!',
    audioPath: '/audio/voice/passengers/grace-react.mp3',
    triggerCondition: 'Moment 4 when journeyConductorReaction === outrage',
    priority: 1,
    interruptible: true,
    replayable: false,
    recorded: false,
  },

  // 7. Emeka
  {
    id: 'emeka-board-eliozu',
    characterId: 'Emeka',
    speaker: 'Emeka',
    text: 'Choba space dey? Abeg shift small make I enter!',
    audioPath: '/audio/voice/passengers/emeka-board.mp3',
    triggerCondition: 'Emeka boarding at Eliozu when destination !== eliozu',
    priority: 2,
    interruptible: true,
    replayable: false,
    recorded: false,
  },
];
