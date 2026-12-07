export type DestinationId = 'eliozu' | 'rumokoro' | 'choba';

export interface DestinationSpec {
  id: DestinationId;
  name: string;
  routeLabel: string;
  routeStops: string[];
  fare: 500 | 700 | 1200;
  scrollHeightVh: number;
  travelDistance: number;
}

export const DESTINATIONS: Record<DestinationId, DestinationSpec> = {
  eliozu: {
    id: 'eliozu',
    name: 'Eliozu',
    routeLabel: 'Eleme/Oil Mill → Eliozu',
    routeStops: ['Eleme / Oil Mill', 'Eliozu'],
    fare: 500,
    scrollHeightVh: 520,
    travelDistance: 24,
  },
  rumokoro: {
    id: 'rumokoro',
    name: 'Rumokoro',
    routeLabel: 'Eleme/Oil Mill → Eliozu → Rumokoro',
    routeStops: ['Eleme / Oil Mill', 'Eliozu', 'Rumokoro'],
    fare: 700,
    scrollHeightVh: 660,
    travelDistance: 44,
  },
  choba: {
    id: 'choba',
    name: 'Choba',
    routeLabel: 'Eleme/Oil Mill → Eliozu → Rumokoro → Choba',
    routeStops: ['Eleme / Oil Mill', 'Eliozu', 'Rumokoro', 'Choba'],
    fare: 1200,
    scrollHeightVh: 800,
    travelDistance: 66,
  },
};

export type SpeakerRole = 'Conductor' | 'Driver' | 'Mama Ngozi' | 'Tunde' | 'Chidi' | 'Sister Grace';

export interface VisitorChoice {
  id: string;
  label: string;
  replySpeaker: SpeakerRole;
  replyText: string;
}

export interface DialogueEvent {
  id: string;
  speaker: SpeakerRole;
  text: string;
  choices?: VisitorChoice[];
}

export function getFareRequestDialogue(dest: DestinationId): DialogueEvent {
  const spec = DESTINATIONS[dest];
  const calls: Record<DestinationId, string> = {
    eliozu: 'Eliozu! Oga, your money na ₦500. Bring am make we move.',
    rumokoro: 'Rumokoro passenger! ₦700 sharp-sharp, no story.',
    choba: 'Choba straight! That one na ₦1,200. Show me your note.',
  };
  return {
    id: `fare-req-${dest}`,
    speaker: 'Conductor',
    text: `${calls[dest]} (${spec.routeLabel})`,
  };
}

export function getRouteDialogue(dest: DestinationId, routeAlpha: number): DialogueEvent {
  if (routeAlpha < 0.25) {
    return {
      id: 'route-driver-start',
      speaker: 'Driver',
      text: 'Make uno hold tight oo we don enter road',
    };
  }
  if (routeAlpha < 0.52) {
    return {
      id: `route-chidi-${dest}`,
      speaker: 'Chidi',
      text:
        dest === 'choba'
          ? 'My guy, you dey go Choba? Hope say Uniport gate no jam today.'
          : dest === 'rumokoro'
            ? 'Rumokoro junction dey hot today o. You get change abi conductor still hold am?'
            : 'Eliozu no far again. You ready to shout Dropping?',
      choices: [
        {
          id: 'choice-chill',
          label: '“No wahala, I dey alright.”',
          replySpeaker: 'Chidi',
          replyText: 'Correct! Enjoy the breeze, Port Harcourt road sweet when bus no full.',
        },
        {
          id: 'choice-conductor',
          label: '“Conductor still owe me balance!”',
          replySpeaker: 'Conductor',
          replyText: 'Who owe who?! Relax my friend, nobody dey run with your money!',
        },
      ],
    };
  }
  if (routeAlpha < 0.78) {
    if (dest === 'eliozu') {
      return {
        id: 'route-approach-eliozu',
        speaker: 'Conductor',
        text: 'Eliozu who dey drop?',
      };
    }
    return {
      id: 'route-mama-ngozi',
      speaker: 'Mama Ngozi',
      text: 'Driver, mind that pothole! My market bag dey under seat o!',
    };
  }

  const destName = DESTINATIONS[dest].name;
  return {
    id: `route-approach-${dest}`,
    speaker: 'Conductor',
    text: `${destName} who dey drop?`,
  };
}
