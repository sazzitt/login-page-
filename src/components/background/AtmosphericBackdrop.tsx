import { motion } from 'framer-motion';
import { backdropRevealVariants } from '../../animations/motion';
import type { OrbInteractionState } from '../experience/orbInteraction';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { SpaceThemeConfig } from '../../themes/spaceThemes';
import { SpaceVideoBackground } from './SpaceVideoBackground';
import { StarfieldCanvas } from './StarfieldCanvas';

export interface AtmosphericBackdropProps {
  theme: SpaceThemeConfig;
  interaction: OrbInteractionState;
  videoPlaying: boolean;
}

export function AtmosphericBackdrop({
  theme,
  interaction,
  videoPlaying,
}: AtmosphericBackdropProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-midnight-950"
      initial={prefersReducedMotion ? false : 'hidden'}
      animate="visible"
      variants={backdropRevealVariants}
    >
      {/* Deep cosmos starfield with warp-streak transitions */}
      <StarfieldCanvas
        tint={theme.starTint}
        authPhase={interaction.authPhase}
        paused={!videoPlaying}
      />

      {/* Ambient theme aura behind the event horizon */}
      <motion.div
        className="absolute -top-44 left-[26%] h-[42rem] w-[52rem] -translate-x-1/2 rounded-full blur-[150px] transition-all duration-700"
        style={{ background: theme.auraTop }}
        animate={
          prefersReducedMotion || !videoPlaying
            ? undefined
            : {
                scale: [1, 1.08, 1],
                opacity: [0.55, 0.78, 0.55],
              }
        }
        transition={{
          duration: 11,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut',
        }}
      />

      <motion.div
        className="absolute -bottom-52 left-[42%] h-[36rem] w-[48rem] -translate-x-1/2 rounded-full blur-[160px] transition-all duration-700"
        style={{ background: theme.auraBottom }}
        animate={
          prefersReducedMotion || !videoPlaying
            ? undefined
            : {
                scale: [1.05, 0.96, 1.05],
                opacity: [0.42, 0.62, 0.42],
              }
        }
        transition={{
          duration: 13,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut',
        }}
      />

      {/* Real NASA Black Hole Accretion Disk video with reactive parallax & speed */}
      <SpaceVideoBackground
        theme={theme}
        interaction={interaction}
        playing={videoPlaying}
      />

      {/* Subtle right-side readability scrim so smoked glass form stays razor-sharp */}
      <div
        className="absolute inset-0 hidden lg:block"
        style={{
          background:
            'linear-gradient(90deg, rgba(2, 3, 8, 0.25) 0%, rgba(2, 3, 8, 0.08) 42%, rgba(2, 3, 8, 0.72) 78%, rgba(2, 3, 8, 0.9) 100%)',
        }}
      />

      {/* Deep cinematic edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 80% at 40% 50%, transparent 42%, rgba(2, 3, 8, 0.88) 100%)',
        }}
      />

      {/* Ultra-fine film grain texture */}
      <div className="aether-grain absolute inset-0 opacity-[0.14]" />
    </motion.div>
  );
}
