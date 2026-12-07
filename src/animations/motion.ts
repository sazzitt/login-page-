import type { Transition, Variants } from 'framer-motion';
import gsap from 'gsap';

export const LIQUID_EASE: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];

export const LIQUID_TRANSITION: Transition = {
  duration: 0.9,
  ease: [0.22, 1, 0.36, 1],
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
