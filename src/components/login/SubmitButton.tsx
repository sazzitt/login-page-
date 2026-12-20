import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { SpaceThemeConfig } from '../../themes/spaceThemes';
import { MagneticButton } from '../ui/MagneticButton';

export type SubmitButtonStatus = 'idle' | 'submitting' | 'success';

export interface SubmitButtonProps {
  status: SubmitButtonStatus;
  theme: SpaceThemeConfig;
  onHoverChange?: (hovered: boolean) => void;
  onPressChange?: (pressed: boolean) => void;
  onFocusChange?: (focused: boolean) => void;
}

export function SubmitButton({
  status,
  theme,
  onHoverChange,
  onPressChange,
  onFocusChange,
}: SubmitButtonProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isBusy = status !== 'idle';

  return (
    <MagneticButton
      type="submit"
      strength={0.22}
      innerStrength={0.14}
      disableMagnet={isBusy}
      disabled={status === 'submitting'}
      aria-busy={status === 'submitting'}
      spotlightColor="rgba(255, 255, 255, 0.34)"
      onPointerEnter={() => onHoverChange?.(true)}
      onPointerLeave={() => {
        onHoverChange?.(false);
        onPressChange?.(false);
      }}
      onPointerDown={() => onPressChange?.(true)}
      onPointerUp={() => onPressChange?.(false)}
      onPointerCancel={() => onPressChange?.(false)}
      onFocus={() => onFocusChange?.(true)}
      onBlur={() => onFocusChange?.(false)}
      style={{
        background: theme.buttonGradient,
        boxShadow:
          status === 'success' ? theme.buttonShadowHover : theme.buttonShadow,
      }}
      className="group min-h-12 w-full rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold tracking-wide text-white transition-[box-shadow,border-color,filter] duration-300 hover:border-white/45 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-950 disabled:cursor-wait"
      innerClassName="w-full"
    >
      {/* Top-edge liquid specular hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 inset-x-6 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"
      />

      {/* Warp shimmer during submitting phase */}
      {status === 'submitting' && !prefersReducedMotion && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-10 -inset-y-4 -skew-x-12"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.32), transparent)',
          }}
          initial={{ x: '-120%' }}
          animate={{ x: '240%' }}
          transition={{
            duration: 0.95,
            repeat: Number.POSITIVE_INFINITY,
            ease: 'easeInOut',
          }}
        />
      )}

      <AnimatePresence mode="wait" initial={false}>
        {status === 'submitting' ? (
          <motion.span
            key="submitting"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            className="flex items-center gap-2.5"
          >
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Initializing Jump...</span>
          </motion.span>
        ) : status === 'success' ? (
          <motion.span
            key="success"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
            className="flex items-center gap-2"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Access Granted</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            className="flex items-center gap-2"
          >
            <span>Enter Demo Portal</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover/mag:translate-x-1"
              aria-hidden="true"
            />
          </motion.span>
        )}
      </AnimatePresence>
    </MagneticButton>
  );
}
