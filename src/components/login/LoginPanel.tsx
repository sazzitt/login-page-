import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { panelStaggerVariants } from '../../animations/motion';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export interface LoginPanelProps {
  children?: ReactNode;
}

export function LoginPanel({ children }: LoginPanelProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <motion.section
      aria-label="AETHER authentication portal"
      className="relative w-full max-w-[440px] rounded-3xl border border-white/12 bg-midnight-900/55 p-6 shadow-[0_24px_80px_-20px_rgba(3,5,10,0.9),0_0_50px_-18px_rgba(139,92,246,0.22)] backdrop-blur-2xl sm:p-8"
      initial={prefersReducedMotion ? false : 'hidden'}
      animate="visible"
      variants={panelStaggerVariants}
    >
      {children}
    </motion.section>
  );
}
