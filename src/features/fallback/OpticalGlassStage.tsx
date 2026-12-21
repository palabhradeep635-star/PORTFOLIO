import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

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

/**
 * 100% Real-Time Procedural Hollow-Core Rounded Optical Glass Field Generator:
 * - Renders the target numeral/word with rounded corners and computes a smooth signed distance field.
 * - Eliminates medial-axis creases using multi-pass separable Gaussian smoothing.
 * - Constructs a double-walled hollow-core blown-glass tube profile:
 *   - Outer rounded wall (u in [0..0.28]): normal tilts steeply outward (+g).
 *   - Inner refractive wall (u in [0.28..0.62]): normal curves smoothly inward (-g), creating the
 *     hollow transparent glass tube aesthetic of the approved 404 reference design.
 *   - Crystal-clear central core (u > 0.62): flat transparent window (N = (0, 0, 1)).
 */
export function buildPrismaticOpticalTexture(
  glyphText: string,
  width: number,
  height: number
): THREE.DataTexture {
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = width;
  maskCanvas.height = height;
  const ctx = maskCanvas.getContext('2d', { willReadFrequently: true });

  const data = new Uint8Array(width * height * 4);
  if (!ctx) {
    const fallbackTex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
    fallbackTex.needsUpdate = true;
    return fallbackTex;
  }

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.textBaseline = 'middle';

  const isWord = glyphText.length > 4;
  let fontSize = Math.floor(
    Math.min(width * (isWord ? 0.21 : 0.44), height * (isWord ? 0.62 : 0.84))
  );
  const fontStack = `"Plus Jakarta Sans", "Helvetica Neue", Helvetica, Arial, sans-serif`;
  const trackingRatio = isWord ? -0.025 : -0.032;
  const chars = glyphText.split('');

  const measureTrackedWidth = (fs: number) => {
    ctx.font = `700 ${fs}px ${fontStack}`;
    const trackingPx = fs * trackingRatio;
    let total = 0;
    for (let i = 0; i < chars.length; i++) {
      total += ctx.measureText(chars[i]).width;
      if (i < chars.length - 1) total += trackingPx;
    }
    return total;
  };

  let trackedWidth = measureTrackedWidth(fontSize);
  const maxAllowedW = width * 0.88;
  if (trackedWidth > maxAllowedW) {
    fontSize = Math.floor(fontSize * (maxAllowedW / trackedWidth));
    trackedWidth = measureTrackedWidth(fontSize);
  }

  // Round typographic corners using a subtle round stroke join so the glass looks molded, not sharp-edged
  const cornerRoundPx = Math.max(4, fontSize * 0.024);
  ctx.lineWidth = cornerRoundPx;

  const trackingPx = fontSize * trackingRatio;
  let cursorX = (width - trackedWidth) * 0.5;
  const centerY = height * 0.52;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    ctx.strokeText(ch, cursorX, centerY);
    ctx.fillText(ch, cursorX, centerY);
    cursorX += ctx.measureText(ch).width + trackingPx;
  }

  const rawPixels = ctx.getImageData(0, 0, width, height).data;
  const totalPixels = width * height;

  const alphaField = new Float32Array(totalPixels);
  const distIn = new Float32Array(totalPixels);
  const INF = 1e6;

  for (let i = 0; i < totalPixels; i++) {
    const a = rawPixels[i * 4 + 3] / 255;
    alphaField[i] = a;
    if (a <= 0.12) {
      distIn[i] = 0;
    } else if (a < 0.88) {
      distIn[i] = a * 0.5;
    } else {
      distIn[i] = INF;
    }
  }

  // Two-pass Chamfer Euclidean Distance Transform inside the glyph
  const diag = 1.41421356;
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const i = row + x;
      let d = distIn[i];
      if (d === 0) continue;
      const d1 = distIn[i - 1] + 1;
      const d2 = distIn[i - width] + 1;
      const d3 = distIn[i - width - 1] + diag;
      const d4 = distIn[i - width + 1] + diag;
      if (d1 < d) d = d1;
      if (d2 < d) d = d2;
      if (d3 < d) d = d3;
      if (d4 < d) d = d4;
      distIn[i] = d;
    }
  }

  for (let y = height - 2; y >= 1; y--) {
    const row = y * width;
    for (let x = width - 2; x >= 1; x--) {
      const i = row + x;
      let d = distIn[i];
      if (d === 0) continue;
      const d1 = distIn[i + 1] + 1;
      const d2 = distIn[i + width] + 1;
      const d3 = distIn[i + width + 1] + diag;
      const d4 = distIn[i + width - 1] + diag;
      if (d1 < d) d = d1;
      if (d2 < d) d = d2;
      if (d3 < d) d = d3;
      if (d4 < d) d = d4;
      distIn[i] = d;
    }
  }

  // 3-pass separable 5-tap Gaussian smoothing on distIn to completely eliminate medial-axis angular creases
  let srcField = distIn;
  let tmpField = new Float32Array(totalPixels);
  for (let pass = 0; pass < 3; pass++) {
    // Horizontal pass [1, 4, 6, 4, 1] / 16
    for (let y = 0; y < height; y++) {
      const row = y * width;
      for (let x = 2; x < width - 2; x++) {
        const i = row + x;
        tmpField[i] =
          (srcField[i - 2] +
            srcField[i - 1] * 4 +
            srcField[i] * 6 +
            srcField[i + 1] * 4 +
            srcField[i + 2]) *
          0.0625;
      }
    }
    // Vertical pass [1, 4, 6, 4, 1] / 16
    for (let y = 2; y < height - 2; y++) {
      const row = y * width;
      for (let x = 2; x < width - 2; x++) {
        const i = row + x;
        srcField[i] =
          (tmpField[i - width * 2] +
            tmpField[i - width] * 4 +
            tmpField[i] * 6 +
            tmpField[i + width] * 4 +
            tmpField[i + width * 2]) *
          0.0625;
      }
    }
  }

  const smoothDist = srcField;
  const strokeHalfW = Math.max(12, fontSize * (isWord ? 0.105 : 0.095));

  // Compute smooth gradients and hollow-core double-walled glass tube normals
  for (let y = 0; y < height; y++) {
    const yU = Math.max(0, y - 2);
    const yD = Math.min(height - 1, y + 2);
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const outIdx = i * 4;
      const alpha = alphaField[i];

      if (alpha <= 0.005) {
        data[outIdx] = 128;
        data[outIdx + 1] = 128;
        data[outIdx + 2] = 0;
        data[outIdx + 3] = 0;
        continue;
      }

      const xL = Math.max(0, x - 2);
      const xR = Math.min(width - 1, x + 2);

      // Outward unit gradient g pointing from stroke interior toward the nearest outer boundary
      const gxRaw = smoothDist[y * width + xL] - smoothDist[y * width + xR];
      const gyRaw = smoothDist[yU * width + x] - smoothDist[yD * width + x];
      const gLen = Math.hypot(gxRaw, gyRaw);
      const gx = gLen > 1e-4 ? gxRaw / gLen : 0;
      const gy = gLen > 1e-4 ? gyRaw / gLen : 1;

      // Normalized radial distance from outer edge (0.0) to stroke center (1.0)
      const u = Math.min(1.0, smoothDist[i] / strokeHalfW);

      // Double-walled hollow-core rounded glass tube normal profile:
      // - Outer rounded wall (u in [0..0.30]): slope > 0 (normal tilts outward +g)
      // - Wall crown (u ~ 0.30): slope = 0
      // - Inner refractive wall (u in [0.30..0.68]): slope < 0 (normal tilts inward -g)
      // - Transparent core channel (u in [0.68..1.0]): slope smoothly returns to 0
      let radialSlope = 0;
      if (u < 0.30) {
        const t = u / 0.30;
        radialSlope = Math.cos(t * Math.PI * 0.5) * 0.96;
      } else if (u < 0.72) {
        const t = (u - 0.30) / 0.42;
        radialSlope = -Math.sin(t * Math.PI) * 0.82;
      } else {
        radialSlope = 0;
      }

      const nx = gx * radialSlope;
      const ny = gy * radialSlope;

      data[outIdx] = Math.min(255, Math.max(0, Math.round((nx * 0.5 + 0.5) * 255)));
      data[outIdx + 1] = Math.min(255, Math.max(0, Math.round((ny * 0.5 + 0.5) * 255)));
      data[outIdx + 2] = Math.min(255, Math.max(0, Math.round(u * 255)));
      data[outIdx + 3] = Math.min(255, Math.max(0, Math.round(alpha * 255)));
    }
  }

  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.flipY = true;
  texture.needsUpdate = true;
  return texture;
}

const PRISMATIC_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

/**
 * 100% Real-Time Full-Viewport Prismatic Optical Glass Fragment Shader:
 * - Zero static image dependency: every light source, ribbon, glass wall, rainbow dispersion band,
 *   internal reflection, star-flare glint, and floor caustic beam is computed procedurally in real time.
 * - Matches the exact visual identity of the approved Prismatic Glass 404 reference design.
 */
export const PRISMATIC_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uOpticalMap;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uEntrance;
  uniform float uFocusProgress;
  uniform float uTransitionMix;
  uniform vec2 uPointer;
  uniform vec2 uTilt;
  uniform int uChoreoMode;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uRimColor;
  uniform float uDispersionScale;
  uniform float uIsWord;

  // Physical 7-band visible spectrum dispersion palette (Red -> Orange -> Yellow -> Green -> Cyan -> Blue -> Violet)
  vec3 physicalSpectrum(float phase) {
    float p = fract(phase);
    vec3 c = 0.5 + 0.5 * cos(6.2831853 * (p - vec3(0.00, 0.18, 0.38)));
    // Boost vividness of spectral yellow, green, cyan, and royal blue to match optical crown glass prism dispersion
    c.r = pow(max(0.0, c.r), 0.92);
    c.g = pow(max(0.0, c.g), 0.88);
    c.b = pow(max(0.0, c.b), 0.82);
    return c;
  }

  // Computes dynamic per-error-state external 3D light coordinates
  void getChoreographedLights(
    float t,
    int mode,
    vec2 pointer,
    out vec2 keyOrangePos,
    out vec2 secondaryAmberPos,
    out vec2 whiteStudioPos,
    out float choreoMod,
    out float dispBoost
  ) {
    choreoMod = 0.0;
    dispBoost = 1.0;

    if (mode == 0) {
      // 404: Continuous figure-eight orbital sweep along the upper-left light ribbon
      keyOrangePos = vec2(
        -0.46 + cos(t * 0.62) * 0.22 + pointer.x * 0.24,
         0.24 + sin(t * 1.15) * 0.11 + pointer.y * 0.18
      );
      secondaryAmberPos = vec2(
         0.38 + sin(t * 0.54) * 0.24 - pointer.x * 0.18,
        -0.06 + cos(t * 0.76) * 0.10 - pointer.y * 0.14
      );
      choreoMod = sin(t * 1.1);
    } else if (mode == 1) {
      // 403: Twin counter-sweeping security laser caustics
      float scan = sin(t * 0.84) * 0.42;
      keyOrangePos = vec2(-0.34 + scan + pointer.x * 0.22, 0.24 + cos(t * 0.6) * 0.09 + pointer.y * 0.16);
      secondaryAmberPos = vec2(0.34 - scan - pointer.x * 0.18, -0.06 - cos(t * 0.6) * 0.09);
      choreoMod = cos(t * 1.68);
    } else if (mode == 2) {
      // 429: Harmonic wave oscillation pacing across the glass array
      float wave = sin(t * 0.56) * 0.36;
      keyOrangePos = vec2(-0.40 + wave + pointer.x * 0.22, 0.22 + sin(t * 0.92) * 0.10 + pointer.y * 0.16);
      secondaryAmberPos = vec2(0.36 - wave * 0.85, -0.05 + cos(t * 0.72) * 0.09);
      choreoMod = sin(t * 0.92);
    } else if (mode == 3) {
      // 500: Dynamic split-prism chromatic dispersion realignment
      float prismShift = 0.5 + 0.5 * sin(t * 0.92);
      dispBoost = 1.0 + prismShift * 0.65;
      keyOrangePos = vec2(-0.42 + cos(t * 0.74) * 0.26 + pointer.x * 0.24, 0.23 + sin(t * 0.58) * 0.12 + pointer.y * 0.18);
      secondaryAmberPos = vec2(0.38 + sin(t * 0.68) * 0.24, -0.06 - cos(t * 0.54) * 0.10);
      choreoMod = prismShift;
    } else if (mode == 4) {
      // 502: Dual counter-orbiting beacons seeking optical phase lock
      keyOrangePos = vec2(-0.38 + cos(t * 0.72) * 0.28 + pointer.x * 0.22, 0.22 + sin(t * 0.72) * 0.11 + pointer.y * 0.16);
      secondaryAmberPos = vec2(0.38 + cos(t * 0.72 + 3.14159) * 0.28 - pointer.x * 0.18, -0.05 + sin(t * 0.72 + 3.14159) * 0.11);
      choreoMod = cos(t * 1.44);
    } else if (mode == 5) {
      // 503: Smooth horizon calibration pendulum arc
      float pend = sin(t * 0.58) * 0.38;
      keyOrangePos = vec2(-0.36 + pend + pointer.x * 0.22, 0.26 - abs(pend) * 0.12 + pointer.y * 0.16);
      secondaryAmberPos = vec2(0.36 - pend * 0.75, -0.07 + cos(t * 0.48) * 0.08);
      choreoMod = sin(t * 0.85);
    } else if (mode == 6) {
      // 504: Grazing eclipse light travelling along the upper crown
      float eclipse = sin(t * 0.52) * 0.44;
      keyOrangePos = vec2(-0.32 + eclipse + pointer.x * 0.22, 0.29 - eclipse * eclipse * 0.14 + pointer.y * 0.16);
      secondaryAmberPos = vec2(0.34 - eclipse * 0.65, -0.08 + sin(t * 0.44) * 0.08);
      choreoMod = 1.0 - abs(eclipse);
    } else {
      // OFFLINE: Slow-breathing ember beacon inside the optical chamber
      keyOrangePos = vec2(-0.42 + cos(t * 0.46) * 0.20 + pointer.x * 0.20, 0.21 + sin(t * 0.42) * 0.09 + pointer.y * 0.15);
      secondaryAmberPos = vec2(0.34 - sin(t * 0.44) * 0.20, -0.06 - cos(t * 0.38) * 0.08);
      choreoMod = sin(t * 0.75);
    }

    whiteStudioPos = vec2(
      0.08 + sin(t * 0.44) * 0.24 + pointer.x * 0.18,
      0.32 + cos(t * 0.38) * 0.10 + pointer.y * 0.14
    );
  }

  // Renders the 3D sweeping translucent amber-prismatic light ribbons behind the glass numerals
  vec3 renderSweepingLightRibbons(
    vec2 p,
    float t,
    vec2 keyOrangePos,
    vec2 secondaryAmberPos,
    vec2 pointer
  ) {
    vec3 col = vec3(0.0);

    // 1. Primary 3D twisted translucent light ribbon sweeping from middle-left up over top-left of the first numeral
    float ribCurve =
      0.16 +
      0.48 * (p.x + 0.38) +
      0.14 * pow(p.x + 0.30, 2.0) +
      0.032 * sin(p.x * 4.6 - t * 1.15) +
      pointer.y * 0.035;

    float dRib = p.y - ribCurve;
    float ribHalfW = 0.036 + 0.014 * sin(p.x * 3.2 + t * 0.75);

    // Translucent ribbon body with sharp luminous upper & lower folded glass edges
    float ribBody = exp(-pow(dRib / ribHalfW, 2.0) * 1.6);
    float upperFold = exp(-pow((dRib - ribHalfW * 0.72) / (ribHalfW * 0.22), 2.0));
    float lowerFold = exp(-pow((dRib + ribHalfW * 0.78) / (ribHalfW * 0.20), 2.0));

    // Fade ribbon cleanly past top-center (x > -0.05) so right side stays pure black
    float leftMask = smoothstep(0.04, -0.24, p.x) * smoothstep(-1.15, -0.78, p.x);

    // Warm orange volumetric body + folded edge caustics
    vec3 ribColor =
      uPrimaryColor * (ribBody * 0.42 + upperFold * 0.75) +
      uSecondaryColor * (lowerFold * 0.85 + ribBody * 0.22);

    // Spectral rainbow dispersion along the lower folded edge of the light ribbon (exact match to reference photo!)
    float prismMask = exp(-pow((dRib + ribHalfW * 0.86) / (ribHalfW * 0.32), 2.0)) *
                      smoothstep(-0.22, -0.48, p.x);
    vec3 ribSpectrum = physicalSpectrum((dRib / ribHalfW) * 0.85 + p.x * 1.2 - t * 0.28);
    ribColor += ribSpectrum * prismMask * 0.88;

    col += ribColor * leftMask;

    // 2. Fiery external orange key-light hotspot riding along the upper-left ribbon
    vec2 dHot = (p - keyOrangePos) * vec2(0.85, 1.45);
    float rHot = length(dHot);
    float hotCore = exp(-rHot * 7.5);
    float hotHalo = exp(-rHot * 2.6);
    // Diagonal flare streak along the ribbon tangent
    float tangentDist = abs((p.y - keyOrangePos.y) - 0.52 * (p.x - keyOrangePos.x));
    float tangentFlare = exp(-tangentDist * 28.0) * exp(-rHot * 2.2);
    col += uPrimaryColor * (hotHalo * 0.68 + tangentFlare * 0.75) +
           vec3(1.0, 0.88, 0.65) * (hotCore * 1.15 + tangentFlare * 0.65);

    // 3. Secondary subtle amber light ribbon sweeping behind the right numeral (x in [0.15..1.05])
    float rib2Curve =
      -0.03 +
      0.28 * (p.x - 0.32) +
      0.025 * cos(p.x * 4.2 - t * 0.95) -
      pointer.y * 0.025;
    float dRib2 = p.y - rib2Curve;
    float rib2W = 0.026 + 0.010 * cos(p.x * 3.5 + t * 0.6);
    float rib2Body = exp(-pow(dRib2 / rib2W, 2.0) * 1.8);
    float rib2Edge = exp(-pow((dRib2 + rib2W * 0.7) / (rib2W * 0.24), 2.0));
    float rightMask = smoothstep(0.08, 0.35, p.x) * smoothstep(1.15, 0.82, p.x);
    col += (uPrimaryColor * rib2Body * 0.35 + uSecondaryColor * rib2Edge * 0.62) * rightMask;

    // 4. Subtle horizon light line at the studio table boundary (yFloor = -0.175)
    float yFloor = -0.175;
    float horizonLine = exp(-pow((p.y - yFloor) * 55.0, 2.0)) * exp(-abs(p.x + 0.15) * 1.2);
    col += mix(uPrimaryColor, uSecondaryColor, 0.5) * horizonLine * 0.26;

    return col;
  }

  // Evaluates a crisp 4-point / 8-point optical star-flare glint around a local studio highlight
  float opticalStarFlare(vec2 delta, float radius) {
    float r = length(delta);
    float core = exp(-r / max(0.001, radius * 0.28));
    float spikeH = exp(-abs(delta.y) / (radius * 0.09)) * exp(-abs(delta.x) / (radius * 1.45));
    float spikeV = exp(-abs(delta.x) / (radius * 0.09)) * exp(-abs(delta.y) / (radius * 1.45));
    vec2 rot = vec2(delta.x + delta.y, delta.x - delta.y) * 0.7071;
    float spikeD = (exp(-abs(rot.y) / (radius * 0.12)) * exp(-abs(rot.x) / (radius * 0.95)) +
                    exp(-abs(rot.x) / (radius * 0.12)) * exp(-abs(rot.y) / (radius * 0.95))) * 0.45;
    return core + (spikeH + spikeV + spikeD) * 0.65;
  }

  void main() {
    float aspect = uResolution.x / max(1.0, uResolution.y);
    // Studio coordinate space p: x in [-aspect*0.5 .. +aspect*0.5], y in [-0.5 .. +0.5]
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

    // Grand entrance camera dolly (1.07 -> 1.0)
    float dolly = mix(1.07, 1.0, uEntrance);
    p *= dolly;

    float t = uTime;
    vec2 keyOrangePos;
    vec2 secondaryAmberPos;
    vec2 whiteStudioPos;
    float choreoMod;
    float dispBoost;
    getChoreographedLights(
      t,
      uChoreoMode,
      uPointer,
      keyOrangePos,
      secondaryAmberPos,
      whiteStudioPos,
      choreoMod,
      dispBoost
    );

    // 1. Background Studio Layer: Pure black obsidian + real-time sweeping 3D amber-prismatic light ribbons
    vec2 bgP = p - uTilt * vec2(0.012, 0.008);
    vec3 studioColor = renderSweepingLightRibbons(bgP, t, keyOrangePos, secondaryAmberPos, uPointer);

    // 2. Define the 3D Glass Sculpture Stage Box resting on the studio floor at yFloor = -0.175
    float yFloor = -0.175;
    // Center the sculpture slightly right-of-center (x = 0.04) on widescreen so bottom-left editorial typography has generous negative space
    float xCenter = aspect > 1.2 ? 0.042 : 0.0;
    float boxW = aspect > 1.2
      ? (uIsWord > 0.5 ? 1.22 : 1.12)
      : min(aspect * 0.92, uIsWord > 0.5 ? 1.05 : 0.96);
    float boxH = boxW * (uIsWord > 0.5 ? 0.36 : 0.46);
    float yCenter = yFloor + boxH * 0.465;

    // Apply subtle 3D camera parallax & perspective tilt to the glass sculpture coordinates
    vec2 relP = p - vec2(xCenter, yCenter) - uTilt * vec2(0.018, 0.012);
    // Subtle 3D foreshortening tilt
    relP.x *= 1.0 - uTilt.x * relP.y * 0.14;
    relP.y *= 1.0 - uTilt.y * relP.x * 0.10;

    vec2 glyphUv = relP / vec2(boxW, boxH) + 0.5;

    // 3. Real-Time Glossy Studio Floor Reflections & Radiating Prismatic Rainbow Caustic Beams (p.y < yFloor + 0.03)
    if (p.y < yFloor + 0.045) {
      float floorFade = smoothstep(yFloor + 0.045, yFloor - 0.01, p.y);
      float depthBelow = max(0.0, yFloor - p.y);

      // A. Real-time planar upside-down reflection of the glass numerals on the dark studio table
      vec2 reflRelP = vec2(
        p.x - xCenter - uTilt.x * 0.022 + sin(p.y * 42.0 + t * 2.0) * 0.0025 * depthBelow,
        (yFloor - p.y) * 1.28 - boxH * 0.465
      );
      vec2 reflUv = reflRelP / vec2(boxW, boxH) + 0.5;
      if (reflUv.x >= 0.0 && reflUv.x <= 1.0 && reflUv.y >= 0.0 && reflUv.y <= 1.0) {
        vec4 reflOpt = texture2D(uOpticalMap, reflUv);
        float reflAlpha = reflOpt.a;
        float reflU = reflOpt.b;
        vec2 reflN = reflOpt.rg * 2.0 - 1.0;

        if (reflAlpha > 0.01) {
          float wallMask = 1.0 - smoothstep(0.45, 0.75, reflU);
          float reflDecay = exp(-depthBelow * 6.8);
          float specPhase = reflU * 2.4 + dot(reflN, normalize(keyOrangePos)) * 1.6 - t * 0.35;
          vec3 reflPrism = physicalSpectrum(specPhase);
          vec3 reflGlow =
            mix(uPrimaryColor, uSecondaryColor, 0.55) * (0.45 + 0.55 * wallMask) +
            reflPrism * wallMask * 0.72 +
            vec3(1.0, 0.97, 0.92) * pow(max(0.0, 1.0 - reflU * 2.2), 2.0) * 0.85;
          studioColor += reflGlow * reflAlpha * reflDecay * floorFade * 0.78;
        }
      }

      // B. Real-time radiating diagonal prismatic rainbow & amber caustic beams fanning across the floor
      // Caustic projection origin sits just behind the sculpture center
      vec2 causticOrigin = vec2(
        xCenter - 0.06 + keyOrangePos.x * 0.28,
        yFloor + 0.14
      );
      vec2 rayVec = p - causticOrigin;
      float rayDist = length(rayVec);
      float angle = atan(rayVec.x, -rayVec.y);

      // Multi-beam caustic interference pattern focused through the three numeral bases
      float beam1 = exp(-pow((angle + 0.38 - sin(t * 0.45) * 0.05) * 4.2, 2.0));
      float beam2 = exp(-pow((angle - 0.04 + cos(t * 0.52) * 0.04) * 3.8, 2.0));
      float beam3 = exp(-pow((angle - 0.52 - sin(t * 0.48) * 0.05) * 3.6, 2.0));
      float beam4 = exp(-pow((angle - 0.88 + cos(t * 0.42) * 0.04) * 4.5, 2.0));
      float beamEnvelope = clamp(beam1 * 0.75 + beam2 * 0.95 + beam3 * 1.1 + beam4 * 0.85, 0.0, 1.5);

      // Fine longitudinal caustic filaments with wavelength dispersion splitting
      float filamentWave = 0.5 + 0.5 * sin(angle * 19.0 - t * 1.25 + rayDist * 6.0);
      float filamentSharp = pow(filamentWave, 2.4);

      // Spectral rainbow splitting across each diagonal caustic beam
      vec3 floorSpectrum = physicalSpectrum(angle * 2.8 - rayDist * 1.4 - t * 0.32);

      // Distance falloff along the glossy floor
      float floorRadialFade = exp(-depthBelow * 3.4) * smoothstep(0.0, 0.035, depthBelow + 0.015);
      float xSpanFade = exp(-pow((p.x - xCenter - 0.08) * 1.15, 2.0));

      vec3 causticFloorLight =
        (uPrimaryColor * 0.65 + uSecondaryColor * 0.45) * beamEnvelope +
        floorSpectrum * beamEnvelope * (0.45 + 0.75 * filamentSharp);

      studioColor += causticFloorLight * floorRadialFade * xSpanFade * floorFade * 0.62;

      // Bright contact caustic hotspots directly beneath the base of the glass numerals
      float contactLine = exp(-pow((p.y - (yFloor + 0.012)) * 42.0, 2.0));
      float baseClusters =
        exp(-pow((p.x - (xCenter - boxW * 0.25)) * 9.0, 2.0)) +
        exp(-pow((p.x - xCenter) * 7.5, 2.0)) +
        exp(-pow((p.x - (xCenter + boxW * 0.28)) * 9.0, 2.0));
      studioColor += mix(vec3(1.0, 0.96, 0.90), uSecondaryColor, 0.45) *
                     contactLine * baseClusters * 0.58;
    }

    // 4. Evaluate the Real-Time Double-Walled Hollow-Core Glass Sculpture
    if (glyphUv.x >= 0.0 && glyphUv.x <= 1.0 && glyphUv.y >= 0.0 && glyphUv.y <= 1.0) {
      vec4 opt = texture2D(uOpticalMap, glyphUv);
      float alpha = opt.a;

      if (alpha > 0.005) {
        // Decode double-walled tubular glass normal N and stroke depth u in [0..1]
        vec2 rawN = opt.rg * 2.0 - 1.0;
        float u = opt.b;

        // Couple surface normal with live 3D camera tilt
        vec2 tiltedN = rawN + uTilt * 0.18 * (1.0 - smoothstep(0.55, 0.85, u) * 0.65);
        float nz = sqrt(max(0.02, 1.0 - dot(tiltedN, tiltedN)));
        vec3 N = normalize(vec3(tiltedN, nz));
        vec3 V = normalize(vec3(uTilt * 0.18, 1.0));

        //Wall mask: 1.0 inside the curved outer & inner glass walls, 0.0 in the clear transparent core channel
        float outerWallMask = smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.22, 0.34, u));
        float innerWallMask = smoothstep(0.24, 0.36, u) * (1.0 - smoothstep(0.52, 0.72, u));
        float anyWallMask = clamp(outerWallMask + innerWallMask, 0.0, 1.0);
        float clearCoreMask = smoothstep(0.50, 0.74, u);

        // A. Genuine Background Refraction through the Transparent Glass Interiors (Snell's Law)
        float focusSpread = mix(2.25, 1.0, uFocusProgress) * uDispersionScale * dispBoost;
        vec3 refrR = refract(-V, N, 1.0 / 1.465);
        vec3 refrG = refract(-V, N, 1.0 / 1.515);
        vec3 refrB = refract(-V, N, 1.0 / 1.575);

        float wallCurvature = length(rawN);
        float refrStrength = (0.04 + wallCurvature * 0.22) * focusSpread;

        vec3 bgRefracted = vec3(
          renderSweepingLightRibbons(bgP + refrR.xy * (refrStrength * 0.88), t, keyOrangePos, secondaryAmberPos, uPointer).r,
          renderSweepingLightRibbons(bgP + refrG.xy * (refrStrength * 1.02), t, keyOrangePos, secondaryAmberPos, uPointer).g,
          renderSweepingLightRibbons(bgP + refrB.xy * (refrStrength * 1.18), t, keyOrangePos, secondaryAmberPos, uPointer).b
        );

        // Internal wall reflection of the studio light field
        vec2 bouncePos = bgP - rawN * (0.28 + 0.16 * innerWallMask);
        vec3 internalBounce = renderSweepingLightRibbons(bouncePos, t, keyOrangePos, secondaryAmberPos, uPointer);

        // B. Dynamic 7-Band Spectral Rainbow Dispersion Inside the Curved Glass Walls
        // Rainbow dispersion occurs where the curved inner/outer glass walls bend light from the moving studio sources
        vec2 lightDir1 = normalize(keyOrangePos - p * 0.55);
        vec2 lightDir2 = normalize(whiteStudioPos - p * 0.45);
        vec2 lightDir3 = normalize(secondaryAmberPos - p * 0.55);

        float align1 = dot(rawN, lightDir1);
        float align2 = dot(rawN, lightDir2);
        float align3 = dot(rawN, lightDir3);

        // Continuous spectral phase driven by wall depth u, normal alignment, and real-time light movement
        float specPhase1 = u * 2.65 + align1 * 1.45 - t * 0.34 + (p.x - p.y) * 0.85;
        float specPhase2 = u * 2.95 - align2 * 1.35 + t * 0.28 + (p.x + p.y) * 0.95;

        vec3 rainbow1 = physicalSpectrum(specPhase1);
        vec3 rainbow2 = physicalSpectrum(specPhase2);

        // Concentrate vivid spectral dispersion inside the curved inner and outer walls where curvature is high
        float prismIntensity1 =
          pow(clamp(wallCurvature * 1.25, 0.0, 1.0), 1.3) *
          (0.35 + 0.65 * innerWallMask) *
          smoothstep(-0.35, 0.75, align1);
        float prismIntensity2 =
          pow(clamp(wallCurvature * 1.20, 0.0, 1.0), 1.4) *
          (0.45 + 0.55 * outerWallMask) *
          smoothstep(-0.25, 0.80, align2);

        vec3 spectralCaustics =
          (rainbow1 * prismIntensity1 * 1.05 + rainbow2 * prismIntensity2 * 0.78) *
          focusSpread;

        // C. Physical Schlick Fresnel & Controlled White Studio + External Orange Specular Reflections
        float cosTheta = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = 0.04 + 0.96 * pow(1.0 - cosTheta, 3.6);

        vec3 L_white  = normalize(vec3(whiteStudioPos - p * 0.42, 0.62));
        vec3 L_orange = normalize(vec3(keyOrangePos - p * 0.48, 0.52));
        vec3 L_amber  = normalize(vec3(secondaryAmberPos - p * 0.48, 0.48));

        vec3 H_white  = normalize(L_white + V);
        vec3 H_orange = normalize(L_orange + V);
        vec3 H_amber  = normalize(L_amber + V);

        // Razor-sharp polished glass specular core + smooth cylindrical wall highlights
        float specWhiteSharp = pow(max(0.0, dot(N, H_white)), 135.0);
        float specWhiteWall  = pow(max(0.0, dot(N, H_white)), 18.0) * wallCurvature;

        float specOrangeSharp = pow(max(0.0, dot(N, H_orange)), 95.0);
        float specOrangeWall  = pow(max(0.0, dot(N, H_orange)), 12.0) * wallCurvature;

        float specAmberWall   = pow(max(0.0, dot(N, H_amber)), 14.0) * wallCurvature;

        // Crisp outer rim & inner wall crown highlights (gives unmistakable double-walled molded glass definition)
        float outerEdgeRim = smoothstep(0.0, 0.05, u) * (1.0 - smoothstep(0.05, 0.18, u));
        float innerWallCrest = smoothstep(0.24, 0.34, u) * (1.0 - smoothstep(0.34, 0.50, u));

        vec3 whiteStudioHighlights =
          vec3(1.0, 0.995, 0.99) * (
            specWhiteSharp * 1.85 +
            specOrangeSharp * 1.10 +
            specWhiteWall * 0.95 +
            outerEdgeRim * (0.55 + 0.65 * max(0.0, dot(N.xy, normalize(vec2(-0.4, 0.8))))) +
            innerWallCrest * (0.42 + 0.55 * max(0.0, dot(N.xy, normalize(vec2(0.5, -0.7)))))
          );

        vec3 orangeExternalHighlights =
          uPrimaryColor * (specOrangeWall * 1.35 + outerEdgeRim * 0.72 * max(0.0, align1)) +
          uSecondaryColor * (specAmberWall * 1.05 + innerWallCrest * 0.65 * max(0.0, align3)) +
          uRimColor * (fresnel * 0.46 + outerEdgeRim * 0.32);

        // D. Real-Time Anisotropic Diamond Star-Flare Glints on High-Curvature Glass Apexes
        // When a curved glass ridge normal strongly aligns with a studio light, emit a crisp star-flare glint
        float glintTrigger = pow(max(0.0, dot(N, H_white)), 52.0) * outerEdgeRim +
                             pow(max(0.0, dot(N, H_orange)), 48.0) * outerEdgeRim;
        // Also place responsive star-flare glints on the top apexes and outer elbows of the numerals
        vec2 apex1 = vec2(xCenter - boxW * 0.175, yCenter + boxH * 0.375);
        vec2 apex2 = vec2(xCenter + boxW * 0.255, yCenter + boxH * 0.380);
        vec2 elbow1 = vec2(xCenter - boxW * 0.315, yCenter - boxH * 0.065);
        vec2 rimMid = vec2(xCenter + boxW * 0.115, yCenter - boxH * 0.010);

        float flarePulse1 = 0.75 + 0.25 * sin(t * 2.1 + uPointer.x * 2.0);
        float flarePulse2 = 0.75 + 0.25 * cos(t * 1.85 - uPointer.y * 2.0);

        float starGlints =
          (opticalStarFlare(p - apex1, 0.052) * flarePulse1 +
           opticalStarFlare(p - apex2, 0.056) * flarePulse2 +
           opticalStarFlare(p - elbow1, 0.044) * flarePulse2 * 0.8 +
           opticalStarFlare(p - rimMid, 0.040) * flarePulse1 * 0.75) *
          outerWallMask * 1.35 +
          glintTrigger * 1.15;

        // E. Composite the Double-Walled Crystal-Clear Glass over the Refracted Studio Background
        // Notice: in the clear core (clearCoreMask -> 1), the glass is ~92% transparent to the refracted background!
        vec3 glassInterior =
          bgRefracted * mix(0.95, 0.82, anyWallMask) +
          internalBounce * (anyWallMask * 0.55) +
          spectralCaustics +
          whiteStudioHighlights +
          orangeExternalHighlights +
          vec3(1.0, 0.98, 0.94) * starGlints;

        // Physical glass opacity: transparent in the clear core channel, refractive/reflective along the rounded walls
        float highlightEnergy = clamp(
          dot(whiteStudioHighlights + orangeExternalHighlights + spectralCaustics, vec3(0.333)),
          0.0,
          1.0
        );
        float glassPresence = clamp(
          (1.0 - clearCoreMask * 0.82) * 0.55 +
          fresnel * 0.48 +
          outerEdgeRim * 0.65 +
          innerWallCrest * 0.52 +
          highlightEnergy * 0.75,
          0.08,
          0.99
        );

        vec3 blendedGlass = mix(bgRefracted, glassInterior, glassPresence);
        studioColor = mix(studioColor, blendedGlass, alpha);
      }
    }

    // 5. High-Contrast Filmic Tone Mapping & Grand Entrance Illumination
    studioColor = studioColor / (1.0 + studioColor * 0.24);
    studioColor = pow(max(vec3(0.0), studioColor), vec3(0.95));

    float illumination = smoothstep(0.0, 1.0, uEntrance) * (1.0 - uTransitionMix * 0.65);
    studioColor *= illumination;

    gl_FragColor = vec4(studioColor, 1.0);
  }
`;

export interface OpticalGlassStageProps {
  code: OpticalErrorCode;
  motionPaused: boolean;
  fullViewport?: boolean;
  onWebGLStatusChange?: (supported: boolean) => void;
}

export const OpticalGlassStage: React.FC<OpticalGlassStageProps> = ({
  code,
  motionPaused,
  fullViewport = true,
  onWebGLStatusChange
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const study = OPTICAL_STUDIES[code] || OPTICAL_STUDIES['404'];
  const pausedRef = useRef(motionPaused);
  pausedRef.current = motionPaused;
  const activeCodeRef = useRef<OpticalErrorCode>(code);
  activeCodeRef.current = code;

  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const textureCacheRef = useRef<Map<string, THREE.DataTexture>>(new Map());
  const springStateRef = useRef({
    targetX: 0,
    targetY: 0,
    posX: 0,
    posY: 0,
    velX: 0,
    velY: 0,
    tiltX: 0,
    tiltY: 0,
    tiltVelX: 0,
    tiltVelY: 0
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglFailed(true);
      onWebGLStatusChange?.(false);
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      setWebglFailed(true);
      onWebGLStatusChange?.(false);
      renderer.dispose();
      return;
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererInfo = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(
      rendererInfo
    );

    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 1);

    const rect = container.getBoundingClientRect();
    const initialW = Math.max(320, Math.floor(rect.width || window.innerWidth || 1280));
    const initialH = Math.max(240, Math.floor(rect.height || window.innerHeight || 800));
    renderer.setSize(initialW, initialH, false);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const texWidth = isSoftwareGl ? 896 : 1280;
    const texHeight = isSoftwareGl ? 364 : 520;

    const getOrCreateGlyphTexture = (glyphCode: OpticalErrorCode): THREE.DataTexture => {
      const key = `${glyphCode}_${texWidth}x${texHeight}`;
      const existing = textureCacheRef.current.get(key);
      if (existing) return existing;
      const created = buildPrismaticOpticalTexture(glyphCode, texWidth, texHeight);
      textureCacheRef.current.set(key, created);
      return created;
    };

    const initialTexture = getOrCreateGlyphTexture(code);
    const initialStudy = OPTICAL_STUDIES[code] || OPTICAL_STUDIES['404'];

    const uniforms = {
      uOpticalMap: { value: initialTexture },
      uResolution: { value: new THREE.Vector2(initialW * dpr, initialH * dpr) },
      uTime: { value: 0 },
      uEntrance: { value: 0 },
      uFocusProgress: { value: 0 },
      uTransitionMix: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uTilt: { value: new THREE.Vector2(0, 0) },
      uChoreoMode: { value: initialStudy.choreoMode },
      uPrimaryColor: { value: new THREE.Color(initialStudy.lightSignature.primaryColor) },
      uSecondaryColor: {
        value: new THREE.Color(initialStudy.lightSignature.secondaryColor)
      },
      uRimColor: { value: new THREE.Color(initialStudy.lightSignature.rimColor) },
      uDispersionScale: { value: initialStudy.lightSignature.dispersionScale },
      uIsWord: { value: code.length > 4 ? 1.0 : 0.0 }
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: PRISMATIC_VERTEX_SHADER,
      fragmentShader: PRISMATIC_FRAGMENT_SHADER,
      depthWrite: false,
      depthTest: false
    });
    materialRef.current = material;

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      uniforms.uEntrance.value = 1;
      uniforms.uFocusProgress.value = 1;
    } else {
      gsap.fromTo(
        uniforms.uEntrance,
        { value: 0 },
        { value: 1, duration: 1.8, ease: 'power3.out' }
      );
      gsap.fromTo(
        uniforms.uFocusProgress,
        { value: 0 },
        { value: 1, duration: 2.25, ease: 'expo.out', delay: 0.06 }
      );
    }

    const onPointerMove = (e: PointerEvent) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const nx = (e.clientX / w) * 2 - 1;
      const ny = -((e.clientY / h) * 2 - 1);
      springStateRef.current.targetX = Math.max(-1.3, Math.min(1.3, nx));
      springStateRef.current.targetY = Math.max(-1.3, Math.min(1.3, ny));
    };

    const onPointerLeave = () => {
      springStateRef.current.targetX = 0;
      springStateRef.current.targetY = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const b = container.getBoundingClientRect();
      const w = Math.max(320, Math.floor(b.width || window.innerWidth));
      const h = Math.max(240, Math.floor(b.height || window.innerHeight));
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w * dpr, h * dpr);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', handleResize, { passive: true });

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
      onWebGLStatusChange?.(false);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
      onWebGLStatusChange?.(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    let cancelled = false;
    let rafId = 0;
    let timeoutId = 0;
    let elapsedTime = 0;
    let lastTimestamp = performance.now();

    const afterDraw = isSoftwareGl
      ? (cb: FrameRequestCallback) => {
          gl.finish();
          timeoutId = window.setTimeout(() => {
            if (!cancelled) rafId = requestAnimationFrame(cb);
          }, 16);
        }
      : (cb: FrameRequestCallback) => {
           rafId = requestAnimationFrame(cb);
        };

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const activeStudy =
        OPTICAL_STUDIES[activeCodeRef.current] || OPTICAL_STUDIES['404'];
      const orbitSpeed = activeStudy.lightSignature.orbitSpeed;

      if (!pausedRef.current) {
        elapsedTime += dt * orbitSpeed;
      }
      uniforms.uTime.value = elapsedTime;

      const s = springStateRef.current;
      const stiffness = 115;
      const damping = 13.5;

      const ax = (s.targetX - s.posX) * stiffness - s.velX * damping;
      const ay = (s.targetY - s.posY) * stiffness - s.velY * damping;
      s.velX += ax * dt;
      s.velY += ay * dt;
      s.posX += s.velX * dt;
      s.posY += s.velY * dt;

      const idleTiltX = pausedRef.current
        ? 0
        : Math.cos(elapsedTime * 0.58) * 0.24 + Math.sin(elapsedTime * 1.12) * 0.08;
      const idleTiltY = pausedRef.current
        ? 0
        : Math.sin(elapsedTime * 0.50) * 0.19 + Math.cos(elapsedTime * 0.88) * 0.07;

      const desiredTiltX = s.targetX * 0.9 + idleTiltX;
      const desiredTiltY = s.targetY * 0.9 + idleTiltY;

      const tax = (desiredTiltX - s.tiltX) * 85 - s.tiltVelX * 12.0;
      const tay = (desiredTiltY - s.tiltY) * 85 - s.tiltVelY * 12.0;
      s.tiltVelX += tax * dt;
      s.tiltVelY += tay * dt;
      s.tiltX += s.tiltVelX * dt;
      s.tiltY += s.tiltVelY * dt;

      uniforms.uPointer.value.set(s.posX, s.posY);
      uniforms.uTilt.value.set(s.tiltX, s.tiltY);

      renderer.render(scene, camera);
      afterDraw(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      geometry.dispose();
      material.dispose();
      textureCacheRef.current.forEach((tex) => tex.dispose());
      textureCacheRef.current.clear();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const mat = materialRef.current;
    if (!mat) return;

    const targetStudy = OPTICAL_STUDIES[code] || OPTICAL_STUDIES['404'];
    const gl =
      canvasRef.current?.getContext('webgl2') || canvasRef.current?.getContext('webgl');
    const debugInfo = gl?.getExtension('WEBGL_debug_renderer_info');
    const rendererInfo =
      gl && debugInfo
        ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
        : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(
      rendererInfo
    );
    const texWidth = isSoftwareGl ? 896 : 1280;
    const texHeight = isSoftwareGl ? 364 : 520;
    const cacheKey = `${code}_${texWidth}x${texHeight}`;

    let nextTex = textureCacheRef.current.get(cacheKey);
    if (!nextTex) {
      nextTex = buildPrismaticOpticalTexture(code, texWidth, texHeight);
      textureCacheRef.current.set(cacheKey, nextTex);
    }

    gsap.killTweensOf(mat.uniforms.uTransitionMix);
    gsap.killTweensOf(mat.uniforms.uFocusProgress);

    gsap.to(mat.uniforms.uTransitionMix, {
      value: 1,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => {
        mat.uniforms.uOpticalMap.value = nextTex;
        mat.uniforms.uChoreoMode.value = targetStudy.choreoMode;
        mat.uniforms.uPrimaryColor.value.set(targetStudy.lightSignature.primaryColor);
        mat.uniforms.uSecondaryColor.value.set(targetStudy.lightSignature.secondaryColor);
        mat.uniforms.uRimColor.value.set(targetStudy.lightSignature.rimColor);
        mat.uniforms.uDispersionScale.value = targetStudy.lightSignature.dispersionScale;
        mat.uniforms.uIsWord.value = code.length > 4 ? 1.0 : 0.0;

        gsap.to(mat.uniforms.uTransitionMix, {
          value: 0,
          duration: 0.5,
          ease: 'power3.out'
        });
        gsap.fromTo(
          mat.uniforms.uFocusProgress,
          { value: 0.2 },
          { value: 1, duration: 0.9, ease: 'expo.out' }
        );
      }
    });
  }, [code]);

  return (
    <div
      ref={containerRef}
      className={fullViewport ? 'opt404-webgl-stage-wrap' : 'optical-stage'}
      aria-label={`${study.code} prismatic optical glass sculpture`}
    >
      <canvas
        ref={canvasRef}
        className={`opt404-webgl-canvas ${webglFailed ? 'is-hidden' : ''}`}
        aria-hidden="true"
      />
      {webglFailed && (
        <div
          className={`optical-webgl-fallback is-visible ${
            code === 'OFFLINE' ? 'is-word' : ''
          }`}
          aria-hidden="true"
        >
          {study.code}
        </div>
      )}
    </div>
  );
};
