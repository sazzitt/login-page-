import type { Transition, Variants } from 'framer-motion';
import gsap from 'gsap';

export const LIQUID_EASE: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ENTRANCE_TIMING = {
  backdropDuration: 1.1,
  brandDelay: 0.14,
  panelDelay: 0.24,
} as const;

export const LIQUID_TRANSITION: Transition = {
  duration: 0.9,
  ease: [0.22, 1, 0.36, 1],
};

export const backdropRevealVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: ENTRANCE_TIMING.backdropDuration,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const fadeRevealVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: LIQUID_TRANSITION,
  },
};

export const panelStaggerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 22,
    scale: 0.985,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.08,
      delayChildren: ENTRANCE_TIMING.panelDelay,
    },
  },
};

export const panelItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const validationMessageVariants: Variants = {
  initial: {
    opacity: 0,
    y: -4,
    height: 0,
  },
  animate: {
    opacity: 1,
    y: 0,
    height: 'auto',
    transition: {
      duration: 0.24,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -4,
    height: 0,
    transition: {
      duration: 0.18,
      ease: 'easeIn',
    },
  },
};

export const GSAP_DEFAULTS = {
  duration: 1.1,
  ease: 'power3.out',
} as const;

export function applyGsapDefaults(): void {
  gsap.defaults({
    duration: GSAP_DEFAULTS.duration,
    ease: GSAP_DEFAULTS.ease,
  });
}
