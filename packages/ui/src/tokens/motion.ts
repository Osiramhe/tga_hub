/**
 * Motion guidelines — cinematic, restrained, accessible
 */
export const motion = {
  duration: {
    instant: "100ms",
    fast: "200ms",
    normal: "400ms",
    slow: "700ms",
    cinematic: "1000ms",
  },
  easing: {
    /** Default UI transitions */
    standard: "cubic-bezier(0.4, 0, 0.2, 1)",
    /** Entrances — elements arriving on screen */
    enter: "cubic-bezier(0.22, 1, 0.36, 1)",
    /** Exits — elements leaving */
    exit: "cubic-bezier(0.4, 0, 1, 1)",
    /** Hero reveals, page transitions */
    cinematic: "cubic-bezier(0.16, 1, 0.3, 1)",
    /** Subtle hover lifts */
    gentle: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
  },
  distance: {
    sm: "8px",
    md: "16px",
    lg: "32px",
  },
} as const;

/** Motion usage guidelines (reference for designers & developers) */
export const motionGuidelines = {
  principles: [
    "Motion should feel intentional and calm — never decorative noise.",
    "Use cinematic easing for hero entrances and page-level transitions.",
    "Keep micro-interactions under 400ms for responsiveness.",
    "Always respect prefers-reduced-motion.",
  ],
  patterns: {
    pageEnter: { duration: motion.duration.slow, easing: motion.easing.cinematic },
    cardHover: { duration: motion.duration.fast, easing: motion.easing.gentle },
    buttonPress: { duration: motion.duration.instant, easing: motion.easing.standard },
    skeletonPulse: { duration: motion.duration.cinematic, easing: motion.easing.standard },
    successReveal: { duration: motion.duration.normal, easing: motion.easing.enter },
  },
} as const;

export type MotionToken = typeof motion;
