// ═══════════════════════════════════════════════
// TOY MOTION: springy, snappy, never a cold fade.
// Every surface uses these; prefers-reduced-motion collapses them.
// ═══════════════════════════════════════════════

export const SPRING = Object.freeze({ type: 'spring', stiffness: 420, damping: 24, mass: 0.7 });
export const SPRING_SOFT = Object.freeze({ type: 'spring', stiffness: 260, damping: 22 });
export const SPRING_POP = Object.freeze({ type: 'spring', stiffness: 620, damping: 18, mass: 0.6 });

// Tab / page transition: slide + tiny bounce.
export const pageVariants = {
  initial: { opacity: 0, y: 10, scale: 0.985 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 380, damping: 26 } },
  exit: { opacity: 0, y: -8, scale: 0.99, transition: { duration: 0.14, ease: 'easeIn' } },
};

export const cardPop = {
  initial: { opacity: 0, y: 14, rotate: -0.6 },
  animate: { opacity: 1, y: 0, rotate: 0, transition: SPRING },
};

// Press: scale down 0.96 and sink. Release: springy overshoot.
export const pressable = {
  whileTap: { scale: 0.96, y: 2, transition: { duration: 0.06 } },
  whileHover: { scale: 1.015, transition: SPRING_SOFT },
};

export const stickerIdle = (tilt = 0) => ({
  animate: {
    rotate: [tilt - 1, tilt + 1.4, tilt - 1],
    transition: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
  },
});

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}