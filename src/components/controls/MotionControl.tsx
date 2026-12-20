import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { SpaceThemeConfig } from '../../themes/spaceThemes';
import { MagneticButton } from '../ui/MagneticButton';

export interface MotionControlProps {
  playing: boolean;
  theme: SpaceThemeConfig;
  onToggle: () => void;
}

export function MotionControl({ playing, theme, onToggle }: MotionControlProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDisabled = prefersReducedMotion;

  return (
    <MagneticButton
      strength={0.26}
      innerStrength={0.16}
      disabled={isDisabled}
      spotlightColor={theme.glowSoft}
      aria-pressed={playing && !isDisabled}
      aria-label={playing ? 'Pause space motion' : 'Play space motion'}
      onClick={onToggle}
      className="h-9 rounded-full border border-white/10 bg-black/45 px-3.5 text-[11px] font-medium tracking-wide text-slate-200 backdrop-blur-xl transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-50"
    >
      <span className="flex items-center gap-2">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={playing && !isDisabled ? 'pause' : 'play'}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.16 }}
            className="flex items-center justify-center"
            style={{ color: playing && !isDisabled ? theme.accentHex : undefined }}
          >
            {playing && !isDisabled ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
          {isDisabled ? 'Reduced' : playing ? 'Live' : 'Paused'}
        </span>
      </span>
    </MagneticButton>
  );
}
