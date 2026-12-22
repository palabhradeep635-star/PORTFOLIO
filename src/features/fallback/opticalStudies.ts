export type OpticalErrorCode =
  | '404'
  | '403'
  | '429'
  | '500'
  | '502'
  | '503'
  | '504'
  | 'OFFLINE';

export interface OpticalQuoteEntry {
  id: string;
  quote: string;
  subline: string;
}

export interface OpticalStudyDefinition {
  code: OpticalErrorCode;
  studyNumber: string;
  headerLabel: string;
  kickerLabel: string;
  statusLine: string;
  choreoMode: number;
  lightSignature: {
    primaryColor: string;
    secondaryColor: string;
    rimColor: string;
    dispersionScale: number;
    orbitSpeed: number;
  };
  quotes: string[];
  richQuotes: OpticalQuoteEntry[];
}

export const OPTICAL_STUDIES: Record<OpticalErrorCode, OpticalStudyDefinition> = {
  '404': {
    code: '404',
    studyNumber: '01',
    headerLabel: '404 / PAGE NOT FOUND',
    kickerLabel: 'ERROR 404',
    statusLine: '404 / Page not found',
    choreoMode: 0,
    lightSignature: {
      primaryColor: '#ff6a18',
      secondaryColor: '#ffbe78',
      rimColor: '#e8f1ff',
      dispersionScale: 1.0,
      orbitSpeed: 1.0
    },
    quotes: [
      'Somewhere between here and nowhere.',
      'Not every path leads somewhere.',
      'The coordinates dissolved into clear glass.',
      'This path doesn’t exist.'
    ],
    richQuotes: [
      {
        id: '01',
        quote: 'Somewhere between here and nowhere.',
        subline:
          'It seems the page you’re looking for has moved,\nbeen removed or never existed.'
      },
      {
        id: '02',
        quote: 'Not every path leads somewhere.',
        subline:
          'Every curve bends the studio light, yet no document\nresides at this coordinate.'
      },
      {
        id: '03',
        quote: 'The coordinates dissolved into clear glass.',
        subline:
          'Refracted warmth traces the outline of a missing route;\nreturn to the main archive to continue exploring.'
      },
      {
        id: '04',
        quote: 'This path doesn’t exist.',
        subline:
          'It seems the page you’re looking for has moved,\nbeen removed or never existed.'
      }
    ]
  },
  '403': {
    code: '403',
    studyNumber: '02',
    headerLabel: '403 / ACCESS RESTRICTED',
    kickerLabel: 'ERROR 403',
    statusLine: '403 / Access restricted',
    choreoMode: 1,
    lightSignature: {
      primaryColor: '#ff5614',
      secondaryColor: '#ffb464',
      rimColor: '#e4eeff',
      dispersionScale: 1.15,
      orbitSpeed: 0.94
    },
    quotes: [
      'Some doors remain closed.',
      'This path requires a different key.',
      'Sealed behind polished optical glass.',
      'Beyond this point, access is restricted.'
    ],
    richQuotes: [
      {
        id: '01',
        quote: 'Some doors remain closed.',
        subline:
          'This coordinate is protected by studio permissions\nand cannot be opened directly.'
      },
      {
        id: '02',
        quote: 'This path requires a different key.',
        subline:
          'Light passes through the partition, but entry\nto this resource remains locked.'
      },
      {
        id: '03',
        quote: 'Sealed behind polished optical glass.',
        subline:
          'Private archives and credentials stay shielded;\nstep back to explore public engineering work.'
      },
      {
        id: '04',
        quote: 'Beyond this point, access is restricted.',
        subline:
          'This coordinate is protected by studio permissions\nand cannot be opened directly.'
      }
    ]
  },
  '429': {
    code: '429',
    studyNumber: '03',
    headerLabel: '429 / TOO MANY REQUESTS',
    kickerLabel: 'ERROR 429',
    statusLine: '429 / Too many requests',
    choreoMode: 2,
    lightSignature: {
      primaryColor: '#ff7422',
      secondaryColor: '#ffc884',
      rimColor: '#e0ecff',
      dispersionScale: 0.96,
      orbitSpeed: 0.76
    },
    quotes: [
      'Even systems need breathing room.',
      'A moment of optical stillness.',
      'Pace the current; let the optics cool.',
      'Give the signal a little space.'
    ],
    richQuotes: [
      {
        id: '01',
        quote: 'Even systems need breathing room.',
        subline:
          'Too many requests arrived in quick succession.\nPause briefly while the optical channel steadies.'
      },
      {
        id: '02',
        quote: 'A moment of optical stillness.',
        subline:
          'High-frequency traffic is being paced so every\nframe renders with full clarity.'
      },
      {
        id: '03',
        quote: 'Pace the current; let the optics cool.',
        subline:
          'The rate limiter has engaged temporarily;\nyour access will resume in a few moments.'
      },
      {
        id: '04',
        quote: 'Give the signal a little space.',
        subline:
          'Too many requests arrived in quick succession.\nPause briefly while the optical channel steadies.'
      }
    ]
  },
  '500': {
    code: '500',
    studyNumber: '04',
    headerLabel: '500 / INTERNAL SERVER ERROR',
    kickerLabel: 'ERROR 500',
    statusLine: '500 / Internal server error',
    choreoMode: 3,
    lightSignature: {
      primaryColor: '#ff5c16',
      secondaryColor: '#ffb86c',
      rimColor: '#e8f0ff',
      dispersionScale: 1.32,
      orbitSpeed: 1.12
    },
    quotes: [
      'Something slipped out of alignment.',
      'Even precision has its limits.',
      'Recalibrating the internal prism.',
      'A momentary fracture in the system.'
    ],
    richQuotes: [
      {
        id: '01',
        quote: 'Something slipped out of alignment.',
        subline:
          'An unexpected internal exception interrupted the request.\nThe optical stage is realigning.'
      },
      {
        id: '02',
        quote: 'Even precision has its limits.',
        subline:
          'A fault inside the server pipeline split the signal\nbefore the response could complete.'
      },
      {
        id: '03',
        quote: 'Recalibrating the internal prism.',
        subline:
          'Core portfolio sections remain intact;\nreturn to the homepage or retry in a moment.'
      },
      {
        id: '04',
        quote: 'A momentary fracture in the system.',
        subline:
          'An unexpected internal exception interrupted the request.\nThe optical stage is realigning.'
      }
    ]
  },
  '502': {
    code: '502',
    studyNumber: '05',
    headerLabel: '502 / BAD GATEWAY',
    kickerLabel: 'ERROR 502',
    statusLine: '502 / Bad gateway',
    choreoMode: 4,
    lightSignature: {
      primaryColor: '#ff661c',
      secondaryColor: '#ffbe74',
      rimColor: '#e2ecff',
      dispersionScale: 1.18,
      orbitSpeed: 1.16
    },
    quotes: [
      'Two systems lost their handshake.',
      'A connection lost in translation.',
      'Two lenses waiting to align.',
      'The signal stopped between worlds.'
    ],
    richQuotes: [
      {
        id: '01',
        quote: 'Two systems lost their handshake.',
        subline:
          'An upstream gateway returned an invalid response\nbefore the transmission could complete.'
      },
      {
        id: '02',
        quote: 'A connection lost in translation.',
        subline:
          'The relay between the edge proxy and origin server\ndropped mid-frame.'
      },
      {
        id: '03',
        quote: 'Two lenses waiting to align.',
        subline:
          'Refresh the view to re-establish the relay\nor step back to the main portfolio.'
      },
      {
        id: '04',
        quote: 'The signal stopped between worlds.',
        subline:
          'An upstream gateway returned an invalid response\nbefore the transmission could complete.'
      }
    ]
  },
  '503': {
    code: '503',
    studyNumber: '06',
    headerLabel: '503 / SERVICE UNAVAILABLE',
    kickerLabel: 'ERROR 503',
    statusLine: '503 / Service unavailable',
    choreoMode: 5,
    lightSignature: {
      primaryColor: '#ff6e20',
      secondaryColor: '#ffc47e',
      rimColor: '#e4eeff',
      dispersionScale: 1.04,
      orbitSpeed: 0.84
    },
    quotes: [
      'Not gone. Just resetting.',
      'A brief interval before we return.',
      'The studio is preparing the next frame.',
      'Taking a moment to recalibrate.'
    ],
    richQuotes: [
      {
        id: '01',
        quote: 'Not gone. Just resetting.',
        subline:
          'The service is temporarily offline for maintenance\nor capacity calibration.'
      },
      {
        id: '02',
        quote: 'A brief interval before we return.',
        subline:
          'Instruments are warming up behind the glass;\nnormal telemetry will resume shortly.'
      },
      {
        id: '03',
        quote: 'The studio is preparing the next frame.',
        subline:
          'Thank you for your patience while the environment\ncompletes its tuning cycle.'
      },
      {
        id: '04',
        quote: 'Taking a moment to recalibrate.',
        subline:
          'The service is temporarily offline for maintenance\nor capacity calibration.'
      }
    ]
  },
  '504': {
    code: '504',
    studyNumber: '07',
    headerLabel: '504 / GATEWAY TIMEOUT',
    kickerLabel: 'ERROR 504',
    statusLine: '504 / Gateway timeout',
    choreoMode: 6,
    lightSignature: {
      primaryColor: '#ff6018',
      secondaryColor: '#ffb86a',
      rimColor: '#dfeaff',
      dispersionScale: 1.1,
      orbitSpeed: 0.72
    },
    quotes: [
      'Some signals take longer to arrive.',
      'Time ran ahead of the response.',
      'Light arrived after the shutter closed.',
      'The reply missed its rendezvous.'
    ],
    richQuotes: [
      {
        id: '01',
        quote: 'Some signals take longer to arrive.',
        subline:
          'The upstream server took too long to respond,\nleaving the optical channel waiting.'
      },
      {
        id: '02',
        quote: 'Time ran ahead of the response.',
        subline:
          'Network latency exceeded the gateway window\nbefore the payload could be delivered.'
      },
      {
        id: '03',
        quote: 'Light arrived after the shutter closed.',
        subline:
          'Try re-requesting the coordinate or return\nto the main portfolio archive.'
      },
      {
        id: '04',
        quote: 'The reply missed its rendezvous.',
        subline:
          'The upstream server took too long to respond,\nleaving the optical channel waiting.'
      }
    ]
  },
  OFFLINE: {
    code: 'OFFLINE',
    studyNumber: '08',
    headerLabel: 'OFFLINE / CONNECTION UNAVAILABLE',
    kickerLabel: 'STATUS OFFLINE',
    statusLine: 'Offline / Connection unavailable',
    choreoMode: 7,
    lightSignature: {
      primaryColor: '#ff641a',
      secondaryColor: '#ffba70',
      rimColor: '#dce8ff',
      dispersionScale: 0.98,
      orbitSpeed: 0.68
    },
    quotes: [
      'The world is still here. The connection is not.',
      'Reconnect when the signal returns.',
      'Silence inside the optical chamber.',
      'Beyond the reach of the signal.'
    ],
    richQuotes: [
      {
        id: '01',
        quote: 'The world is still here. The connection is not.',
        subline:
          'Your device is currently offline. Reconnect to the network\nor continue browsing cached sections.'
      },
      {
        id: '02',
        quote: 'Reconnect when the signal returns.',
        subline:
          'Local portfolio state is preserved and will automatically\nresync once your connection is restored.'
      },
      {
        id: '03',
        quote: 'Silence inside the optical chamber.',
        subline:
          'No external packets are reaching the studio right now;\ncheck your network link and retry.'
      },
      {
        id: '04',
        quote: 'Beyond the reach of the signal.',
        subline:
          'Your device is currently offline. Reconnect to the network\nor continue browsing cached sections.'
      }
    ]
  }
};

export const OPTICAL_STUDY_ORDER: OpticalErrorCode[] = [
  '404',
  '403',
  '429',
  '500',
  '502',
  '503',
  '504',
  'OFFLINE'
];

/**
 * Resolves which error study code corresponds to an explicit error route (e.g. /403, /500.html, /offline).
 * Defaults to '404' for /404 and all unknown not-found URLs.
 */
export function resolveOpticalCodeFromPathname(pathname?: string): OpticalErrorCode {
  const clean = ((pathname || '/404').split('?')[0].split('#')[0].trim()).toLowerCase();
  if (/^\/403(?:\.html)?\/?$/.test(clean)) return '403';
  if (/^\/429(?:\.html)?\/?$/.test(clean)) return '429';
  if (/^\/500(?:\.html)?\/?$/.test(clean)) return '500';
  if (/^\/502(?:\.html)?\/?$/.test(clean)) return '502';
  if (/^\/503(?:\.html)?\/?$/.test(clean)) return '503';
  if (/^\/504(?:\.html)?\/?$/.test(clean)) return '504';
  if (/^\/offline(?:\.html)?\/?$/.test(clean)) return 'OFFLINE';
  return '404';
}

