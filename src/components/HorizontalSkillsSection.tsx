import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface BrandLogoAsset {
  src: string;
  alt: string;
}

export interface ToolboxItem {
  name: string;
  /**
   * Authentic official brand SVG logos stored locally in /public/assets/brands/.
   * If an official brand logo does not exist for a conceptual skill or architecture,
   * logos is empty and only the technology name is displayed (never an invented icon).
   */
  logos: BrandLogoAsset[];
}

export const TOOLBOX_ROW_ONE: ToolboxItem[] = [
  {
    name: 'C++ (STL & Algorithms)',
    logos: [{ src: '/assets/brands/cplusplus.svg', alt: 'C++' }],
  },
  {
    name: 'Python',
    logos: [{ src: '/assets/brands/python.svg', alt: 'Python' }],
  },
  {
    name: 'Java',
    logos: [{ src: '/assets/brands/java.svg', alt: 'Java' }],
  },
  {
    name: 'C Programming',
    logos: [{ src: '/assets/brands/c.svg', alt: 'C' }],
  },
  {
    name: 'TypeScript & JavaScript',
    logos: [
      { src: '/assets/brands/typescript.svg', alt: 'TypeScript' },
      { src: '/assets/brands/javascript.svg', alt: 'JavaScript' },
    ],
  },
  {
    name: 'SQL',
    logos: [{ src: '/assets/brands/sql.svg', alt: 'SQL' }],
  },
  {
    name: 'EfficientNet-B3',
    logos: [],
  },
  {
    name: 'PyTorch',
    logos: [{ src: '/assets/brands/pytorch.svg', alt: 'PyTorch' }],
  },
  {
    name: 'TensorFlow & Keras',
    logos: [
      { src: '/assets/brands/tensorflow.svg', alt: 'TensorFlow' },
      { src: '/assets/brands/keras.svg', alt: 'Keras' },
    ],
  },
  {
    name: 'OpenCV',
    logos: [{ src: '/assets/brands/opencv.svg', alt: 'OpenCV' }],
  },
  {
    name: 'Computer Vision',
    logos: [],
  },
  {
    name: 'Transfer Learning',
    logos: [],
  },
  {
    name: 'NumPy & Pandas',
    logos: [
      { src: '/assets/brands/numpy.svg', alt: 'NumPy' },
      { src: '/assets/brands/pandas.svg', alt: 'Pandas' },
    ],
  },
  {
    name: 'Edge AI & Quantization',
    logos: [],
  },
  {
    name: 'TinyML & TensorFlow Lite Micro',
    logos: [{ src: '/assets/brands/tensorflow.svg', alt: 'TensorFlow Lite Micro' }],
  },
  {
    name: 'Object-Oriented Programming',
    logos: [],
  },
  {
    name: 'Data Structures & Algorithms',
    logos: [],
  },
];

export const TOOLBOX_ROW_TWO: ToolboxItem[] = [
  {
    name: 'ESP32',
    logos: [{ src: '/assets/brands/espressif.svg', alt: 'Espressif ESP32' }],
  },
  {
    name: 'Arduino',
    logos: [{ src: '/assets/brands/arduino.svg', alt: 'Arduino' }],
  },
  {
    name: 'Embedded C / C++',
    logos: [
      { src: '/assets/brands/c.svg', alt: 'C' },
      { src: '/assets/brands/cplusplus.svg', alt: 'C++' },
    ],
  },
  {
    name: 'MicroPython',
    logos: [{ src: '/assets/brands/micropython.svg', alt: 'MicroPython' }],
  },
  {
    name: 'Ubidots Cloud Telemetry',
    logos: [],
  },
  {
    name: 'I2C, SPI & UART Protocols',
    logos: [],
  },
  {
    name: 'RFID & Ultrasonic Sensor Arrays',
    logos: [],
  },
  {
    name: 'React & Tailwind CSS',
    logos: [
      { src: '/assets/brands/react.svg', alt: 'React' },
      { src: '/assets/brands/tailwindcss.svg', alt: 'Tailwind CSS' },
    ],
  },
  {
    name: 'Node.js & Express',
    logos: [
      { src: '/assets/brands/nodejs.svg', alt: 'Node.js' },
      { src: '/assets/brands/express.svg', alt: 'Express' },
    ],
  },
  {
    name: 'PostgreSQL',
    logos: [{ src: '/assets/brands/postgresql.svg', alt: 'PostgreSQL' }],
  },
  {
    name: 'Supabase',
    logos: [{ src: '/assets/brands/supabase.svg', alt: 'Supabase' }],
  },
  {
    name: 'SQLite & ER Normalization',
    logos: [{ src: '/assets/brands/sqlite.svg', alt: 'SQLite' }],
  },
  {
    name: 'Microsoft Azure',
    logos: [{ src: '/assets/brands/azure.svg', alt: 'Microsoft Azure' }],
  },
  {
    name: 'Git & GitHub',
    logos: [
      { src: '/assets/brands/git.svg', alt: 'Git' },
      { src: '/assets/brands/github.svg', alt: 'GitHub' },
    ],
  },
  {
    name: 'Linux, Bash & VS Code',
    logos: [
      { src: '/assets/brands/linux.svg', alt: 'Linux' },
      { src: '/assets/brands/vscode.svg', alt: 'VS Code' },
    ],
  },
  {
    name: 'Arduino IDE & Google Colab',
    logos: [
      { src: '/assets/brands/arduino.svg', alt: 'Arduino IDE' },
      { src: '/assets/brands/googlecolab.svg', alt: 'Google Colab' },
    ],
  },
  {
    name: 'ROS 2 & PX4 Robotics',
    logos: [{ src: '/assets/brands/ros.svg', alt: 'ROS 2' }],
  },
  {
    name: 'FreeRTOS',
    logos: [],
  },
  {
    name: 'GSAP, Three.js & WebGL',
    logos: [
      { src: '/assets/brands/gsap.svg', alt: 'GSAP' },
      { src: '/assets/brands/threejs.svg', alt: 'Three.js' },
    ],
  },
  {
    name: 'RESTful API Architecture',
    logos: [],
  },
];

const TechPillBrandLogos: React.FC<{ logos: BrandLogoAsset[] }> = ({ logos }) => {
  if (!logos || logos.length === 0) return null;
  return (
    <span className="inline-flex items-center gap-1.5 shrink-0" aria-hidden="true">
      {logos.map((logo) => (
        <img
          key={logo.src}
          src={logo.src}
          alt={logo.alt}
          width={18}
          height={18}
          loading="lazy"
          decoding="async"
          className="toolbox-pill-icon object-contain select-none"
        />
      ))}
    </span>
  );
};

export const HorizontalSkillsSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isInView, setIsInView] = useState<boolean>(true);

  // Pause CSS marquee animations automatically when scrolled out of viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '100px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Subtle one-time GSAP entrance reveal
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.toolbox-marquee-reveal',
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  // Duplicate each row's items twice for a seamless -50% infinite loop
  const rowOneLoop = [...TOOLBOX_ROW_ONE, ...TOOLBOX_ROW_ONE];
  const rowTwoLoop = [...TOOLBOX_ROW_TWO, ...TOOLBOX_ROW_TWO];

  return (
    <div
      ref={containerRef}
      id="skills"
      className={`hz-toolbox-block ${isInView ? 'is-in-view' : 'is-paused'}`}
    >
      {/* Compact Eyebrow Header for 02 — Technical Toolbox */}
      <div className="toolbox-marquee-reveal flex items-center justify-between gap-3 mb-4">
        <div className="eyebrow !mb-0">
          <span className="rule" />
          <span>Technical toolbox</span>
        </div>
      </div>

      {/* Dual-Row Seamless Marquee Container with Edge Fade Masks */}
      <div className="toolbox-marquee-mask">
        {/* Row 1: Moves slowly from right to left (48s cycle) */}
        <div
          className="toolbox-marquee-row toolbox-marquee-reveal"
          role="region"
          aria-label="Programming languages, AI, and machine learning technologies"
        >
          <div className="toolbox-marquee-track is-rtl">
            {rowOneLoop.map((item, idx) => {
              const isClone = idx >= TOOLBOX_ROW_ONE.length;
              return (
                <div
                  key={`r1-${item.name}-${idx}`}
                  aria-hidden={isClone ? 'true' : undefined}
                  className="toolbox-pill liquid-glass-pill"
                >
                  <TechPillBrandLogos logos={item.logos} />
                  <span className="toolbox-pill-label">{item.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Row 2: Moves slowly from left to right (54s cycle) */}
        <div
          className="toolbox-marquee-row toolbox-marquee-reveal"
          role="region"
          aria-label="Embedded systems, full-stack, databases, cloud, and engineering tools"
        >
          <div className="toolbox-marquee-track is-ltr">
            {rowTwoLoop.map((item, idx) => {
              const isClone = idx >= TOOLBOX_ROW_TWO.length;
              return (
                <div
                  key={`r2-${item.name}-${idx}`}
                  aria-hidden={isClone ? 'true' : undefined}
                  className="toolbox-pill liquid-glass-pill"
                >
                  <TechPillBrandLogos logos={item.logos} />
                  <span className="toolbox-pill-label">{item.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
