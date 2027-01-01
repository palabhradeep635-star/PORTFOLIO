import { Terminal, Cpu as Chip, Code2, Layers, Globe, Github, Linkedin, Mail, Code } from 'lucide-react';

export const PROFILE = {
  name: "Abhradeep Pal",
  title: "AI & Intelligent Embedded Systems Engineer",
  subtitle: "B.E. Computer Science (AI & ML) @ Chandigarh University",
  location: "Bankura, West Bengal, India",
  email: "abhradeeppal2025@gmail.com",
  github: "https://www.linkedin.com/in/abhradeep-pal-14ab8637a/", // Note: Backwards compatibility with previous layout requirements
  linkedin: "https://www.linkedin.com/in/abhradeep-pal-14ab8637a/",
  hackerrank: "https://www.hackerrank.com/profile/25BAI70056",
  leetcode: "https://leetcode.com/u/abhradeep06/",
  codechef: "https://www.codechef.com/users/cuchd_cc_589",
  codeforces: "https://codeforces.com/profile/Abhradeep_06",
  actualGithub: "https://github.com/palabhradeep635-star",
  lchub: "https://github.com/palabhradeep635-star/lchub"
};

export const CAREER_OBJECTIVE = "Computer Science undergraduate (AI & ML) building computer vision pipelines and ESP32/Arduino embedded telemetry systems. Seeking engineering internships in applied machine learning, edge AI, and IoT systems.";

export const ABOUT_INTRO = "I am a B.E. Computer Science (AI & ML) student at Chandigarh University (8.135 CGPA) focused on combining deep learning with embedded hardware.";

export const ABOUT_TECH_SPECIALIZATION = "My hands-on work spans transfer-learning computer vision (EfficientNet-B3 in Python), ESP32/Arduino sensor telemetry, and data structures and algorithms in C++.";

export const ABOUT_DIRECTION = "I focus on building practical, well-tested prototypes—ranging from foliar disease classification on the 54,306-image PlantVillage dataset to cloud-connected IoT monitoring systems.";

export const ABOUT_ME = `${ABOUT_INTRO}\n\n${ABOUT_TECH_SPECIALIZATION}\n\n${ABOUT_DIRECTION}`;

export const SKILLS = [
  {
    category: "AI & Deep Learning",
    icon: Terminal,
    items: ["EfficientNet-B3", "TensorFlow / Keras", "Computer Vision", "OpenCV", "Transfer Learning", "Python"]
  },
  {
    category: "Intelligent IoT & Hardware",
    icon: Chip,
    items: ["ESP32 / Arduino", "Embedded C++", "Telemetry Pipelines", "Ubidots Telemetry", "I2C / SPI Protocols", "Sensor Integration"]
  },
  {
    category: "Engineering Principles",
    icon: Code2,
    items: ["Git / GitHub Versioning", "Object-Oriented Programming", "System Debugging", "Linux Environments", "Data Structures & Algorithms"]
  }
];

export const PROJECTS = [
  {
    title: "AI-Powered Plant Disease Detection System",
    description: "Completed research pipeline using EfficientNet-B3 (260 × 260 input resolution) trained and evaluated on the 54,306-image PlantVillage dataset across 38 crop-disease categories.",
    tech: ["EfficientNet-B3", "Transfer Learning", "Python", "PlantVillage (54,306 Images)", "Image Augmentation"],
    focus: "Completed Research Pipeline · Computer Vision & Deep Learning",
    impact: "Partitioned 54,306 foliar images across 38 classes (37,993 train / 8,158 validation / 8,155 test) with class-imbalance analysis and learning-rate scheduling.",
    features: [
      "EfficientNet-B3 (260 × 260) transfer learning",
      "54,306 PlantVillage images across 38 classes",
      "37,993 train / 8,158 val / 8,155 test split",
      "Image augmentation & class-imbalance analysis",
      "Edge deployment quantization study"
    ]
  },
  {
    title: "Smart Wardrobe System (Patent Application Filed)",
    description: "Hardware prototype and 2026 patent-application project exploring automated wardrobe inventory tracking, environmental sensing, and embedded control on ESP32.",
    tech: ["ESP32", "MicroPython", "RFID Interfacing", "Actuators/Sensors", "Automation Logic"],
    focus: "Hardware Prototype · 2026 Patent Application Filed",
    impact: "Designed an RFID-assisted compartment tracking workflow and low-power sensor control loop for automated garment organization.",
    features: [
      "RFID tag detection workflow",
      "Compartment state-machine logic",
      "ESP32 sensor & actuator integration",
      "2026 patent application documentation"
    ]
  },
  {
    title: "AquaSense — Smart Water Monitoring & Telemetry System",
    description: "Completed IoT prototype built on ESP32 and Arduino IDE that streams water-level sensor readings to an Ubidots cloud dashboard with automated overflow alerts.",
    tech: ["ESP32", "Ubidots", "Water Sensors", "Embedded C++", "Arduino IDE"],
    focus: "Completed IoT Prototype · Embedded Telemetry",
    impact: "Implemented continuous edge-to-cloud telemetry reporting and configurable threshold alerts for tank level monitoring.",
    features: [
      "ESP32-to-Ubidots telemetry pipeline",
      "Real-time cloud monitoring dashboard",
      "Configurable high/low water-level alerts",
      "Hardware sensor calibration routine"
    ]
  },
  {
    title: "Smart Radar Detection & Telemetry System",
    description: "Completed embedded prototype pairing an ultrasonic distance sensor with a 180° servo sweep on ESP32/Arduino for short-range obstacle detection and alert logging.",
    tech: ["ESP32/Arduino", "HC-SR04 Ultrasonic", "Embedded C++", "Servo Control"],
    focus: "Completed Embedded Prototype · Ultrasonic Scanning",
    impact: "Synchronized 180° servo stepping with ultrasonic time-of-flight ranging to map nearby obstacles and trigger proximity alerts.",
    features: [
      "180° servo-synchronized ultrasonic sweep",
      "Time-of-flight distance calculation",
      "Proximity threshold alert triggers",
      "Serial & telemetry status reporting"
    ]
  },
  {
    title: "Algorithmic Problem Solving & DSA (lchub)",
    description: "Ongoing C++17 repository documenting data structure implementations and verified competitive programming solutions across LeetCode, HackerRank, CodeChef, and Codeforces.",
    tech: ["C++17", "DSA", "OOP", "STL"],
    focus: "Ongoing Code Archive · Data Structures & Algorithms",
    impact: "Maintains 218+ verified solutions across four competitive judges with clear time and space complexity documentation.",
    features: [
      "Recursion & dynamic programming",
      "Linked lists, trees & graphs",
      "Stacks, queues & priority queues",
      "Time & space complexity analysis"
    ]
  },
  {
    title: "Autonomous Line Following & Obstacle Avoidance Robot",
    description: "Completed Arduino robotics prototype combining infrared reflectance sensors for line tracking with ultrasonic distance sensing for obstacle stopping and rerouting.",
    tech: ["Arduino", "Ultrasonic Sensor", "IR Reflectance Array", "Embedded C/C++"],
    focus: "Completed Robotics Prototype · Embedded Control",
    impact: "Integrated dual IR reflectance feedback with front ultrasonic ranging to follow floor tracks and halt safely before obstacles.",
    features: [
      "Dual-IR reflectance line tracking",
      "Ultrasonic obstacle stop logic",
      "PWM differential motor control",
      "Closed-loop embedded C/C++ firmware"
    ]
  }
];

export const EDUCATION = [
  {
    institution: "Chandigarh University",
    degree: "Bachelor of Engineering in Computer Science (AI & ML)",
    period: "2025 — 2029",
    location: "Mohali, Punjab",
    metricType: "CGPA",
    metricValue: "8.135",
    highlights: [
      "Specialization in Artificial Intelligence & Machine Learning (Sem 1: 8.05 · Sem 2: 8.22)",
      "Coursework in Data Structures & Algorithms, OOP, DBMS, and Embedded Systems"
    ]
  },
  {
    institution: "Vivekananda Siksha Niketan High School",
    degree: "Class XII (Higher Secondary Science)",
    period: "Completed",
    location: "West Bengal, India",
    metricType: "Performance",
    metricValue: "88.4%",
    highlights: ["Higher Secondary Science track in Physics, Chemistry, and Mathematics"]
  },
  {
    institution: "Vivekananda Siksha Niketan High School",
    degree: "Class X (Secondary Education)",
    period: "Completed",
    location: "West Bengal, India",
    metricType: "Performance",
    metricValue: "89.14%",
    highlights: ["Secondary curriculum with strong foundations in Mathematics and Physical Science"]
  }
];

export const ACADEMIC_CREDENTIALS = {
  entranceExam: "Achieved 97.927 percentile in the university entrance examination."
};

export const PORTFOLIO_DATA = {
  personalInfo: {
    displayName: PROFILE.name,
    degree: PROFILE.subtitle,
    university: "Chandigarh University",
    location: PROFILE.location,
    email: PROFILE.email,
    phone: "",
    introStatement: ABOUT_INTRO,
    introInterests: ABOUT_TECH_SPECIALIZATION,
    introTrajectory: ABOUT_DIRECTION
  },
  semester3Evolution: {
    pillars: [
      {
        title: "AI & Computer Vision",
        competencies: ["EfficientNet-B3 (260 × 260)", "54,306 PlantVillage Images (38 Classes)", "Transfer Learning"]
      },
      {
        title: "Full-Stack & Systems",
        competencies: ["PACE Collaborative Learning Platform", "Data Structures & Algorithms in C++", "DBMS & OOP"]
      }
    ]
  },
  projects: PROJECTS.map((p) => ({
    title: p.title,
    statusTag: p.focus,
    period: "2025 — 2026",
    narrative: {
      engineering: p.description,
      solution: p.impact
    },
    tech: p.tech,
    implementedFeatures: p.features,
    inDevelopmentFeatures: [] as string[]
  })),
  chronologicalMilestones: [
    {
      period: "May 19, 2026",
      title: "Microsoft Certified: Azure Fundamentals (AZ-900)",
      issuer: "Microsoft",
      description: "Achieved score 742 in cloud concepts, Azure architecture, management, and governance."
    }
  ]
};

