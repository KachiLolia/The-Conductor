import { create } from 'zustand';
import { CameraPresetId } from '../data/busLayout';
import { DestinationId, DESTINATIONS, SpeakerRole } from '../data/dialogue';
import {
  evaluatePassengerState,
  PASSENGER_MANIFEST,
  PassengerStatus,
} from '../data/passengers';

export type FareNoteValue = 1000;
export type FareInteractionStatus = 'idle' | 'dragging' | 'hovering_hand' | 'submitted';
export type ConductorReaction = 'waiting' | 'anticipating' | 'outrage';
export type ExperienceView = 'hand-test' | 'greybox';

export type CameraMode = 'cinematic' | 'exploration';
export type ExplorationZone = 'none' | 'exterior' | 'interior';
export type NarrativeMomentId = 1 | 2 | 3 | 4 | 5 | 6;

export type JourneyPhase =
  | 'selecting_destination'
  | 'ready_to_board'
  | 'boarding'
  | 'boarded'
  | 'fare_collected'
  | 'travelling'
  | 'arrived'
  | 'exited';

export type JourneyFareStatus =
  | 'not_started'
  | 'awaiting_payment'
  | 'payment_received'
  | 'calculating_change'
  | 'returning_change'
  | 'completed';

export type JourneyConductorReaction = 'idle' | 'outrage' | 'promise_change' | 'respect';

export interface ActiveDialogueReply {
  speaker: SpeakerRole;
  text: string;
}

const INITIAL_PASSENGER_STATES: Record<string, PassengerStatus> = Object.fromEntries(
  PASSENGER_MANIFEST.map((p) => [p.id, p.boardsAt === 'origin' ? 'onboard' : 'waiting'])
);

export interface RideState {
  currentStop: NarrativeMomentId;
  scrollProgress: number;
  rideStarted: boolean;

  // Journey State Machine
  journeyPhase: JourneyPhase;
  selectedDestination: DestinationId | null;
  destinationLocked: boolean;
  fareAmount: number;
  fareCollectionStatus: JourneyFareStatus;
  tenderedAmount: number | null;
  changeDue: number;
  journeyConductorReaction: JourneyConductorReaction;
  fareFeedback: string | null;
  dialogueReply: ActiveDialogueReply | null;
  selectedChoiceIds: string[];
  chidiInteractionDone: boolean;
  passengerStates: Record<string, PassengerStatus>;
  scrollGateHint: string | null;
  inAboutSection: boolean;

  // Camera & Door State
  activeView: ExperienceView;
  cameraPreset: CameraPresetId;
  cameraMode: CameraMode;
  explorationZone: ExplorationZone;
  lookResetTrigger: number;
  doorOpen: boolean;
  rearDoorsOpen: boolean;

  // Phase 1 Hand Test State (preserved standalone)
  selectedFare: FareNoteValue;
  fareStatus: FareInteractionStatus;
  conductorReaction: ConductorReaction;
  captionText: string | null;
  captionSubtext: string | null;
  interactionCount: number;

  // Global Settings
  soundEnabled: boolean;
  dayMode: boolean;
  reducedMotion: boolean;
  lowPowerMode: boolean;

  // Journey Actions
  selectDestination: (dest: DestinationId) => void;
  confirmDestination: () => void;
  syncJourneyFromScroll: (progress: number, moment: NarrativeMomentId, zone: ExplorationZone) => void;
  setScrollGateHint: (hint: string | null) => void;
  setInAboutSection: (inAbout: boolean) => void;

  // Multi-step Fare & Change Actions
  submitJourneyFare: (noteAmount: number) => void;
  advanceFareToCalculating: () => void;
  advanceFareToReturningOrComplete: () => void;
  collectReturnedChange: () => void;

  selectDialogueChoice: (choiceId: string, speaker: SpeakerRole, text: string) => void;
  clearDialogueReply: () => void;
  triggerDroppingExit: () => void;
  replayRide: () => void;

  // Camera & Door Actions
  setActiveView: (view: ExperienceView) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  setCameraMode: (mode: CameraMode) => void;
  requestLookReset: () => void;
  setDoorOpen: (open: boolean) => void;
  setRearDoorsOpen: (open: boolean) => void;
  toggleDoor: () => void;
  toggleRearDoors: () => void;

  // Phase 1 Hand Test Actions
  setFareStatus: (status: FareInteractionStatus) => void;
  submitFare: () => void;
  resetHandTest: () => void;

  // Global Actions
  toggleSound: () => void;
  toggleDayMode: () => void;
  toggleReducedMotion: () => void;
  toggleLowPowerMode: () => void;
}

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const useRideStore = create<RideState>((set) => ({
  currentStop: 1,
  scrollProgress: 0,
  rideStarted: false,

  journeyPhase: 'selecting_destination',
  selectedDestination: null,
  destinationLocked: false,
  fareAmount: 0,
  fareCollectionStatus: 'not_started',
  tenderedAmount: null,
  changeDue: 0,
  journeyConductorReaction: 'idle',
  fareFeedback: null,
  dialogueReply: null,
  selectedChoiceIds: [],
  chidiInteractionDone: false,
  passengerStates: INITIAL_PASSENGER_STATES,
  scrollGateHint: null,
  inAboutSection: false,

  activeView: 'greybox',
  cameraPreset: 'approach',
  cameraMode: 'cinematic',
  explorationZone: 'exterior',
  lookResetTrigger: 0,
  doorOpen: false,
  rearDoorsOpen: false,

  selectedFare: 1000,
  fareStatus: 'idle',
  conductorReaction: 'waiting',
  captionText: null,
  captionSubtext: null,
  interactionCount: 0,

  soundEnabled: true,
  dayMode: true,
  reducedMotion: Boolean(prefersReducedMotion),
  lowPowerMode: false,

  selectDestination: (dest) =>
    set((state) => {
      if (state.destinationLocked || state.journeyPhase !== 'selecting_destination') {
        return state;
      }
      return {
        selectedDestination: dest,
        fareAmount: DESTINATIONS[dest].fare,
      };
    }),

  confirmDestination: () =>
    set((state) => {
      if (!state.selectedDestination || state.destinationLocked) {
        return state;
      }
      return {
        destinationLocked: true,
        rideStarted: true,
        journeyPhase: 'ready_to_board',
        fareAmount: DESTINATIONS[state.selectedDestination].fare,
        scrollGateHint: null,
      };
    }),

  syncJourneyFromScroll: (progress, moment, zone) =>
    set((state) => {
      let nextPhase = state.journeyPhase;
      let nextFareStatus = state.fareCollectionStatus;

      if (!state.destinationLocked) {
        nextPhase = 'selecting_destination';
      } else if (moment <= 2) {
        nextPhase = 'ready_to_board';
      } else if (moment === 3) {
        nextPhase = 'boarding';
      } else if (moment === 4) {
        if (state.fareCollectionStatus === 'completed') {
          nextPhase = 'fare_collected';
        } else {
          nextPhase = 'boarded';
          if (state.fareCollectionStatus === 'not_started') {
            nextFareStatus = 'awaiting_payment';
          }
        }
      } else if (moment === 5 && state.fareCollectionStatus === 'completed') {
        nextPhase = 'travelling';
      } else if (moment === 6 && state.fareCollectionStatus === 'completed') {
        nextPhase = state.journeyPhase === 'exited' ? 'exited' : 'arrived';
      }

      const nextPassengers: Record<string, PassengerStatus> = {};
      PASSENGER_MANIFEST.forEach((p) => {
        nextPassengers[p.id] = evaluatePassengerState(
          p,
          progress,
          state.selectedDestination
        ).status;
      });

      return {
        scrollProgress: progress,
        currentStop: moment,
        explorationZone: zone,
        cameraMode: zone === 'none' ? 'cinematic' : state.cameraMode,
        journeyPhase: nextPhase,
        fareCollectionStatus: nextFareStatus,
        passengerStates: nextPassengers,
      };
    }),

  setScrollGateHint: (scrollGateHint) => set({ scrollGateHint }),
  setInAboutSection: (inAboutSection) => set({ inAboutSection }),

  submitJourneyFare: (noteAmount) =>
    set((state) => {
      if (state.journeyPhase !== 'boarded' || state.fareCollectionStatus !== 'awaiting_payment') {
        return state;
      }
      const fare = state.fareAmount;
      if (noteAmount < fare) {
        return {
          tenderedAmount: noteAmount,
          fareFeedback: `Oga, ₦${noteAmount.toLocaleString()} no reach ₦${fare.toLocaleString()}! Give me at least ₦${fare.toLocaleString()}.`,
        };
      }

      const change = noteAmount - fare;
      return {
        fareCollectionStatus: 'payment_received',
        tenderedAmount: noteAmount,
        changeDue: change,
        fareFeedback: `Conductor received ₦${noteAmount.toLocaleString()}...`,
      };
    }),

  advanceFareToCalculating: () =>
    set((state) => {
      if (state.fareCollectionStatus !== 'payment_received') return state;
      return {
        fareCollectionStatus: 'calculating_change',
        fareFeedback:
          state.changeDue > 0
            ? `Counting your ₦${state.changeDue.toLocaleString()} change...`
            : `Checking your ₦${state.fareAmount.toLocaleString()} fare...`,
      };
    }),

  advanceFareToReturningOrComplete: () =>
    set((state) => {
      if (state.fareCollectionStatus !== 'calculating_change') return state;

      if (state.changeDue === 0) {
        return {
          fareCollectionStatus: 'completed',
          journeyPhase: 'fare_collected',
          journeyConductorReaction: 'respect',
          fareFeedback: 'Correct make we dey go',
          scrollGateHint: null,
        };
      }

      const isOutrage = state.changeDue >= 1000;
      return {
        fareCollectionStatus: 'returning_change',
        journeyConductorReaction: isOutrage ? 'outrage' : 'promise_change',
        fareFeedback: isOutrage
          ? `Haba! You bring ₦${state.tenderedAmount?.toLocaleString()} early morning?! Oya, take your ₦${state.changeDue.toLocaleString()} change!`
          : `Oya, take your ₦${state.changeDue.toLocaleString()} change.`,
      };
    }),

  collectReturnedChange: () =>
    set((state) => {
      if (state.fareCollectionStatus !== 'returning_change') return state;
      return {
        fareCollectionStatus: 'completed',
        journeyPhase: 'fare_collected',
        fareFeedback: `Change received (₦${state.changeDue.toLocaleString()}). You're all set!`,
        scrollGateHint: null,
      };
    }),

  selectDialogueChoice: (choiceId, speaker, text) =>
    set((state) => ({
      dialogueReply: { speaker, text },
      selectedChoiceIds: state.selectedChoiceIds.includes(choiceId)
        ? state.selectedChoiceIds
        : [...state.selectedChoiceIds, choiceId],
    })),

  clearDialogueReply: () => set({ dialogueReply: null, chidiInteractionDone: true }),

  triggerDroppingExit: () =>
    set((state) => {
      if (state.journeyPhase !== 'arrived') {
        return state;
      }
      return {
        journeyPhase: 'exited',
        rearDoorsOpen: true,
        scrollGateHint: null,
      };
    }),

  replayRide: () =>
    set({
      currentStop: 1,
      scrollProgress: 0,
      rideStarted: false,
      journeyPhase: 'selecting_destination',
      selectedDestination: null,
      destinationLocked: false,
      fareAmount: 0,
      fareCollectionStatus: 'not_started',
      tenderedAmount: null,
      changeDue: 0,
      journeyConductorReaction: 'idle',
      fareFeedback: null,
      dialogueReply: null,
      selectedChoiceIds: [],
      chidiInteractionDone: false,
      passengerStates: INITIAL_PASSENGER_STATES,
      scrollGateHint: null,
      inAboutSection: false,
      cameraMode: 'cinematic',
      explorationZone: 'exterior',
      doorOpen: false,
      rearDoorsOpen: false,
    }),

  setActiveView: (activeView) => set({ activeView }),
  setCameraPreset: (cameraPreset) => set({ cameraPreset }),
  setCameraMode: (cameraMode) =>
    set((state) => {
      if (cameraMode === 'exploration' && state.explorationZone === 'none') {
        return state;
      }
      return { cameraMode };
    }),
  requestLookReset: () =>
    set((state) => ({
      cameraMode: 'cinematic',
      lookResetTrigger: state.lookResetTrigger + 1,
    })),
  setDoorOpen: (doorOpen) => set({ doorOpen }),
  setRearDoorsOpen: (rearDoorsOpen) => set({ rearDoorsOpen }),
  toggleDoor: () => set((state) => ({ doorOpen: !state.doorOpen })),
  toggleRearDoors: () => set((state) => ({ rearDoorsOpen: !state.rearDoorsOpen })),

  setFareStatus: (status) =>
    set((state) => {
      if (state.fareStatus === 'submitted') return state;
      return {
        fareStatus: status,
        conductorReaction: status === 'hovering_hand' ? 'anticipating' : 'waiting',
      };
    }),

  submitFare: () =>
    set((state) => ({
      fareStatus: 'submitted',
      conductorReaction: 'outrage',
      captionText: 'OGA! WHERE I WAN SEE CHANGE FOR ₦1,000?!',
      captionSubtext: 'Fare is ₦300. You just handed over a fresh ₦1,000 note.',
      interactionCount: state.interactionCount + 1,
    })),

  resetHandTest: () =>
    set({
      fareStatus: 'idle',
      conductorReaction: 'waiting',
      captionText: null,
      captionSubtext: null,
    }),

  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  toggleDayMode: () => set((state) => ({ dayMode: !state.dayMode })),
  toggleReducedMotion: () => set((state) => ({ reducedMotion: !state.reducedMotion })),
  toggleLowPowerMode: () => set((state) => ({ lowPowerMode: !state.lowPowerMode })),
}));
