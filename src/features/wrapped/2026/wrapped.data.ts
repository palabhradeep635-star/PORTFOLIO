export interface CodingPlatformRecord {
  id: string;
  platform: string;
  handle: string;
  count: number;
  measurementDate: string;
  shareOfTotalPct: number;
  geometryType: 'octahedron' | 'prism' | 'torus' | 'cylinder';
  accentHex: string;
  profileUrl: string;
  domains: string;
}

export interface AcademicSemesterRecord {
  semester: '01' | '02' | '03';
  label: string;
  period: string;
  sgpaDisplay: string;
  sgpaStatus: string;
  themeColor: string;
  summary: string;
  subjects: string[];
}

export interface BuilderProjectRecord {
  id: string;
  order: string;
  title: string;
  category: string;
  classificationBadge: string;
  accentHex: string;
  summary: string;
  verifiedSpecs: { label: string; value: string }[];
  technicalHighlights: string[];
  implementedFeatures?: string[];
  inDevelopmentFeatures?: string[];
  verificationNote?: string;
  repoUrl?: string;
}

export interface TechnicalIterationRecord {
  index: string;
  domain: string;
  title: string;
  beforeState: string;
  architecturalShift: string;
  verifiedLesson: string;
}

export interface ToolkitItemRecord {
  name: string;
  tier: 'Practical Project Experience' | 'Exploring & Advancing';
  category: 'Languages & Core CS' | 'AI & Computer Vision' | 'Full-Stack & Databases' | 'Embedded, Cloud & Tooling';
  linkedProjects: string;
  planeDepth: 1 | 2 | 3;
}

export const WRAPPED_2026_DATA = {
  opening: {
    yearDigits: ['2', '0', '2', '6'],
    name: 'ABHRADEEP PAL',
    campaignTitle: '2026 CAREER WRAPPED',
    tagline: 'A Year in the Making.',
    degree: 'B.E. Computer Science & Engineering (Artificial Intelligence & Machine Learning)',
    institution: 'Chandigarh University · Alumnus of Vivekananda Siksha Niketan High School',
    prologueNarrative:
      'A factual recap of 2025–2026 across computer vision research (EfficientNet-B3 on 54,306 PlantVillage images), ESP32 IoT prototypes, full-stack web development, Microsoft Azure certifications, and B2B operations at Team Zevrae.'
  },

  statistics: {
    snapshotDateLabel: 'Official LeetCode Rewind 2026 & Verified Coding Telemetry',
    combinedPlatformCount: 218,
    leetcodeRewind: {
      handle: '@abhradeep06',
      totalSolved: 125,
      easySolved: 90,
      easySharePct: 72.0,
      mediumSolved: 34,
      mediumSharePct: 27.2,
      hardSolved: 1,
      hardSharePct: 0.8,
      badgesCount: 1,
      dailyChallengesCount: 12,
      primaryLanguage: 'C++',
      storyHeadline: '125 Problems Solved in C++. Built on Fundamentals, Advancing into Medium & Hard.',
      storySummary:
        'Official LeetCode Rewind 2026 record: 125 problems solved across 90 Easy, 34 Medium, and 1 Hard using C++ as primary language, alongside 12 Daily Coding Challenges and 1 earned badge.'
    },
    deduplicationDisclaimer:
      'Combined recorded platform count across four coding judge profiles (218 verified solves as of December 2026: 125 LeetCode, 55 HackerRank, 36 CodeChef, 2 Codeforces). Figures represent per-platform totals without cross-platform deduplication.',
    platforms: [
      {
        id: 'leetcode',
        platform: 'LeetCode',
        handle: '@abhradeep06',
        count: 125,
        measurementDate: 'Official Rewind 2026 (90E · 34M · 1H · C++)',
        shareOfTotalPct: 57.3,
        geometryType: 'octahedron',
        accentHex: '#FF6937',
        profileUrl: 'https://leetcode.com/u/abhradeep06/',
        domains: 'C++ Primary Language · 90 Easy, 34 Medium, 1 Hard · 12 Daily Challenges · 1 Badge'
      },
      {
        id: 'hackerrank',
        platform: 'HackerRank',
        handle: '@25BAI70056',
        count: 55,
        measurementDate: 'December 2026 (55 Unique Challenges / 86.65 Pts)',
        shareOfTotalPct: 25.2,
        geometryType: 'prism',
        accentHex: '#D9F94C',
        profileUrl: 'https://www.hackerrank.com/profile/25BAI70056',
        domains: 'Java OOP, C++ STL, Relational SQL Queries & Algorithmic Implementation'
      },
      {
        id: 'codechef',
        platform: 'CodeChef',
        handle: '@cuchd_cc_589',
        count: 36,
        measurementDate: 'December 2026 (36 Verified Solves)',
        shareOfTotalPct: 16.5,
        geometryType: 'torus',
        accentHex: '#2020B8',
        profileUrl: 'https://www.codechef.com/users/cuchd_cc_589',
        domains: 'Constructive Algorithms, Greedy Heuristics & Number Theory'
      },
      {
        id: 'codeforces',
        platform: 'Codeforces',
        handle: '@Abhradeep_06',
        count: 2,
        measurementDate: 'December 2026 (2 Verified Solves)',
        shareOfTotalPct: 0.9,
        geometryType: 'cylinder',
        accentHex: '#F4EDDB',
        profileUrl: 'https://codeforces.com/profile/Abhradeep_06',
        domains: 'Competitive Contest Rounds & Time-Constrained Problem Solving'
      }
    ] as CodingPlatformRecord[]
  },

  academicEvolution: {
    university: 'Chandigarh University',
    programme: 'B.E. CSE (Artificial Intelligence & Machine Learning)',
    verifiedCumulativeCgpa: '8.135',
    cgpaCaption:
      'Verified 8.135 CGPA across Sem 1 (8.05) & Sem 2 (8.22) · Secondary & Higher Secondary at Vivekananda Siksha Niketan High School (Class X: 89.14% · Class XII: 88.4% · 97.927 Entrance Percentile)',
    semesters: [
      {
        semester: '01',
        label: 'SEMESTER 1',
        period: 'August 2025 – December 2025',
        sgpaDisplay: '8.05 SGPA',
        sgpaStatus: 'Verified Academic Record',
        themeColor: '#2020B8',
        summary:
          'Built core foundations in engineering mathematics, procedural C/C++ programming, and basic sensor interfacing.',
        subjects: [
          'Foundational Engineering & Calculus',
          'Engineering Mathematics & Linear Algebra',
          'Procedural Programming in C / C++',
          'Physics & Hardware Interfacing Fundamentals'
        ]
      },
      {
        semester: '02',
        label: 'SEMESTER 2',
        period: 'January 2026 – May 2026',
        sgpaDisplay: '8.22 SGPA',
        sgpaStatus: 'Verified Academic Record (Cum. CGPA: 8.135)',
        themeColor: '#FF6937',
        summary:
          'progressed to 8.22 SGPA across applied AI workflows, digital electronics, Python/C++ programming, and design thinking.',
        subjects: [
          'AI Applications & Early Model Workflows',
          'Structured Programming Practice (Python & C++)',
          'Digital Electronics & Logic Design',
          'Design Thinking and Innovation'
        ]
      },
      {
        semester: '03',
        label: 'SEMESTER 3',
        period: 'July 2026 – December 2026',
        sgpaDisplay: 'Awaiting Results',
        sgpaStatus: 'Coursework Completed — Official Results Pending',
        themeColor: '#D9F94C',
        summary:
          'Focused on core computer science subjects: Data Structures & Algorithms, DBMS, Java OOP, Computer Organization, Probability & Statistics, and Agile development.',
        subjects: [
          'Advanced Data Structures and Algorithms',
          'Database Management Systems (SQL, Normalization, ACID)',
          'Java and Object-Oriented Programming',
          'Computer Organization and Architecture',
          'Probability and Statistics (Hypothesis Testing, ANOVA)',
          'Agile Development Methodologies (Scrum, DoR/DoD)',
          'Entrepreneurship and Professional Development'
        ]
      }
    ] as AcademicSemesterRecord[]
  },

  builderProjects: {
    plantDisease: {
      id: 'plant-disease-b3',
      order: '01',
      title: 'Plant Disease Detection System',
      category: 'Deep Learning & Computer Vision Research',
      classificationBadge: 'VERIFIED EFFICIENTNET-B3 PIPELINE',
      accentHex: '#D9F94C',
      summary:
        'A transfer-learning computer vision pipeline built on EfficientNet-B3 (260 × 260 input resolution) trained and evaluated on the 54,306-image PlantVillage dataset across 38 crop-pathogen categories.',
      datasetTotal: 54306,
      classesCount: 38,
      inputResolution: '260 × 260',
      splits: [
        { label: 'Training Split', count: 37993, pct: 70.0, color: '#D9F94C' },
        { label: 'Validation Split', count: 8158, pct: 15.0, color: '#FF6937' },
        { label: 'Testing Split', count: 8155, pct: 15.0, color: '#2020B8' }
      ],
      pipelineStages: [
        'PlantVillage 54,306-Image Corpus Ingestion (38 Classes)',
        '260 × 260 Spatial Normalization & Geometric Augmentation',
        'Class-Imbalance Distribution Analysis & Weighting',
        'EfficientNet-B3 Compound-Scaled Backbone Fine-Tuning',
        'Learning-Rate Scheduling & Multi-Class Evaluation',
        'Edge Inference Optimization Research'
      ],
      verificationNote:
        'Strict Factual Record: Uses verified EfficientNet-B3 (260 × 260) architecture and exact PlantVillage partition counts (37,993 train / 8,158 validation / 8,155 test). Outdated EfficientNet-B0 metrics are retired, and unverified accuracy or latency claims are omitted.'
    },

    pace: {
      id: 'pace-platform',
      order: '02',
      title: 'PACE — Collaborative Learning Platform',
      category: 'Full-Stack Software Engineering',
      classificationBadge: 'ONGOING MULTI-USER PLATFORM',
      accentHex: '#2020B8',
      summary:
        'An ongoing multi-user learning and competitive programming productivity platform architected with React, Vite, Node.js, Express, PostgreSQL, and Supabase.',
      stack: ['React', 'Vite', 'Node.js', 'Express', 'PostgreSQL', 'Supabase'],
      implemented: [
        'Authentication and database-backed user profiles (Supabase + PostgreSQL)',
        'Personalized daily learning activity tracking',
        'Interactive consistency and submission activity heatmaps',
        'Core coding platform telemetry integrations'
      ],
      inDevelopment: [
        'Peer comparison and competitive learning workflows',
        'Multi-user rankings and collaborative learning communities',
        'AI-assisted learning analytics and topic recommendations'
      ]
    },

    aogiri: {
      id: 'aogiri-concept',
      order: '03',
      title: 'AOGIRI — Autonomous Search & Rescue System',
      category: 'Hackathon Concept & Proposed Systems Architecture',
      classificationBadge: 'PROPOSED HACKATHON CONCEPT ARCHITECTURE',
      accentHex: '#FF6937',
      summary:
        'A proposed autonomous aerial search-and-rescue system architecture formulated for hackathon participation, integrating multi-spectral perception with ROS 2 and PX4 navigation workflows.',
      architectureLayers: [
        {
          layer: '01 / Perception Layer',
          components: 'Proposed RGB & Thermal Camera Fusion + YOLO Object Detection on Edge Compute'
        },
        {
          layer: '02 / Spatial Autonomy Layer',
          components: 'ROS 2 Middleware + SLAM Localization & Hazard-Aware Trajectory Planning'
        },
        {
          layer: '03 / Flight Control Link',
          components: 'PX4 Autopilot Stack interfaced via MAVLink & MAVSDK Telemetry Protocols'
        },
        {
          layer: '04 / Mission Triage Output',
          components: 'Geotagged Survivor Detection Packets & Priority Rescue Queueing'
        }
      ],
      verificationNote:
        'Concept Scope Disclosure: AOGIRI is presented strictly as a proposed hackathon engineering concept and system architecture; no physical airframe construction or field deployment is claimed.'
    },

    aquasense: {
      id: 'aquasense-iot',
      order: '04',
      title: 'AquaSense — ESP32 Water-Level & Telemetry System',
      category: 'Embedded IoT & Cloud Telemetry',
      classificationBadge: 'VERIFIED HARDWARE PROTOTYPE',
      accentHex: '#2020B8',
      summary:
        'Real-time ESP32-based water-level monitoring and overflow prevention system streaming continuous sensor readings to a Ubidots cloud telemetry dashboard.',
      thresholds: [
        { level: '92% CRITICAL', state: 'Automated Relay Cutoff & Instant Alert Trigger', color: '#FF6937' },
        { level: '65% NOMINAL', state: 'Continuous ESP32 Telemetry Stream to Ubidots', color: '#D9F94C' },
        { level: '20% LOW RESERVOIR', state: 'Pump Activation Readiness & Status Log', color: '#2020B8' }
      ],
      stack: ['ESP32', 'Embedded C++', 'Water Level Sensors', 'Ubidots Telemetry', 'Arduino IDE']
    },

    smartWardrobe: {
      id: 'smart-wardrobe-preview',
      order: '05',
      title: 'Smart Wardrobe — Intelligent Automation System',
      category: 'Embedded Automation & Patent-Oriented Innovation',
      classificationBadge: 'PATENT APPLICATION MILESTONE',
      accentHex: '#FF6937',
      summary:
        'An intelligent wardrobe automation system combining ESP32 control, RFID interfacing, and environmental sensing—achieving a formal patent application milestone in 2026.',
      stack: ['ESP32', 'MicroPython', 'RFID Interfacing', 'Environmental Sensors', 'State-Machine Control']
    },

    additionalProjects: [
      {
        id: 'smart-radar',
        order: '06',
        title: 'Smart Radar Detection & Telemetry System',
        category: 'Ultrasonic Spatial Scanning',
        badge: '180° SERVO-SONAR SWEEP',
        summary:
          'Synchronized ultrasonic-servo sweep logic mapping obstacle polar coordinates in real time with automated proximity alerts.',
        stack: ['ESP32 / Arduino', 'Ultrasonic HC-SR04', 'Servo Gimbal', 'Embedded C++']
      },
      {
        id: 'autonomous-robot',
        order: '07',
        title: 'Autonomous Line Following & Obstacle Avoidance Robot',
        category: 'Embedded Robotics & Control Loops',
        badge: 'CLOSED-LOOP SENSOR FUSION',
        summary:
          'Differential-drive robotic chassis fusing dual IR reflectance arrays and ultrasonic sonar for low-latency trajectory tracking and obstacle evasion.',
        stack: ['Arduino Architecture', 'IR Sensor Array', 'Ultrasonic Sonar', 'L298N Motor Control', 'Embedded C/C++']
      }
    ]
  },

  innovationScene: {
    projectTitle: 'Smart Wardrobe System',
    chapterSubtitle: 'From Everyday Domestic Friction to a Formal Patent Application Milestone',
    statusBadge: 'PATENT APPLICATION FILED — 2026 MILESTONE',
    engineeringProblem:
      'Traditional domestic storage offers zero environmental regulation against high-humidity garment degradation and lacks automated inventory state tracking.',
    proposedSolution:
      'A microcontroller-governed smart wardrobe architecture integrating RFID garment identification, temperature/humidity boundary sensing, and automated preservation actuation workflows.',
    innovationProcess: [
      {
        step: 'PHASE 01 · PROBLEM FORMULATION',
        title: 'Hygrometric & Inventory Audit',
        detail: 'Identified micro-climate moisture accumulation and manual garment tracking bottlenecks.'
      },
      {
        step: 'PHASE 02 · EMBEDDED ARCHITECTURE',
        title: 'ESP32 + RFID + Sensor Fusion',
        detail: 'Designed low-power state-machine control sequences linking RFID tags with environmental relays.'
      },
      {
        step: 'PHASE 03 · SPECIFICATION & CLAIMS',
        title: 'Technical Disclosure Drafting',
        detail: 'Authored system block diagrams, operational flowcharts, and novelty claims during Semester 3.'
      },
      {
        step: 'PHASE 04 · VERIFIED 2026 MILESTONE',
        title: 'Patent Application Filed',
        detail: 'Completed the patent application filing milestone. Official publication and examination remain subject to patent office verification.'
      }
    ],
    legalDisclaimer:
      'Verification Notice: This chapter documents a verified patent application milestone achieved in 2026. It does not claim that a patent has been granted, and official publication status is subject to formal patent record verification.'
  },

  credentialsScene: {
    primaryCertification: {
      title: 'Microsoft Certified: Azure Fundamentals',
      code: 'EXAMINATION: AZ-900',
      date: 'May 19, 2026',
      score: '742',
      issuer: 'Microsoft',
      verifiedDomains: [
        'Cloud Concepts & High-Availability Architecture',
        'Core Azure Compute, Networking & Storage Services',
        'Azure Security, Identity Governance & Compliance',
        'Cloud Cost Management & Service Level Agreements'
      ]
    },
    professionalDevelopment: [
      {
        period: 'May 19, 2026',
        title: 'Microsoft Azure Fundamentals (AZ-900) — Score 742',
        category: 'CLOUD INFRASTRUCTURE CREDENTIAL',
        detail:
          'Completed official Microsoft certification examination validating foundational cloud architecture and governance.'
      },
      {
        period: 'Summer 2026',
        title: 'Social Internship & Community Engagement',
        category: 'FIELDWORK & SOCIETAL IMPACT',
        detail:
          'Conducted community-focused fieldwork evaluating how accessible technology, digital literacy, and sustainable engineering address real-world civic challenges.'
      },
      {
        period: 'July–December 2026',
        title: 'Semester 3 Systems & Research Progression',
        category: 'ACADEMIC & TECHNICAL ADVANCEMENT',
        detail:
          'Integrated Agile Scrum workflows, relational database normalization, and statistical hypothesis testing directly into flagship engineering builds.'
      }
    ]
  },

  iterationsScene: {
    subtitle: 'What Broke, What Changed, and What Was Learned Through Real Engineering Iterations',
    items: [
      {
        index: 'REVISION 01',
        domain: 'MODEL EXPERIMENTATION',
        title: 'Scaling from Baseline CNNs to EfficientNet-B3 (260 × 260)',
        beforeState:
          'Initial prototypes used smaller input tensors and uncalibrated class distributions across agricultural leaf datasets.',
        architecturalShift:
          'Migrated to EfficientNet-B3 at native 260 × 260 resolution across all 54,306 PlantVillage images (38 classes), introducing explicit class-imbalance analysis, geometric augmentation, and learning-rate scheduling.',
        verifiedLesson:
          'Dataset partitioning rigor (37,993 train / 8,158 val / 8,155 test) and input resolution alignment matter as much as backbone depth.'
      },
      {
        index: 'REVISION 02',
        domain: 'ARCHITECTURAL REVISIONS & DEBUGGING',
        title: 'Refactoring PACE into Normalized Relational Schemas',
        beforeState:
          'Early multi-user activity tracking suffered from coupled client state and inconsistent persistence across coding sessions.',
        architecturalShift:
          'Applied Semester 3 DBMS principles—Entity-Relationship modelling, functional dependency normalization, and ACID transaction guards in PostgreSQL and Supabase with modular Express REST controllers.',
        verifiedLesson:
          'Clean relational schema boundaries prevent state drift and make multi-user telemetry reliable.'
      },
      {
        index: 'REVISION 03',
        domain: 'HACKATHON SYSTEMS DESIGN',
        title: 'Designing AOGIRI Under Hackathon Constraints',
        beforeState:
          'Single-sensor RGB vision concepts failed to address smoke-obscured or low-visibility disaster environments.',
        architecturalShift:
          'Formulated a multi-modal concept pairing RGB and thermal camera streams with YOLO object detection, ROS 2 SLAM mapping, and PX4 MAVLink/MAVSDK mission prioritization.',
        verifiedLesson:
          'Systems engineering requires clear interfaces between perception, navigation middleware, and triage prioritization.'
      },
      {
        index: 'REVISION 04',
        domain: 'COMPETITIVE PROGRAMMING IMPROVEMENT',
        title: 'From Brute-Force Loops to Asymptotic Optimization',
        beforeState:
          'Early contest submissions encountered Time Limit Exceeded (TLE) bottlenecks on large graph and tree constraints.',
        architecturalShift:
          'Mastered AVL balanced trees, priority queues/heaps, hash tables, and graph shortest-path algorithms across 216 recorded platform solutions (LeetCode 116, HackerRank 84, CodeChef 14, Codeforces 2).',
        verifiedLesson:
          'Analyzing time and space complexity before writing code transforms debugging into deterministic design.'
      }
    ] as TechnicalIterationRecord[]
  },

  toolkitScene: {
    items: [
      {
        name: 'Python',
        tier: 'Practical Project Experience',
        category: 'Languages & Core CS',
        linkedProjects: 'EfficientNet-B3 PlantVillage Pipeline, Data Preprocessing & Scientific Computing',
        planeDepth: 1
      },
      {
        name: 'C++',
        tier: 'Practical Project Experience',
        category: 'Languages & Core CS',
        linkedProjects: '216 Combined CP Solutions (lchub), ESP32 / Arduino Firmware & Advanced DSA',
        planeDepth: 1
      },
      {
        name: 'Java',
        tier: 'Practical Project Experience',
        category: 'Languages & Core CS',
        linkedProjects: 'Semester 3 OOP, Collections, Generics, Multithreading & HackerRank (84)',
        planeDepth: 2
      },
      {
        name: 'PyTorch / TensorFlow',
        tier: 'Practical Project Experience',
        category: 'AI & Computer Vision',
        linkedProjects: 'EfficientNet-B3 Transfer Learning & 38-Class Foliar Classification',
        planeDepth: 1
      },
      {
        name: 'OpenCV',
        tier: 'Practical Project Experience',
        category: 'AI & Computer Vision',
        linkedProjects: '260 × 260 Image Augmentation, Spatial Normalization & Vision Preprocessing',
        planeDepth: 2
      },
      {
        name: 'React',
        tier: 'Practical Project Experience',
        category: 'Full-Stack & Databases',
        linkedProjects: 'PACE Collaborative Learning Platform & Interactive Telemetry Interfaces',
        planeDepth: 1
      },
      {
        name: 'Node.js & Express',
        tier: 'Practical Project Experience',
        category: 'Full-Stack & Databases',
        linkedProjects: 'PACE REST API Backend & Live Telemetry Failover Proxy Server',
        planeDepth: 2
      },
      {
        name: 'PostgreSQL & SQL',
        tier: 'Practical Project Experience',
        category: 'Full-Stack & Databases',
        linkedProjects: 'PACE Relational Database Schemas & Semester 3 ACID Transaction Modelling',
        planeDepth: 1
      },
      {
        name: 'Supabase',
        tier: 'Practical Project Experience',
        category: 'Full-Stack & Databases',
        linkedProjects: 'PACE Authentication, Database-Backed User Profiles & Activity Logs',
        planeDepth: 2
      },
      {
        name: 'ESP32 & Arduino',
        tier: 'Practical Project Experience',
        category: 'Embedded, Cloud & Tooling',
        linkedProjects: 'AquaSense Water Telemetry, Smart Wardrobe, Smart Radar & Autonomous Robot',
        planeDepth: 1
      },
      {
        name: 'Microsoft Azure',
        tier: 'Practical Project Experience',
        category: 'Embedded, Cloud & Tooling',
        linkedProjects: 'Microsoft Certified: Azure Fundamentals (AZ-900 — Score 742, May 19, 2026)',
        planeDepth: 2
      },
      {
        name: 'Git & GitHub',
        tier: 'Practical Project Experience',
        category: 'Embedded, Cloud & Tooling',
        linkedProjects: 'Version Control Across lchub, Plant Disease Detection, AquaSense & PACE',
        planeDepth: 3
      },
      {
        name: 'Edge AI & Model Quantization',
        tier: 'Exploring & Advancing',
        category: 'AI & Computer Vision',
        linkedProjects: 'Low-Power Microcontroller Inference Research for Agricultural & SAR Systems',
        planeDepth: 3
      },
      {
        name: 'ROS 2, PX4 & SLAM',
        tier: 'Exploring & Advancing',
        category: 'Embedded, Cloud & Tooling',
        linkedProjects: 'AOGIRI Autonomous Search-and-Rescue Concept Architecture',
        planeDepth: 3
      }
    ] as ToolkitItemRecord[]
  },

  finaleScene: {
    closingStatementPart1: '2026 was the foundation.',
    closingStatementPart2: '2027 is the next iteration.',
    ambitions2027: [
      {
        code: '2027 · VECTOR 01',
        title: 'Stronger Algorithmic Foundations',
        detail: 'Deepening graph optimization, dynamic programming, and competitive programming mastery.'
      },
      {
        code: '2027 · VECTOR 02',
        title: 'Scalable Software Engineering',
        detail: 'Expanding PACE with peer comparison, collaborative communities, and resilient multi-user architecture.'
      },
      {
        code: '2027 · VECTOR 03',
        title: 'Applied AI & Machine Learning',
        detail: 'Advancing EfficientNet-B3 computer vision research with rigorous evaluation and real-world datasets.'
      },
      {
        code: '2027 · VECTOR 04',
        title: 'Edge AI & Autonomous Systems',
        detail: 'Bridging embedded microcontrollers and quantized neural execution for physical robotics.'
      },
      {
        code: '2027 · VECTOR 05',
        title: 'Research & Patent Innovation',
        detail: 'Advancing intellectual property filings and publishing reproducible technical research.'
      },
      {
        code: '2027 · VECTOR 06',
        title: 'Ambitious Engineering Builds',
        detail: 'Shipping production-grade systems that unite hardware sensing, cloud reliability, and machine intelligence.'
      }
    ]
  }
};
