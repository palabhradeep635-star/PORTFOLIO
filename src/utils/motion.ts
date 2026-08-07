import { Variants } from 'motion/react';

// Premium Cubic-Bezier Easing Presets
export const CUBIC_EASE = {
  cinematic: [0.16, 1, 0.3, 1] as const, // Smooth, cinematic deceleration
  soft: [0.25, 0.1, 0.25, 1] as const,      // Natural, balanced flow
  hero: [0.19, 1, 0.22, 1] as const,      // High-end display entrance
  bounceLess: [0.34, 1.56, 0.64, 1] as const // Subtle elastic accent
};

// Motion Duration Presets (ms)
export const DURATION = {
  fast: 0.2,      // Micro-interactions (hover, click)
  normal: 0.35,   // Structural UI changes
  card: 0.6,      // Card elevation & reveals
  section: 0.8,   // Section reveals
  hero: 1.2       // Hero cinematic entrance
};

// Variants for Staggered Children Container
export const containerStaggerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
      ease: CUBIC_EASE.cinematic
    }
  }
};

// Item Reveal Variant (GPU Accelerated: opacity + translateY)
export const itemRevealVariants: Variants = {
  hidden: { 
    opacity: 0, 
    y: 20, 
    filter: 'blur(4px)'
  },
  visible: { 
    opacity: 1, 
    y: 0, 
    filter: 'blur(0px)',
    transition: { 
      duration: DURATION.card, 
      ease: CUBIC_EASE.cinematic 
    } 
  }
};

// Card Hover & Tap Motion Config
export const cardHoverProps = {
  whileHover: { 
    y: -4, 
    scale: 1.015,
    transition: { duration: 0.25, ease: CUBIC_EASE.soft }
  },
  whileTap: { 
    scale: 0.985,
    transition: { duration: 0.15 }
  }
};

// Button Press Motion Config
export const buttonMotionProps = {
  whileHover: { 
    scale: 1.03,
    y: -1,
    transition: { duration: 0.2, ease: CUBIC_EASE.soft }
  },
  whileTap: { 
    scale: 0.97,
    y: 0,
    transition: { duration: 0.1 }
  }
};
