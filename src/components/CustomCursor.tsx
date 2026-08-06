import React, { useEffect, useState, useRef } from 'react';
import { motion, useSpring, useMotionValue } from 'motion/react';

export const CustomCursor: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);

  const isHoveredRef = useRef(false);
  const hoverLabelRef = useRef<string | null>(null);

  // Mouse coordinates with spring physics
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // Ultra-smooth spring physics for trailing ring
  const springConfig = { damping: 28, stiffness: 350, mass: 0.12 };
  const smoothX = useSpring(cursorX, springConfig);
  const smoothY = useSpring(cursorY, springConfig);

  useEffect(() => {
    // Only enable on devices supporting fine hover pointer
    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mediaQuery.matches) return;

    setIsVisible(true);

    const onMouseMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);

      // Check if target is interactive element
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactiveEl = target.closest('a, button, input, textarea, select, [role="button"], .cursor-pointer, .interactive-hover');
      
      if (interactiveEl) {
        if (!isHoveredRef.current) {
          isHoveredRef.current = true;
          setIsHovered(true);
        }
        
        // Optional label reading from data-cursor attribute or aria-label
        const label = interactiveEl.getAttribute('data-cursor-label') || interactiveEl.getAttribute('aria-label');
        const nextLabel = (label && label.length < 20) ? label : null;
        if (nextLabel !== hoverLabelRef.current) {
          hoverLabelRef.current = nextLabel;
          setHoverLabel(nextLabel);
        }
      } else {
        if (isHoveredRef.current) {
          isHoveredRef.current = false;
          setIsHovered(false);
        }
        if (hoverLabelRef.current !== null) {
          hoverLabelRef.current = null;
          setHoverLabel(null);
        }
      }
    };

    const onMouseDown = () => setIsClicked(true);
    const onMouseUp = () => setIsClicked(false);

    const onMouseLeave = () => setIsVisible(false);
    const onMouseEnter = () => setIsVisible(true);

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
    };
  }, [cursorX, cursorY]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[99999] overflow-hidden">
      {/* Outer Precision Trailing Ring */}
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: isClicked ? 0.8 : isHovered ? 1.65 : 1,
          opacity: isHovered ? 0.95 : 0.55,
          borderColor: isHovered ? 'rgba(56, 189, 248, 0.9)' : 'rgba(255, 255, 255, 0.35)',
          backgroundColor: isHovered ? 'rgba(56, 189, 248, 0.08)' : 'rgba(0, 0, 0, 0)',
        }}
        transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="w-8 h-8 rounded-full border fixed top-0 left-0 flex items-center justify-center relative transition-colors duration-200"
      >
        {/* Crisp Crosshair Micro-Ticks on Interactive Hover */}
        {isHovered && (
          <>
            <span className="absolute -top-1 w-0.5 h-1 bg-cyan-400 rounded-full" />
            <span className="absolute -bottom-1 w-0.5 h-1 bg-cyan-400 rounded-full" />
            <span className="absolute -left-1 h-0.5 w-1 bg-cyan-400 rounded-full" />
            <span className="absolute -right-1 h-0.5 w-1 bg-cyan-400 rounded-full" />
          </>
        )}

        {hoverLabel && (
          <span className="text-[7.5px] font-mono text-cyan-300 font-extrabold uppercase tracking-widest px-1 whitespace-nowrap">
            {hoverLabel}
          </span>
        )}
      </motion.div>

      {/* Inner Precision Core Micro Dot */}
      <motion.div
        style={{
          x: cursorX,
          y: cursorY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: isClicked ? 1.5 : isHovered ? 0.5 : 1,
          backgroundColor: isHovered ? '#38bdf8' : '#ffffff',
          borderColor: isHovered ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.5)',
        }}
        transition={{ duration: 0.06 }}
        className="w-2 h-2 rounded-full fixed top-0 left-0 border border-black/40 shadow-sm"
      />

      {/* Sharp Micro Click Ring */}
      {isClicked && (
        <motion.div
          style={{
            x: cursorX,
            y: cursorY,
            translateX: '-50%',
            translateY: '-50%',
          }}
          initial={{ scale: 0.5, opacity: 0.9 }}
          animate={{ scale: 2.2, opacity: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="w-8 h-8 rounded-full border border-cyan-400 fixed top-0 left-0"
        />
      )}
    </div>
  );
};


