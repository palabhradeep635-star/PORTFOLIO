import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import gsap from 'gsap';
import { PROFILE } from '../constants';

import aquasenseImg from '../assets/images/project_aquasense_telemetry_1796405227338.jpg';
import aquasenseWebp720 from '../assets/images/project_aquasense_telemetry-720.webp';
import aquasenseWebp1200 from '../assets/images/project_aquasense_telemetry-1200.webp';
import smartWardrobeImg from '../assets/images/project_smart_wardrobe_iot_1796405220111.jpg';
import smartWardrobeWebp720 from '../assets/images/project_smart_wardrobe_iot-720.webp';
import smartWardrobeWebp1200 from '../assets/images/project_smart_wardrobe_iot-1200.webp';
import plantDiseaseImg from '../assets/images/project_plant_disease_ai_1796405244012.jpg';
import plantDiseaseWebp720 from '../assets/images/project_plant_disease_ai-720.webp';
import plantDiseaseWebp1200 from '../assets/images/project_plant_disease_ai-1200.webp';
import radarRoboticsImg from '../assets/images/project_radar_robotics_1796405220838.jpg';
import radarRoboticsWebp720 from '../assets/images/project_radar_robotics-720.webp';
import radarRoboticsWebp1200 from '../assets/images/project_radar_robotics-1200.webp';

export interface ShowcaseProject {
  id: string;
  order: string;
  title: string;
  semester: string;
  category: string;
  statusLabel: string;
  isWorkInProgress?: boolean;
  summary: string;
  verifiedContext: string;
  scopeNote?: string;
  tech: string[];
  architectureStages: { title: string; detail: string }[];
  implemented: string[];
  inDevelopment?: string[];
  repoUrl?: string;
  repoLabel?: string;
  imageSrc?: string;
  imageWebp720?: string;
  imageWebp1200?: string;
  imageAlt?: string;
  artworkType?: 'line-follower' | 'weather-telemetry' | 'pace';
}

export interface TechLogoSpec {
  src: string;
  alt: string;
  /** True for monochrome cream (#F3EEE5) SVGs that need dark ink on light paper cards */
  isLightMono?: boolean;
  /** True for light-colored authentic brand SVGs (React cyan, C slate) needing crisp edge contrast on cream */
  isSoftBrand?: boolean;
}

/**
 * Persists horizontal scroll offset across section revisits and in-app route transitions.
 */
let savedShowcaseScrollLeft = 0;

const SHOWCASE_STORAGE_KEY = 'ap_selected_work_scroll_x_v1';

function readPersistedScrollLeft(): number {
  if (savedShowcaseScrollLeft > 0) return savedShowcaseScrollLeft;
  try {
    const raw = window.sessionStorage.getItem(SHOWCASE_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writePersistedScrollLeft(value: number): void {
  savedShowcaseScrollLeft = Math.max(0, value);
  try {
    window.sessionStorage.setItem(SHOWCASE_STORAGE_KEY, String(Math.round(savedShowcaseScrollLeft)));
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

/**
 * Maps verified technologies to official local brand SVGs in /public/assets/brands/
 * while preserving original brand colours and ensuring contrast on cream and obsidian surfaces.
 */
export function getOfficialTechTagLogos(techName: string): TechLogoSpec[] {
  const normalized = techName.trim().toLowerCase();
  if (normalized === 'python') {
    return [{ src: '/assets/brands/python.svg', alt: 'Python' }];
  }
  if (normalized === 'esp32') {
    return [{ src: '/assets/brands/espressif.svg', alt: 'ESP32' }];
  }
  if (normalized === 'esp32/arduino' || normalized === 'esp32 / arduino') {
    return [
      { src: '/assets/brands/espressif.svg', alt: 'ESP32' },
      { src: '/assets/brands/arduino.svg', alt: 'Arduino' }
    ];
  }
  if (normalized === 'arduino' || normalized === 'arduino ide') {
    return [{ src: '/assets/brands/arduino.svg', alt: 'Arduino' }];
  }
  if (normalized === 'micropython') {
    return [{ src: '/assets/brands/micropython.svg', alt: 'MicroPython', isLightMono: true }];
  }
  if (normalized === 'c++' || normalized === 'embedded c++' || normalized === 'c++17') {
    return [{ src: '/assets/brands/cplusplus.svg', alt: 'C++' }];
  }
  if (normalized === 'embedded c/c++') {
    return [
      { src: '/assets/brands/c.svg', alt: 'C', isSoftBrand: true },
      { src: '/assets/brands/cplusplus.svg', alt: 'C++' }
    ];
  }
  if (normalized === 'react') {
    return [{ src: '/assets/brands/react.svg', alt: 'React', isSoftBrand: true }];
  }
  if (normalized === 'node.js') {
    return [{ src: '/assets/brands/nodejs.svg', alt: 'Node.js' }];
  }
  if (normalized === 'express') {
    return [{ src: '/assets/brands/express.svg', alt: 'Express', isLightMono: true }];
  }
  if (normalized === 'postgresql') {
    return [{ src: '/assets/brands/postgresql.svg', alt: 'PostgreSQL' }];
  }
  if (normalized === 'supabase') {
    return [{ src: '/assets/brands/supabase.svg', alt: 'Supabase' }];
  }
  if (normalized === 'pytorch') {
    return [{ src: '/assets/brands/pytorch.svg', alt: 'PyTorch' }];
  }
  if (normalized === 'tensorflow') {
    return [{ src: '/assets/brands/tensorflow.svg', alt: 'TensorFlow' }];
  }
  if (normalized === 'opencv') {
    return [{ src: '/assets/brands/opencv.svg', alt: 'OpenCV' }];
  }
  return [];
}

/**
 * Chronological 7-project list using strictly verified portfolio facts.
 * No fabricated metrics, hardware specs, patent grants, or stock photographs.
 */
export const ENGINEERING_PROJECTS: ShowcaseProject[] = [
  {
    id: 'aquasense',
    order: '01',
    title: 'AquaSense',
    semester: 'Semester 1',
    category: 'IoT & Embedded Systems',
    statusLabel: 'Completed',
    summary:
      'ESP32 water-level monitoring and overflow prevention system streaming live readings and threshold alerts to an Ubidots dashboard.',
    verifiedContext:
      'Built on ESP32 using the Arduino IDE with sensor calibration logic and configurable high and low threshold alerts for remote tank monitoring.',
    tech: ['ESP32', 'Embedded C++', 'Arduino IDE', 'Ubidots'],
    architectureStages: [
      {
        title: 'Level sensing',
        detail: 'Tank water-level sensor reading with hardware calibration logic.'
      },
      {
        title: 'Edge controller',
        detail: 'ESP32 firmware evaluating configurable high and low threshold alerts.'
      },
      {
        title: 'Cloud dashboard',
        detail: 'Live telemetry readings streamed to an Ubidots monitoring dashboard.'
      }
    ],
    implemented: [
      'ESP32-to-Ubidots telemetry pipeline',
      'Cloud monitoring dashboard for tank readings',
      'Configurable high and low water-level alerts',
      'Hardware sensor calibration routine'
    ],
    repoUrl: PROFILE.actualGithub,
    repoLabel: 'GitHub',
    imageSrc: aquasenseImg,
    imageWebp720: aquasenseWebp720,
    imageWebp1200: aquasenseWebp1200,
    imageAlt: 'AquaSense ESP32 water monitoring prototype'
  },
  {
    id: 'line-following-robot',
    order: '02',
    title: 'Line Following Robot',
    semester: 'Semester 1',
    category: 'Robotics',
    statusLabel: 'Completed',
    summary:
      'Arduino robot combining a dual infrared reflectance array for path tracking with ultrasonic sensing to stop safely before obstacles.',
    verifiedContext:
      'Closed-loop embedded C/C++ firmware fuses floor reflectance feedback with front ultrasonic distance checks to drive PWM differential motor control.',
    tech: ['Arduino', 'Embedded C/C++', 'IR Array', 'Ultrasonic'],
    architectureStages: [
      {
        title: 'Dual sensing',
        detail: 'Infrared reflectance array for track detection and front ultrasonic ranging.'
      },
      {
        title: 'Control logic',
        detail: 'Closed-loop embedded C/C++ steering and PWM differential motor control.'
      },
      {
        title: 'Obstacle stop',
        detail: 'Halts smoothly when clearance drops below the configured threshold.'
      }
    ],
    implemented: [
      'Dual-IR reflectance line tracking',
      'Front ultrasonic obstacle stop logic',
      'PWM differential motor control',
      'Closed-loop embedded C/C++ firmware'
    ],
    repoUrl: PROFILE.actualGithub,
    repoLabel: 'GitHub',
    artworkType: 'line-follower'
  },
  {
    id: 'smart-wardrobe',
    order: '03',
    title: 'Smart Wardrobe',
    semester: 'Semester 2',
    category: 'Innovation & Patent',
    statusLabel: 'Patent application filed (2026)',
    summary:
      'ESP32 and MicroPython prototype integrating RFID garment tracking, environmental sensing, and automated compartment state logic.',
    verifiedContext:
      'Documented as a 2026 patent application filing milestone. Combines RFID tag detection, ambient boundary sensing, and compartment indexing.',
    scopeNote:
      'This entry records a 2026 patent application filing only. It does not state that a patent has been granted; publication and examination follow formal patent office review.',
    tech: ['ESP32', 'MicroPython', 'RFID', 'Sensors'],
    architectureStages: [
      {
        title: 'Identification',
        detail: 'RFID garment tag UID detection paired with environmental boundary sensing.'
      },
      {
        title: 'State control',
        detail: 'ESP32 firmware managing compartment states in MicroPython.'
      },
      {
        title: 'Filing milestone',
        detail: 'System architecture documented as part of a 2026 patent application.'
      }
    ],
    implemented: [
      'RFID tag UID detection workflow',
      'Compartment state-machine logic',
      'ESP32 sensor and actuator integration',
      '2026 patent application documentation'
    ],
    repoUrl: PROFILE.actualGithub,
    repoLabel: 'GitHub',
    imageSrc: smartWardrobeImg,
    imageWebp720: smartWardrobeWebp720,
    imageWebp1200: smartWardrobeWebp1200,
    imageAlt: 'Smart Wardrobe ESP32 and RFID hardware prototype'
  },
  {
    id: 'plant-disease-detection',
    order: '04',
    title: 'Plant Disease Detection',
    semester: 'Semester 2',
    category: 'AI & Deep Learning',
    statusLabel: 'Completed',
    summary:
      'EfficientNet-B3 (260 × 260) transfer-learning pipeline trained across 54,306 PlantVillage images covering 38 crop-disease categories.',
    verifiedContext:
      'Built using a documented split of 37,993 training, 8,158 validation, and 8,155 test images with augmentation, class-imbalance analysis, and learning-rate scheduling.',
    scopeNote:
      'Unverified accuracy and latency figures are intentionally omitted; only verified dataset splits and the EfficientNet-B3 (260 × 260) architecture are listed.',
    tech: ['Python', 'EfficientNet-B3', 'Transfer Learning', 'Augmentation'],
    architectureStages: [
      {
        title: 'Dataset pipeline',
        detail: '260 × 260 RGB foliar images from 54,306 PlantVillage samples (38 classes).'
      },
      {
        title: 'Model training',
        detail: 'EfficientNet-B3 fine-tuning across 37,993 train, 8,158 val, and 8,155 test images.'
      },
      {
        title: 'Evaluation study',
        detail: 'Class-imbalance weighting, LR scheduling, and edge quantization review.'
      }
    ],
    implemented: [
      'EfficientNet-B3 (260 × 260) transfer-learning setup',
      '54,306 PlantVillage images across 38 categories',
      '37,993 / 8,158 / 8,155 train-val-test split',
      'Augmentation, class-imbalance analysis, and quantization study'
    ],
    repoUrl: PROFILE.actualGithub,
    repoLabel: 'GitHub',
    imageSrc: plantDiseaseImg,
    imageWebp720: plantDiseaseWebp720,
    imageWebp1200: plantDiseaseWebp1200,
    imageAlt: 'Plant Disease Detection computer vision research showcase'
  },
  {
    id: 'smart-radar-system',
    order: '05',
    title: 'Smart Radar System',
    semester: 'Semester 2',
    category: 'Embedded Systems',
    statusLabel: 'Completed',
    summary:
      'ESP32/Arduino prototype pairing an HC-SR04 ultrasonic sensor with a 180° servo sweep for directional obstacle detection.',
    verifiedContext:
      'Synchronizes servo stepping with ultrasonic time-of-flight echo measurements to produce angle-distance readings, proximity alerts, and serial status output.',
    tech: ['ESP32/Arduino', 'Embedded C++', 'HC-SR04', 'Servo Control'],
    architectureStages: [
      {
        title: 'Angular sweep',
        detail: 'PWM servo sweeps 0° to 180° carrying the HC-SR04 ultrasonic sensor.'
      },
      {
        title: 'Echo ranging',
        detail: 'Time-of-flight pulse timing converts echoes into angle-distance pairs.'
      },
      {
        title: 'Proximity alerts',
        detail: 'Threshold-based alerts reported over serial and telemetry status.'
      }
    ],
    implemented: [
      '180° servo-synchronized ultrasonic sweep',
      'Time-of-flight distance calculation',
      'Proximity threshold alert triggers',
      'Serial and telemetry status reporting'
    ],
    repoUrl: PROFILE.actualGithub,
    repoLabel: 'GitHub',
    imageSrc: radarRoboticsImg,
    imageWebp720: radarRoboticsWebp720,
    imageWebp1200: radarRoboticsWebp1200,
    imageAlt: 'Smart Radar System 180-degree ultrasonic scanning prototype'
  },
  {
    id: 'remote-weather-telemetry',
    order: '06',
    title: 'Remote Weather Telemetry System',
    semester: 'Semester 2',
    category: 'IoT & Telemetry',
    statusLabel: 'Completed',
    summary:
      'Embedded telemetry project capturing ambient environmental readings and relaying structured updates for remote monitoring.',
    verifiedContext:
      'Extends Semester 1 embedded telemetry work into environmental data capture, structured payload formatting, and remote readout review.',
    scopeNote:
      'The illustration represents the general system flow rather than field photography. Specific sensor model numbers and deployment benchmarks are omitted until documented.',
    tech: ['IoT', 'Embedded Systems', 'Sensors', 'Telemetry'],
    architectureStages: [
      {
        title: 'Sensor capture',
        detail: 'Ambient environmental readings collected at the embedded node.'
      },
      {
        title: 'Data formatting',
        detail: 'Microcontroller packages readings into structured payloads for transmission.'
      },
      {
        title: 'Remote monitoring',
        detail: 'Structured telemetry reviewed remotely across monitoring sessions.'
      }
    ],
    implemented: [
      'Environmental sensor data acquisition workflow',
      'Structured telemetry payload formatting',
      'Remote readout and monitoring pipeline'
    ],
    artworkType: 'weather-telemetry'
  },
  {
    id: 'project-pace',
    order: '07',
    title: 'Project PACE',
    semester: 'Ongoing',
    category: 'Full-Stack Platform',
    statusLabel: 'In Development',
    isWorkInProgress: true,
    summary:
      'Collaborative learning and coding productivity platform featuring activity tracking, consistency heatmaps, and platform telemetry.',
    verifiedContext:
      'Combines relational PostgreSQL modelling with authentication, daily activity logging, submission consistency heatmaps, and coding platform integrations.',
    scopeNote:
      'Project PACE is actively being built. Implemented features and upcoming capabilities are separated below.',
    tech: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Supabase'],
    architectureStages: [
      {
        title: 'Web client',
        detail: 'React and Vite workspace with activity logs and consistency heatmaps.'
      },
      {
        title: 'API & auth',
        detail: 'Node.js and Express routes paired with Supabase authentication.'
      },
      {
        title: 'Database',
        detail: 'Relational PostgreSQL schemas backing profiles and activity history.'
      }
    ],
    implemented: [
      'Authentication and database-backed user profiles (Supabase and PostgreSQL)',
      'Personalized daily learning activity tracking',
      'Interactive consistency and submission activity heatmaps',
      'Core coding platform telemetry integrations'
    ],
    inDevelopment: [
      'Peer comparison and competitive learning workflows',
      'Multi-user rankings and collaborative learning communities',
      'AI-assisted learning analytics and topic recommendations'
    ],
    repoUrl: PROFILE.actualGithub,
    repoLabel: 'GitHub',
    artworkType: 'pace'
  }
];

/* ==========================================================================
   QUIET, ART-DIRECTED EDITORIAL ILLUSTRATIONS (FOR PROJECTS WITHOUT PHOTOS)
   Zero blueprint grids, zero micro-labels, zero HUD chrome.
   ========================================================================== */

const LineFollowerArtwork: React.FC = () => (
  <div className="sw-artwork-panel" aria-hidden="true">
    <svg viewBox="0 0 420 280" className="sw-artwork-svg" preserveAspectRatio="xMidYMid slice">
      {/* Subtle warm radial depth */}
      <defs>
        <radialGradient id="sw-lfr-glow" cx="56%" cy="46%" r="55%">
          <stop offset="0%" stopColor="#ff4f2e" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#1b1915" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="420" height="280" fill="#1b1915" />
      <rect width="420" height="280" fill="url(#sw-lfr-glow)" />

      {/* Clean sweeping track curve */}
      <path
        d="M -16 218 C 96 218, 128 84, 240 84 C 318 84, 344 166, 438 166"
        stroke="#2f2c25"
        strokeWidth="22"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M -16 218 C 96 218, 128 84, 240 84 C 318 84, 344 166, 438 166"
        stroke="#ff4f2e"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Quiet ultrasonic range arc */}
      <path
        d="M 244 84 L 328 46 A 92 92 0 0 1 328 122 Z"
        fill="rgba(255, 79, 46, 0.14)"
        stroke="rgba(255, 103, 70, 0.45)"
        strokeWidth="1"
      />

      {/* Minimalist obstacle block */}
      <rect x="334" y="64" width="28" height="40" rx="6" fill="#2a2620" stroke="#f3eee5" strokeOpacity="0.28" strokeWidth="1.25" />

      {/* Clean overhead robot silhouette */}
      <g transform="translate(206, 56)">
        <rect x="8" y="-6" width="16" height="6" rx="2.5" fill="#ff4f2e" />
        <rect x="32" y="-6" width="16" height="6" rx="2.5" fill="#ff4f2e" />
        <rect x="8" y="56" width="16" height="6" rx="2.5" fill="#ff4f2e" />
        <rect x="32" y="56" width="16" height="6" rx="2.5" fill="#ff4f2e" />
        <rect width="56" height="56" rx="12" fill="#f3eee5" />
        <circle cx="42" cy="28" r="5" fill="#ff4f2e" />
        <line x1="14" y1="20" x2="14" y2="36" stroke="#171511" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.28" />
        <line x1="23" y1="16" x2="23" y2="40" stroke="#171511" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.16" />
      </g>
    </svg>
  </div>
);

const WeatherTelemetryArtwork: React.FC = () => (
  <div className="sw-artwork-panel" aria-hidden="true">
    <svg viewBox="0 0 420 280" className="sw-artwork-svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="sw-wth-glow" cx="50%" cy="54%" r="58%">
          <stop offset="0%" stopColor="#ff4f2e" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#1b1915" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="420" height="280" fill="#1b1915" />
      <rect width="420" height="280" fill="url(#sw-wth-glow)" />

      {/* Quiet concentric radio wave rings */}
      <circle cx="210" cy="148" r="46" fill="none" stroke="#f3eee5" strokeOpacity="0.12" strokeWidth="1" />
      <circle cx="210" cy="148" r="82" fill="none" stroke="#f3eee5" strokeOpacity="0.09" strokeWidth="1" />
      <circle cx="210" cy="148" r="118" fill="none" stroke="#f3eee5" strokeOpacity="0.06" strokeWidth="1" />

      {/* Minimal atmospheric waveform */}
      <path
        d="M -10 176 C 48 176, 68 134, 122 140 C 170 146, 182 104, 232 114 C 282 124, 304 164, 356 150 C 390 140, 408 122, 434 126"
        fill="none"
        stroke="#ff4f2e"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M -10 198 C 60 194, 92 162, 148 168 C 202 174, 224 142, 282 152 C 334 160, 368 184, 434 176"
        fill="none"
        stroke="#f3eee5"
        strokeOpacity="0.28"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Quiet central telemetry beacon dot */}
      <circle cx="210" cy="148" r="9" fill="#f3eee5" />
      <circle cx="210" cy="148" r="4" fill="#ff4f2e" />

      {/* Three minimal data anchor points along the curve */}
      <circle cx="122" cy="140" r="3.5" fill="#f3eee5" fillOpacity="0.72" />
      <circle cx="232" cy="114" r="4" fill="#ff4f2e" />
      <circle cx="356" cy="150" r="3.5" fill="#f3eee5" fillOpacity="0.72" />
    </svg>
  </div>
);

const ProjectPaceArtwork: React.FC = () => (
  <div className="sw-artwork-panel" aria-hidden="true">
    <svg viewBox="0 0 420 280" className="sw-artwork-svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="sw-pace-glow" cx="62%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#ff4f2e" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#181612" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="420" height="280" fill="#181612" />
      <rect width="420" height="280" fill="url(#sw-pace-glow)" />

      {/* Clean typographic PACE wordmark */}
      <text
        x="48"
        y="96"
        fill="#f3eee5"
        fontSize="52"
        fontWeight="800"
        letterSpacing="-2"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        PACE
      </text>
      <circle cx="198" cy="88" r="5" fill="#ff4f2e" />

      {/* Quiet minimal contribution heatmap composition inspired by PACE activity tracking */}
      <g transform="translate(48, 128)">
        {[0, 1, 2, 3, 4].map((row) =>
          [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((col) => {
            const seed = (row * 13 + col * 7) % 11;
            const fill =
              seed === 0 || seed === 4
                ? '#ff4f2e'
                : seed === 2 || seed === 7
                  ? '#f3eee5'
                  : '#302c25';
            const opacity =
              fill === '#ff4f2e'
                ? seed === 0
                  ? 0.92
                  : 0.45
                : fill === '#f3eee5'
                  ? seed === 2
                    ? 0.34
                    : 0.16
                  : 0.85;
            return (
              <rect
                key={`${row}-${col}`}
                x={col * 27}
                y={row * 21}
                width="20"
                height="14"
                rx="3.5"
                fill={fill}
                fillOpacity={opacity}
              />
            );
          })
        )}
      </g>
    </svg>
  </div>
);

const ProjectMedia: React.FC<{ project: ShowcaseProject; className?: string }> = ({
  project,
  className = ''
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  if (project.imageSrc && !imageFailed) {
    return (
      <picture className="block w-full h-full">
        {project.imageWebp720 && project.imageWebp1200 && (
          <source
            type="image/webp"
            srcSet={`${project.imageWebp720} 720w, ${project.imageWebp1200} 1200w`}
            sizes="(max-width: 767px) 88vw, (max-width: 1279px) 54vw, 620px"
          />
        )}
        <img
          src={project.imageSrc}
          alt={project.imageAlt || project.title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className={`sw-project-img ${className}`}
        />
      </picture>
    );
  }

  if (project.artworkType === 'line-follower') {
    return <LineFollowerArtwork />;
  }
  if (project.artworkType === 'weather-telemetry') {
    return <WeatherTelemetryArtwork />;
  }
  if (project.artworkType === 'pace') {
    return <ProjectPaceArtwork />;
  }

  return (
    <div className="sw-artwork-panel sw-artwork-fallback" aria-hidden="true">
      <span className="sw-fallback-title">{project.title}</span>
    </div>
  );
};

interface ExpansionOrigin {
  cardRect: DOMRect;
  mediaRect: DOMRect;
}

export const HorizontalProjectsShowcase: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const indexStripRef = useRef<HTMLDivElement | null>(null);
  const indexBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const mediaInnerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const velocityBlurRef = useRef<SVGFEGaussianBlurElement | null>(null);
  const entranceBlurRef = useRef<SVGFEGaussianBlurElement | null>(null);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const activeIndexRef = useRef<number>(0);
  const [canScrollPrev, setCanScrollPrev] = useState<boolean>(false);
  const [canScrollNext, setCanScrollNext] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Modal & shared-element FLIP expansion state
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [expansionOrigin, setExpansionOrigin] = useState<ExpansionOrigin | null>(null);
  const modalScrimRef = useRef<HTMLDivElement | null>(null);
  const modalSheetRef = useRef<HTMLDivElement | null>(null);
  const modalMediaRef = useRef<HTMLDivElement | null>(null);
  const modalBodyRef = useRef<HTMLDivElement | null>(null);
  const modalCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedTriggerRef = useRef<HTMLElement | null>(null);
  const isClosingModalRef = useRef<boolean>(false);

  // Momentum physics refs (zero React re-renders per frame)
  const targetScrollRef = useRef<number>(0);
  const currentScrollRef = useRef<number>(0);
  const isWheelAnimatingRef = useRef<boolean>(false);
  const lastFrameTimeRef = useRef<number>(0);
  const lastScrollPosRef = useRef<number>(0);
  const lastScrollTimeRef = useRef<number>(0);
  const smoothedBlurRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const blurDecayTimerRef = useRef<number | null>(null);
  const hasEnteredRef = useRef<boolean>(false);

  const totalCount = ENGINEERING_PROJECTS.length;
  const selectedProject = selectedProjectId
    ? ENGINEERING_PROJECTS.find((p) => p.id === selectedProjectId) || null
    : null;

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const applyMotionBlur = useCallback((blurPx: number) => {
    const prim = velocityBlurRef.current;
    const viewport = viewportRef.current;
    if (!prim || !viewport) return;
    const clamped = blurPx < 0.14 ? 0 : Math.min(2.0, blurPx);
    if (clamped === 0) {
      prim.setAttribute('stdDeviation', '0 0');
      viewport.classList.remove('has-velocity-blur');
    } else {
      prim.setAttribute('stdDeviation', `${clamped.toFixed(2)} 0`);
      viewport.classList.add('has-velocity-blur');
    }
  }, []);

  /**
   * Computes normalized progress, parallax image shifts, subtle focus depth,
   * boundary arrow states, active project counter (boundary-exact), and persists horizontal scroll offset.
   */
  const syncVisualMetrics = useCallback(
    (scrollPos: number, velocityPxPerSec: number) => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!viewport || !track) return;

      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      const clampedScroll = Math.max(0, Math.min(maxScroll, scrollPos));
      const progress = maxScroll > 0 ? clampedScroll / maxScroll : 0;

      if (progressBarRef.current) {
        const minFill = 1 / totalCount;
        const scaled = minFill + progress * (1 - minFill);
        progressBarRef.current.style.transform = `scaleX(${Math.min(1, scaled).toFixed(4)})`;
      }

      setCanScrollPrev((prev) => {
        const next = clampedScroll > 2;
        return prev === next ? prev : next;
      });
      setCanScrollNext((prev) => {
        const next = maxScroll > 2 && clampedScroll < maxScroll - 2;
        return prev === next ? prev : next;
      });

      writePersistedScrollLeft(clampedScroll);

      const vpRect = viewport.getBoundingClientRect();
      const vpCenter = vpRect.left + vpRect.width * 0.42;
      const normDenom = Math.max(320, vpRect.width * 0.75);
      const reduceMotion = prefersReducedMotion();

      let closestIdx = activeIndexRef.current;

      if (clampedScroll <= 2) {
        closestIdx = 0;
      } else if (maxScroll > 2 && clampedScroll >= maxScroll - 2) {
        closestIdx = totalCount - 1;
      } else {
        let closestDist = Infinity;
        for (let i = 0; i < totalCount; i++) {
          const card = cardRefs.current[i];
          if (!card) continue;
          const cRect = card.getBoundingClientRect();
          const cCenter = cRect.left + cRect.width * 0.5;
          const dist = Math.abs(cCenter - vpCenter);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = i;
          }
        }
      }

      for (let i = 0; i < totalCount; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;
        const cRect = card.getBoundingClientRect();
        const cCenter = cRect.left + cRect.width * 0.5;

        if (!reduceMotion) {
          const offsetNorm = Math.max(-1.2, Math.min(1.2, (cCenter - vpCenter) / normDenom));
          const focusProximity = 1 - Math.min(1, Math.abs(offsetNorm));
          const mediaInner = mediaInnerRefs.current[i];
          if (mediaInner) {
            const parallaxX = offsetNorm * -12;
            const mediaScale = 1.1 + focusProximity * 0.02;
            mediaInner.style.transform = `translate3d(${parallaxX.toFixed(2)}px, 0, 0) scale(${mediaScale.toFixed(3)})`;
          }
          const depthOpacity = 0.88 + focusProximity * 0.12;
          card.style.setProperty('--card-depth-opacity', depthOpacity.toFixed(3));
        } else {
          card.style.setProperty('--card-depth-opacity', '1');
        }
      }

      if (closestIdx !== activeIndexRef.current) {
        activeIndexRef.current = closestIdx;
        setActiveIndex(closestIdx);
      }

      if (!reduceMotion) {
        const absVel = Math.abs(velocityPxPerSec);
        const targetBlur = absVel > 460 ? Math.min(1.85, (absVel - 460) / 1200) : 0;
        smoothedBlurRef.current += (targetBlur - smoothedBlurRef.current) * 0.28;
        applyMotionBlur(smoothedBlurRef.current);
      } else {
        applyMotionBlur(0);
      }
    },
    [applyMotionBlur, totalCount]
  );

  // Keep the active project tab horizontally visible inside the index strip without scrolling the page vertically
  useEffect(() => {
    const strip = indexStripRef.current;
    const btn = indexBtnRefs.current[activeIndex];
    if (!strip || !btn) return;
    if (strip.scrollWidth <= strip.clientWidth) return;

    const targetLeft = btn.offsetLeft - strip.clientWidth / 2 + btn.offsetWidth / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth'
    });
  }, [activeIndex]);

  const stopMomentumLoop = useCallback(() => {
    isWheelAnimatingRef.current = false;
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const stepMomentum = useCallback(
    (now: number) => {
      const viewport = viewportRef.current;
      if (!viewport || !isWheelAnimatingRef.current) {
        rafIdRef.current = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastFrameTimeRef.current) / 1000));
      lastFrameTimeRef.current = now;

      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      targetScrollRef.current = Math.max(0, Math.min(maxScroll, targetScrollRef.current));

      // Frame-rate independent exponential damping (60Hz / 120Hz / 144Hz consistent)
      const damping = 1 - Math.exp(-11.5 * dt);
      const prev = currentScrollRef.current;
      const next = prev + (targetScrollRef.current - prev) * damping;
      const velocity = (next - prev) / dt;

      currentScrollRef.current = next;
      viewport.scrollLeft = next;
      syncVisualMetrics(next, velocity);

      const remaining = Math.abs(targetScrollRef.current - next);
      if (remaining > 0.35 || smoothedBlurRef.current > 0.14) {
        rafIdRef.current = window.requestAnimationFrame(stepMomentum);
      } else {
        currentScrollRef.current = targetScrollRef.current;
        viewport.scrollLeft = targetScrollRef.current;
        smoothedBlurRef.current = 0;
        applyMotionBlur(0);
        syncVisualMetrics(targetScrollRef.current, 0);
        isWheelAnimatingRef.current = false;
        rafIdRef.current = null;
      }
    },
    [applyMotionBlur, syncVisualMetrics]
  );

  const ensureMomentumLoop = useCallback(() => {
    if (isWheelAnimatingRef.current) return;
    isWheelAnimatingRef.current = true;
    lastFrameTimeRef.current = performance.now();
    rafIdRef.current = window.requestAnimationFrame(stepMomentum);
  }, [stepMomentum]);

  // Restore saved horizontal scroll position on mount and sync metrics on resize
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const restored = readPersistedScrollLeft();
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const initial = Math.min(restored, maxScroll);
    viewport.scrollLeft = initial;
    currentScrollRef.current = initial;
    targetScrollRef.current = initial;
    lastScrollPosRef.current = initial;
    lastScrollTimeRef.current = performance.now();
    syncVisualMetrics(initial, 0);

    const onResize = () => {
      const nextMax = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      const clamped = Math.min(viewport.scrollLeft, nextMax);
      targetScrollRef.current = clamped;
      currentScrollRef.current = clamped;
      syncVisualMetrics(clamped, 0);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      stopMomentumLoop();
      if (blurDecayTimerRef.current !== null) {
        window.clearTimeout(blurDecayTimerRef.current);
      }
    };
  }, [stopMomentumLoop, syncVisualMetrics]);

  // Hover-scoped horizontal wheel capture ONLY over the cards viewport, releasing at both boundaries
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleWheel = (e: WheelEvent) => {
      if (selectedProjectId) return;
      if (e.ctrlKey) return;

      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      if (maxScroll <= 1) return;

      let deltaX = e.deltaX;
      let deltaY = e.deltaY;
      if (e.deltaMode === 1) {
        deltaX *= 24;
        deltaY *= 28;
      } else if (e.deltaMode === 2) {
        deltaX *= viewport.clientWidth * 0.8;
        deltaY *= viewport.clientHeight * 0.8;
      }

      // Preserve native horizontal trackpad gestures
      if (Math.abs(deltaX) >= Math.abs(deltaY)) {
        stopMomentumLoop();
        targetScrollRef.current = viewport.scrollLeft;
        currentScrollRef.current = viewport.scrollLeft;
        return;
      }

      const boundaryEpsilon = 2;
      const effectiveBase = isWheelAnimatingRef.current
        ? targetScrollRef.current
        : viewport.scrollLeft;

      const atStart = effectiveBase <= boundaryEpsilon && viewport.scrollLeft <= boundaryEpsilon;
      const atEnd =
        effectiveBase >= maxScroll - boundaryEpsilon &&
        viewport.scrollLeft >= maxScroll - boundaryEpsilon;

      // Release vertical scrolling immediately at either horizontal boundary
      if ((deltaY < 0 && atStart) || (deltaY > 0 && atEnd)) {
        return;
      }

      e.preventDefault();

      if (prefersReducedMotion()) {
        viewport.scrollLeft = Math.max(0, Math.min(maxScroll, viewport.scrollLeft + deltaY));
        return;
      }

      if (!isWheelAnimatingRef.current) {
        currentScrollRef.current = viewport.scrollLeft;
        targetScrollRef.current = viewport.scrollLeft;
      }

      targetScrollRef.current = Math.max(
        0,
        Math.min(maxScroll, targetScrollRef.current + deltaY * 1.12)
      );
      ensureMomentumLoop();
    };

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      viewport.removeEventListener('wheel', handleWheel);
    };
  }, [ensureMomentumLoop, selectedProjectId, stopMomentumLoop]);

  // Native scroll handler (trackpad inertia, mobile touch swipe, keyboard)
  const handleNativeScroll = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport || isWheelAnimatingRef.current) return;

    const now = performance.now();
    const pos = viewport.scrollLeft;
    const dt = Math.max(0.008, (now - lastScrollTimeRef.current) / 1000);
    const velocity = (pos - lastScrollPosRef.current) / dt;

    lastScrollPosRef.current = pos;
    lastScrollTimeRef.current = now;
    currentScrollRef.current = pos;
    targetScrollRef.current = pos;

    syncVisualMetrics(pos, velocity);

    if (blurDecayTimerRef.current !== null) {
      window.clearTimeout(blurDecayTimerRef.current);
    }
    blurDecayTimerRef.current = window.setTimeout(() => {
      smoothedBlurRef.current = 0;
      applyMotionBlur(0);
    }, 85);
  }, [applyMotionBlur, syncVisualMetrics]);

  // One-time staggered entrance with subtle directional Gaussian blur-to-focus
  useEffect(() => {
    const section = sectionRef.current;
    const header = headerRef.current;
    if (!section || !header) return;

    const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
    if (prefersReducedMotion()) {
      hasEnteredRef.current = true;
      return;
    }

    const blurPrim = entranceBlurRef.current;
    const blurState = { x: 5.5 };

    gsap.set(header, { opacity: 0, y: 16 });
    gsap.set(cards.slice(0, 4), { opacity: 0, x: 36 });

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasEnteredRef.current) return;
        hasEnteredRef.current = true;
        observer.disconnect();

        const visibleCards = cards.slice(0, 4);
        const tl = gsap.timeline({
          onComplete: () => {
            if (blurPrim) blurPrim.setAttribute('stdDeviation', '0 0');
            visibleCards.forEach((el) => {
              el.style.filter = '';
            });
            syncVisualMetrics(viewportRef.current?.scrollLeft ?? 0, 0);
          }
        });

        tl.to(header, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 0);

        visibleCards.forEach((el) => {
          el.style.filter = 'url(#sw-entrance-blur)';
        });

        tl.to(
          blurState,
          {
            x: 0,
            duration: 0.68,
            ease: 'power3.out',
            onUpdate: () => {
              if (!blurPrim) return;
              if (blurState.x <= 0.14) {
                blurPrim.setAttribute('stdDeviation', '0 0');
                visibleCards.forEach((el) => {
                  el.style.filter = 'none';
                });
              } else {
                blurPrim.setAttribute('stdDeviation', `${blurState.x.toFixed(2)} 0`);
              }
            }
          },
          0.08
        ).to(
          visibleCards,
          {
            opacity: 1,
            x: 0,
            duration: 0.74,
            stagger: 0.075,
            ease: 'power3.out',
            clearProps: 'transform'
          },
          0.08
        );
      },
      { threshold: 0.1 }
    );

    observer.observe(section);
    return () => {
      observer.disconnect();
    };
  }, [syncVisualMetrics]);

  // Desktop mouse grab-to-scroll with safe global pointerup cleanup
  const dragStateRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false });

  const endPointerDrag = useCallback(() => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 0);
  }, []);

  useEffect(() => {
    window.addEventListener('pointerup', endPointerDrag);
    window.addEventListener('pointercancel', endPointerDrag);
    return () => {
      window.removeEventListener('pointerup', endPointerDrag);
      window.removeEventListener('pointercancel', endPointerDrag);
    };
  }, [endPointerDrag]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;

    const viewport = viewportRef.current;
    if (!viewport) return;

    stopMomentumLoop();
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScroll: viewport.scrollLeft,
      moved: false
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 5) {
      dragStateRef.current.moved = true;
    }
    viewport.scrollLeft = dragStateRef.current.startScroll - dx;
  };

  const getTrackGap = () => {
    const track = trackRef.current;
    if (!track) return 24;
    const styles = window.getComputedStyle(track);
    const parsed = parseFloat(styles.columnGap || styles.gap || '24');
    return Number.isFinite(parsed) ? parsed : 24;
  };

  const scrollByStep = useCallback(
    (direction: -1 | 1) => {
      const viewport = viewportRef.current;
      if (!viewport) return;

      const firstCard = cardRefs.current[0];
      const gap = getTrackGap();
      const stride = firstCard ? firstCard.offsetWidth + gap : 480;
      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);

      if (prefersReducedMotion()) {
        viewport.scrollBy({ left: direction * stride, behavior: 'auto' });
        return;
      }

      if (!isWheelAnimatingRef.current) {
        currentScrollRef.current = viewport.scrollLeft;
        targetScrollRef.current = viewport.scrollLeft;
      }
      targetScrollRef.current = Math.max(
        0,
        Math.min(maxScroll, targetScrollRef.current + direction * stride)
      );
      ensureMomentumLoop();
    },
    [ensureMomentumLoop]
  );

  const scrollToProject = useCallback(
    (idx: number) => {
      const viewport = viewportRef.current;
      const card = cardRefs.current[idx];
      if (!viewport || !card) return;

      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      const trackPaddingLeft = parseFloat(
        window.getComputedStyle(trackRef.current || viewport).paddingLeft || '0'
      );
      const targetX =
        idx === totalCount - 1
          ? maxScroll
          : Math.max(0, Math.min(maxScroll, card.offsetLeft - trackPaddingLeft));

      if (prefersReducedMotion()) {
        viewport.scrollLeft = targetX;
        return;
      }

      if (!isWheelAnimatingRef.current) {
        currentScrollRef.current = viewport.scrollLeft;
      }
      targetScrollRef.current = targetX;
      ensureMomentumLoop();
    },
    [ensureMomentumLoop, totalCount]
  );

  const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollByStep(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollByStep(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      scrollToProject(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      scrollToProject(totalCount - 1);
    }
  };

  // Shared-element expansion trigger
  const openProjectDetails = useCallback(
    (project: ShowcaseProject, idx: number, triggerEl?: HTMLElement | null) => {
      if (dragStateRef.current.moved) return;
      stopMomentumLoop();
      applyMotionBlur(0);

      const card = cardRefs.current[idx];
      const media = card?.querySelector<HTMLElement>('.sw-card-media');
      lastFocusedTriggerRef.current = triggerEl || card || null;

      if (card && media && !prefersReducedMotion()) {
        const cardRect = card.getBoundingClientRect();
        const isVisible =
          cardRect.right > 0 && cardRect.left < window.innerWidth && cardRect.width > 0;
        if (isVisible) {
          setExpansionOrigin({
            cardRect,
            mediaRect: media.getBoundingClientRect()
          });
        } else {
          setExpansionOrigin(null);
        }
      } else {
        setExpansionOrigin(null);
      }

      isClosingModalRef.current = false;
      setSelectedProjectId(project.id);
    },
    [applyMotionBlur, stopMomentumLoop]
  );

  const closeProjectDetails = useCallback(() => {
    if (!selectedProjectId || isClosingModalRef.current) return;
    isClosingModalRef.current = true;

    const sheet = modalSheetRef.current;
    const scrim = modalScrimRef.current;
    const body = modalBodyRef.current;

    const finalizeClose = () => {
      setSelectedProjectId(null);
      setExpansionOrigin(null);
      isClosingModalRef.current = false;
      window.setTimeout(() => {
        lastFocusedTriggerRef.current?.focus({ preventScroll: true });
      }, 20);
    };

    if (!sheet || !scrim || prefersReducedMotion()) {
      finalizeClose();
      return;
    }

    const idx = ENGINEERING_PROJECTS.findIndex((p) => p.id === selectedProjectId);
    const originCard = idx >= 0 ? cardRefs.current[idx] : null;
    const originRect = originCard?.getBoundingClientRect();
    const sheetRect = sheet.getBoundingClientRect();
    const originVisible =
      originRect &&
      originRect.width > 0 &&
      originRect.right > 0 &&
      originRect.left < window.innerWidth;

    const tl = gsap.timeline({ onComplete: finalizeClose });

    if (body) {
      tl.to(body, { opacity: 0, y: 10, duration: 0.16, ease: 'power2.in' }, 0);
    }

    if (originVisible && originRect) {
      const dx = originRect.left + originRect.width / 2 - (sheetRect.left + sheetRect.width / 2);
      const dy = originRect.top + originRect.height / 2 - (sheetRect.top + sheetRect.height / 2);
      const sx = Math.max(0.32, originRect.width / sheetRect.width);
      const sy = Math.max(0.32, originRect.height / sheetRect.height);

      tl.to(
        sheet,
        {
          x: dx,
          y: dy,
          scaleX: sx,
          scaleY: sy,
          opacity: 0,
          duration: 0.34,
          ease: 'power3.inOut'
        },
        0.02
      );
    } else {
      tl.to(sheet, { opacity: 0, y: 20, scale: 0.96, duration: 0.24, ease: 'power2.in' }, 0);
    }

    tl.to(scrim, { opacity: 0, duration: 0.28, ease: 'power2.out' }, 0.06);
  }, [selectedProjectId]);

  useLayoutEffect(() => {
    if (!selectedProjectId) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeProjectDetails();
        return;
      }

      if (e.key === 'Tab' && modalSheetRef.current) {
        const focusable = Array.from(
          modalSheetRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (
          e.shiftKey &&
          (document.activeElement === first || !modalSheetRef.current.contains(document.activeElement))
        ) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const sheet = modalSheetRef.current;
    const scrim = modalScrimRef.current;
    const heroMedia = modalMediaRef.current;
    const body = modalBodyRef.current;

    if (sheet && scrim && !prefersReducedMotion()) {
      const sheetRect = sheet.getBoundingClientRect();

      gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.26, ease: 'power2.out' });

      if (expansionOrigin) {
        const { cardRect, mediaRect } = expansionOrigin;
        const dx = cardRect.left + cardRect.width / 2 - (sheetRect.left + sheetRect.width / 2);
        const dy = cardRect.top + cardRect.height / 2 - (sheetRect.top + sheetRect.height / 2);
        const sx = Math.max(0.32, cardRect.width / sheetRect.width);
        const sy = Math.max(0.32, cardRect.height / sheetRect.height);

        gsap.fromTo(
          sheet,
          { x: dx, y: dy, scaleX: sx, scaleY: sy, opacity: 0.88 },
          {
            x: 0,
            y: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            duration: 0.44,
            ease: 'power3.out',
            clearProps: 'transform'
          }
        );

        if (heroMedia && mediaRect.width > 0) {
          gsap.fromTo(
            heroMedia,
            { scale: 1.05, opacity: 0.94 },
            { scale: 1, opacity: 1, duration: 0.46, ease: 'power3.out', clearProps: 'transform' }
          );
        }
      } else {
        gsap.fromTo(
          sheet,
          { opacity: 0, y: 22, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: 'power3.out', clearProps: 'transform' }
        );
      }

      if (body) {
        const blocks = body.querySelectorAll<HTMLElement>('.sw-modal-reveal');
        gsap.fromTo(
          blocks,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.36,
            stagger: 0.045,
            delay: 0.12,
            ease: 'power3.out',
            clearProps: 'transform'
          }
        );
      }
    }

    const focusTimer = window.setTimeout(() => {
      modalCloseBtnRef.current?.focus({ preventScroll: true });
    }, 60);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeProjectDetails, expansionOrigin, selectedProjectId]);

  const renderTechStack = (techList: string[], onDarkSurface = false) =>
    techList.map((techName) => {
      const logos = getOfficialTechTagLogos(techName);
      return (
        <span key={techName} className="sw-stack-item">
          {logos.length > 0 && (
            <span className="sw-stack-logos" aria-hidden="true">
              {logos.map((logo) => (
                <img
                  key={logo.src}
                  src={logo.src}
                  alt={logo.alt}
                  width={15}
                  height={15}
                  loading="lazy"
                  decoding="async"
                  className={`sw-stack-logo-img ${
                    !onDarkSurface && logo.isLightMono ? 'is-dark-ink' : ''
                  } ${!onDarkSurface && logo.isSoftBrand ? 'is-soft-brand' : ''}`}
                />
              ))}
            </span>
          )}
          <span>{techName}</span>
        </span>
      );
    });

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="work-section sw-showcase-section"
      aria-label="Selected Work"
    >
      {/* Lightweight horizontal directional SVG motion-blur filters */}
      <svg
        className="sw-svg-filters"
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter id="sw-entrance-blur" x="-12%" y="-10%" width="124%" height="120%">
            <feGaussianBlur ref={entranceBlurRef} in="SourceGraphic" stdDeviation="0 0" />
          </filter>
          <filter id="sw-velocity-blur" x="-12%" y="-10%" width="124%" height="120%">
            <feGaussianBlur ref={velocityBlurRef} in="SourceGraphic" stdDeviation="0 0" />
          </filter>
        </defs>
      </svg>

      {/* Editorial Header & Controls — outside the wheel-capture zone so normal vertical scrolling works here */}
      <div ref={headerRef} className="sw-showcase-header">
        <div className="sw-header-top">
          <div>
            <h2 className="display !mb-0">
              Selected <em>work.</em>
            </h2>
            <p className="sw-header-sub">
              Seven projects built from Semester 1 foundations through ongoing full-stack development.
            </p>
          </div>

          <div className="sw-header-controls">
            <div className="sw-counter" aria-live="polite">
              <span className="sw-counter-current">
                {String(activeIndex + 1).padStart(2, '0')}
              </span>
              <span className="sw-counter-slash">/</span>
              <span className="sw-counter-total">{String(totalCount).padStart(2, '0')}</span>
            </div>

            <div className="sw-nav-arrows">
              <button
                type="button"
                onClick={() => scrollByStep(-1)}
                disabled={!canScrollPrev}
                className="hz-arrow-btn"
                aria-label="Previous project"
              >
                <ArrowLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => scrollByStep(1)}
                disabled={!canScrollNext}
                className="hz-arrow-btn"
                aria-label="Next project"
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Continuous Progress Rail & Clean Sans-Serif Project Tabs */}
        <div className="sw-progress-group">
          <div className="sw-progress-rail" aria-hidden="true">
            <div
              ref={progressBarRef}
              className="sw-progress-fill"
              style={{ transform: `scaleX(${1 / totalCount})` }}
            />
          </div>

          <div
            ref={indexStripRef}
            className="sw-index-strip"
            role="tablist"
            aria-label="Jump to project"
          >
            {ENGINEERING_PROJECTS.map((proj, idx) => (
              <button
                key={proj.id}
                ref={(el) => {
                  indexBtnRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={activeIndex === idx}
                onClick={() => scrollToProject(idx)}
                className={`sw-index-btn ${activeIndex === idx ? 'is-active' : ''}`}
              >
                <span className="sw-index-num">{proj.order}</span>
                <span className="sw-index-name">{proj.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable Cards Viewport — wheel capture activates ONLY over this region */}
      <div
        ref={viewportRef}
        onScroll={handleNativeScroll}
        onKeyDown={handleTrackKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        tabIndex={0}
        role="region"
        aria-label="Selected work gallery"
        className={`sw-showcase-viewport ${isDragging ? 'is-dragging' : ''}`}
      >
        <div ref={trackRef} className="sw-showcase-track">
          {ENGINEERING_PROJECTS.map((project, idx) => {
            const isCurrent = activeIndex === idx;
            return (
              <article
                key={project.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => openProjectDetails(project, idx)}
                className={`sw-card ${isCurrent ? 'is-current' : ''} ${
                  project.isWorkInProgress ? 'is-wip' : ''
                }`}
              >
                <div className="sw-card-media">
                  <div
                    ref={(el) => {
                      mediaInnerRefs.current[idx] = el;
                    }}
                    className="sw-card-media-inner"
                  >
                    <ProjectMedia project={project} />
                  </div>
                </div>

                <div className="sw-card-body">
                  <div className="sw-card-head">
                    <div className="sw-card-meta">
                      <span>{project.semester}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.category}</span>
                      {project.isWorkInProgress && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="sw-wip-indicator">In Development</span>
                        </>
                      )}
                    </div>

                    <h3 className="sw-card-title">{project.title}</h3>
                    <p className="sw-card-summary">{project.summary}</p>
                  </div>

                  <div className="sw-card-foot">
                    <div className="sw-card-stack">
                      {renderTechStack(project.tech, false)}
                    </div>

                    <div className="sw-card-actions" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={(e) => openProjectDetails(project, idx, e.currentTarget)}
                        className="sw-inspect-btn"
                      >
                        <span>View Project</span>
                        <ArrowUpRight size={15} />
                      </button>

                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="sw-repo-link"
                        >
                          <img
                            src="/assets/brands/github.svg"
                            alt=""
                            width={14}
                            height={14}
                            loading="lazy"
                            decoding="async"
                            className="sw-repo-icon is-dark-ink"
                          />
                          <span>{project.repoLabel || 'GitHub'}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Shared-Element Project Detail Dialog */}
      {selectedProject &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={modalScrimRef}
            className="sw-modal-scrim"
            onClick={closeProjectDetails}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sw-modal-title"
          >
            <div
              ref={modalSheetRef}
              className="sw-modal-sheet"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sw-modal-topbar">
                <div className="sw-modal-kicker">
                  <span>{selectedProject.semester}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedProject.category}</span>
                  {selectedProject.isWorkInProgress ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="sw-modal-wip">In Development</span>
                    </>
                  ) : selectedProject.statusLabel !== 'Completed' ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{selectedProject.statusLabel}</span>
                    </>
                  ) : null}
                </div>

                <button
                  ref={modalCloseBtnRef}
                  type="button"
                  onClick={closeProjectDetails}
                  className="sw-modal-close"
                  aria-label="Close project details"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="sw-modal-scroll">
                <div ref={modalMediaRef} className="sw-modal-hero-media">
                  <ProjectMedia project={selectedProject} />
                </div>

                <div ref={modalBodyRef} className="sw-modal-content">
                  <div className="sw-modal-reveal sw-modal-heading-block">
                    <h3 id="sw-modal-title" className="sw-modal-title">
                      {selectedProject.title}
                    </h3>
                    <p className="sw-modal-lead">{selectedProject.verifiedContext}</p>
                  </div>

                  {/* How It Works */}
                  <div className="sw-modal-reveal sw-modal-stages">
                    {selectedProject.architectureStages.map((stage) => (
                      <div key={stage.title} className="sw-modal-stage-card">
                        <div className="sw-modal-stage-title">{stage.title}</div>
                        <p className="sw-modal-stage-detail">{stage.detail}</p>
                      </div>
                    ))}
                  </div>

                  {/* Verified Details & Optional In-Development Roadmap */}
                  <div className="sw-modal-reveal sw-modal-grid">
                    <div>
                      <h4 className="sw-modal-section-label">Key Capabilities</h4>
                      <ul className="sw-modal-list">
                        {selectedProject.implemented.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      {selectedProject.inDevelopment && selectedProject.inDevelopment.length > 0 ? (
                        <>
                          <h4 className="sw-modal-section-label">Upcoming Roadmap</h4>
                          <ul className="sw-modal-list is-roadmap">
                            {selectedProject.inDevelopment.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </>
                      ) : (
                        <>
                          <h4 className="sw-modal-section-label">Built With</h4>
                          <div className="sw-modal-stack-row">
                            {renderTechStack(selectedProject.tech, true)}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {selectedProject.inDevelopment && selectedProject.inDevelopment.length > 0 && (
                    <div className="sw-modal-reveal sw-modal-stack-footer">
                      <h4 className="sw-modal-section-label">Built With</h4>
                      <div className="sw-modal-stack-row">
                        {renderTechStack(selectedProject.tech, true)}
                      </div>
                    </div>
                  )}

                  {selectedProject.scopeNote && (
                    <div className="sw-modal-reveal sw-modal-disclosure">
                      {selectedProject.scopeNote}
                    </div>
                  )}

                  <div className="sw-modal-reveal sw-modal-actions">
                    {selectedProject.repoUrl && (
                      <a
                        href={selectedProject.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sw-modal-action-link"
                      >
                        <img
                          src="/assets/brands/github.svg"
                          alt=""
                          width={15}
                          height={15}
                          className="sw-repo-icon"
                        />
                        <span>View on GitHub</span>
                        <ArrowUpRight size={14} />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={closeProjectDetails}
                      className="sw-modal-done-btn"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};
