import { useState } from 'react';
import { motion, useTransform } from 'framer-motion';
import type { OrbInteractionState } from '../experience/orbInteraction';
import { usePointerParallax } from '../../hooks/usePointerParallax';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { SpaceThemeConfig } from '../../themes/spaceThemes';

export interface SpaceVideoBackgroundProps {
  theme: SpaceThemeConfig;
  interaction: OrbInteractionState;
  playing: boolean;
}

function resolveTargetScale(interaction: OrbInteractionState): number {
  if (interaction.authPhase === 'submitting') {
    return 1.15;
  }
  if (interaction.authPhase === 'success') {
    return 1.09;
  }
  if (interaction.buttonHovered || interaction.buttonPressed) {
    return 1.06;
  }
  if (interaction.focusTarget !== 'idle') {
    return 1.03;
  }
  return 1.0;
}

export function SpaceVideoBackground({
  theme,
  interaction,
  playing,
}: SpaceVideoBackgroundProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { normX, normY, enabled } = usePointerParallax(48, 22);
  const [imageReady, setImageReady] = useState(false);

  const offsetX = useTransform(normX, [-1, 1], [-26, 26]);
  const offsetY = useTransform(normY, [-1, 1], [-18, 18]);
  const tiltRotate = useTransform(normX, [-1, 1], [-1.3, 1.3]);

  const targetScale = resolveTargetScale(interaction);
  const shouldPlay = playing && !prefersReducedMotion;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden mix-blend-screen"
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.06 }}
      animate={{ opacity: imageReady ? 0.96 : 0.8, scale: targetScale }}
      transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="absolute inset-0 flex items-center justify-center lg:-translate-x-[17%]"
        style={
          enabled
            ? {
                x: offsetX,
                y: offsetY,
                rotate: tiltRotate,
                willChange: 'transform',
              }
            : undefined
        }
      >
        <div
          className="aether-video-mask relative h-[82vh] w-[148vw] max-w-none transition-[filter] duration-700 ease-out sm:h-[94vh] sm:w-[132vw] lg:h-[112vh] lg:w-[98vw]"
          style={{
            filter: theme.videoFilter,
          }}
        >
          <img
            src="/images/milky-way.jpg"
            alt=""
            decoding="async"
            onLoad={() => setImageReady(true)}
            className="aether-galaxy-drift h-full w-full object-cover object-center opacity-100 select-none"
            style={{
              animationPlayState: shouldPlay ? 'running' : 'paused',
            }}
          />

          {/* Subtle breathing starlight pulse centered on the galactic core */}
          <div
            className={`pointer-events-none absolute left-1/2 top-[55%] h-[28vw] w-[28vw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${
              shouldPlay ? 'aether-aura-breathe' : 'opacity-45'
            }`}
            style={{
              background: `radial-gradient(circle, rgba(255, 247, 237, 0.36) 0%, ${theme.glowSoft} 45%, transparent 72%)`,
            }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
