import { motion } from 'framer-motion';
import { backdropRevealVariants } from '../../animations/motion';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export function AtmosphericBackdrop() {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-midnight-950"
      initial={prefersReducedMotion ? false : 'hidden'}
      animate="visible"
      variants={backdropRevealVariants}
    >
      {/* Subtle violet atmospheric bloom */}
      <motion.div
        className="absolute -top-40 left-1/2 h-[34rem] w-[46rem] -translate-x-1/2 rounded-full opacity-25 blur-[130px]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(139, 92, 246, 0.55) 0%, rgba(139, 92, 246, 0.08) 55%, transparent 75%)',
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                scale: [1, 1.06, 1],
                opacity: [0.22, 0.28, 0.22],
              }
        }
        transition={{
          duration: 12,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut',
        }}
      />

      {/* Subtle cyan counter-glow */}
      <motion.div
        className="absolute -bottom-44 right-1/2 h-[30rem] w-[42rem] translate-x-1/2 rounded-full opacity-20 blur-[140px]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(34, 211, 238, 0.45) 0%, rgba(34, 211, 238, 0.06) 55%, transparent 75%)',
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                scale: [1.04, 0.98, 1.04],
                opacity: [0.16, 0.23, 0.16],
              }
        }
        transition={{
          duration: 14,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut',
        }}
      />

      {/* Deep horizon vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(3, 5, 10, 0.85) 100%)',
        }}
      />
    </motion.div>
  );
}
