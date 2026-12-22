import { useState } from 'react';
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
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const isBusy = status !== 'idle';

  return (
    <div className="relative">
      {/* Ambient outer plasma halo blooming on hover / submitting / success */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-1.5 rounded-2xl blur-xl transition-all duration-500 ${
          status === 'submitting' || status === 'success'
            ? 'opacity-90 scale-105'
            : hovered
              ? 'opacity-75 scale-[1.02]'
              : 'opacity-0 scale-95'
        } ${status === 'submitting' && !prefersReducedMotion ? 'aether-aura-breathe' : ''}`}
        style={{ background: theme.buttonGradient }}
      />

      {/* Expanding shockwave ring burst on success */}
      {status === 'success' && !prefersReducedMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0.92, opacity: 0.85 }}
          animate={{ scale: 1.18, opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute -inset-1 rounded-2xl border-2"
          style={{ borderColor: theme.accentHex }}
        />
      )}

      <MagneticButton
        type="submit"
        strength={0.22}
        innerStrength={0.14}
        hoverScale={1.018}
        disableMagnet={isBusy}
        disabled={status === 'submitting'}
        aria-busy={status === 'submitting'}
        spotlightColor="rgba(255, 255, 255, 0.38)"
        rippleColor="rgba(255, 255, 255, 0.5)"
        borderGlowColor="rgba(255, 255, 255, 0.92)"
        onPointerEnter={() => {
          setHovered(true);
          onHoverChange?.(true);
        }}
        onPointerLeave={() => {
          setHovered(false);
          setPressed(false);
          onHoverChange?.(false);
          onPressChange?.(false);
        }}
        onPointerDown={() => {
          setPressed(true);
          onPressChange?.(true);
        }}
        onPointerUp={() => {
          setPressed(false);
          onPressChange?.(false);
        }}
        onPointerCancel={() => {
          setPressed(false);
          onPressChange?.(false);
        }}
        onFocus={() => onFocusChange?.(true)}
        onBlur={() => onFocusChange?.(false)}
        style={{
          background: theme.buttonGradient,
          boxShadow:
            status === 'success' || hovered || pressed
              ? theme.buttonShadowHover
              : theme.buttonShadow,
        }}
        className={`group min-h-12 w-full rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold tracking-wide text-white transition-[box-shadow,border-color,filter] duration-300 hover:border-white/55 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-950 disabled:cursor-wait ${
          !prefersReducedMotion && (hovered || isBusy) ? 'aether-gradient-animate' : ''
        }`}
        innerClassName="w-full"
      >
        {/* Top-edge liquid specular hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 inset-x-5 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent transition-all duration-300 group-hover/mag:inset-x-2"
        />

        {/* Bottom internal reflection rim */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 inset-x-8 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-0 transition-opacity duration-300 group-hover/mag:opacity-100"
        />

        {/* Twin warp shimmer beams during submitting phase */}
        {status === 'submitting' && !prefersReducedMotion && (
          <>
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-10 -inset-y-4 -skew-x-12"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.36), transparent)',
              }}
              initial={{ x: '-120%' }}
              animate={{ x: '240%' }}
              transition={{
                duration: 0.9,
                repeat: Number.POSITIVE_INFINITY,
                ease: 'easeInOut',
              }}
            />
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-10 -inset-y-4 -skew-x-12"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
              }}
              initial={{ x: '-120%' }}
              animate={{ x: '240%' }}
              transition={{
                duration: 0.9,
                delay: 0.38,
                repeat: Number.POSITIVE_INFINITY,
                ease: 'easeInOut',
              }}
            />
          </>
        )}

        <AnimatePresence mode="wait" initial={false}>
          {status === 'submitting' ? (
            <motion.span
              key="submitting"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2.5"
            >
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span className="tracking-[0.06em]">Initializing Jump...</span>
            </motion.span>
          ) : status === 'success' ? (
            <motion.span
              key="success"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
              transition={{
                type: 'spring',
                stiffness: 380,
                damping: 20,
              }}
              className="flex items-center gap-2"
            >
              <motion.span
                initial={prefersReducedMotion ? false : { scale: 0.3, rotate: -35 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 460, damping: 16, delay: 0.06 }}
                className="flex items-center justify-center"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
              </motion.span>
              <span>Access Granted</span>
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2"
            >
              <span className="transition-transform duration-300 group-hover/mag:-translate-x-0.5">
                Enter Demo Portal
              </span>
              {/* Dual-arrow kinetic warp swap on hover */}
              <span className="relative inline-flex h-4 w-4 items-center justify-center overflow-hidden">
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 ease-out group-hover/mag:translate-x-5"
                  aria-hidden="true"
                />
                <ArrowRight
                  className="absolute h-4 w-4 -translate-x-5 transition-transform duration-300 ease-out group-hover/mag:translate-x-0"
                  aria-hidden="true"
                />
              </span>
            </motion.span>
          )}
        </AnimatePresence>
      </MagneticButton>
    </div>
  );
}
