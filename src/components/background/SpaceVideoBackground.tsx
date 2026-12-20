import { useEffect, useRef, useState } from 'react';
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

function resolveTargetPlaybackRate(interaction: OrbInteractionState): number {
  if (interaction.authPhase === 'submitting') {
    return 2.1;
  }
  if (interaction.authPhase === 'success') {
    return 0.55;
  }
  if (interaction.buttonHovered || interaction.buttonPressed) {
    return 1.35;
  }
  if (interaction.focusTarget === 'email' || interaction.focusTarget === 'password') {
    return 1.05;
  }
  return 0.82;
}

function resolveTargetScale(interaction: OrbInteractionState): number {
  if (interaction.authPhase === 'submitting') {
    return 1.14;
  }
  if (interaction.authPhase === 'success') {
    return 1.08;
  }
  if (interaction.buttonHovered || interaction.buttonPressed) {
    return 1.05;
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
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { normX, normY, enabled } = usePointerParallax(48, 22);
  const [videoReady, setVideoReady] = useState(false);

  const offsetX = useTransform(normX, [-1, 1], [-26, 26]);
  const offsetY = useTransform(normY, [-1, 1], [-18, 18]);
  const tiltRotate = useTransform(normX, [-1, 1], [-1.1, 1.1]);

  const targetScale = resolveTargetScale(interaction);
  const targetRate = resolveTargetPlaybackRate(interaction);
  const shouldPlay = playing && !prefersReducedMotion;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    if (shouldPlay) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay can be paused by browser battery saver policies.
        });
      }
    } else {
      video.pause();
    }
  }, [shouldPlay]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldPlay) {
      return undefined;
    }

    let rafId = 0;
    const easeRate = (): void => {
      const current = video.playbackRate;
      const diff = targetRate - current;
      if (Math.abs(diff) < 0.015) {
        video.playbackRate = targetRate;
        return;
      }
      video.playbackRate = current + diff * 0.08;
      rafId = window.requestAnimationFrame(easeRate);
    };

    rafId = window.requestAnimationFrame(easeRate);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [targetRate, shouldPlay]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden mix-blend-screen"
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.06 }}
      animate={{ opacity: videoReady ? 0.94 : 0.78, scale: targetScale }}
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
          className="aether-video-mask relative h-[78vh] w-[145vw] max-w-none transition-[filter] duration-700 ease-out sm:h-[92vh] sm:w-[130vw] lg:h-[112vh] lg:w-[98vw]"
          style={{
            filter: theme.videoFilter,
          }}
        >
          <video
            ref={videoRef}
            src="/videos/space-loop.mp4"
            poster="/videos/space-poster.jpg"
            autoPlay={!prefersReducedMotion}
            loop
            muted
            playsInline
            preload="auto"
            onCanPlay={() => setVideoReady(true)}
            onLoadedData={() => setVideoReady(true)}
            className="h-full w-full object-cover object-center opacity-100"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
