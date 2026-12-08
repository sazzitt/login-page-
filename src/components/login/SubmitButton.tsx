import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { useFinePointer } from '../../hooks/useFinePointer';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export type SubmitButtonStatus = 'idle' | 'submitting' | 'success';

export interface SubmitButtonProps {
  status: SubmitButtonStatus;
  onHoverChange?: (hovered: boolean) => void;
  onPressChange?: (pressed: boolean) => void;
  onFocusChange?: (focused: boolean) => void;
}

export function SubmitButton({
  status,
  onHoverChange,
  onPressChange,
  onFocusChange,
}: SubmitButtonProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();
  const enablePointerFX = isFinePointer && !prefersReducedMotion;

  const buttonRef = useRef<HTMLButtonElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 260, damping: 22, mass: 0.5 });
  const springY = useSpring(rawY, { stiffness: 260, damping: 22, mass: 0.5 });

  const isBusy = status !== 'idle';

  useEffect(() => {
    if (!enablePointerFX) {
      rectRef.current = null;
      rawX.set(0);
      rawY.set(0);
      return undefined;
    }

    const invalidateRect = (): void => {
      rectRef.current = null;
    };

    window.addEventListener('resize', invalidateRect, { passive: true });
    return () => {
      window.removeEventListener('resize', invalidateRect);
    };
  }, [enablePointerFX, rawX, rawY]);

  const handlePointerEnter = (): void => {
    onHoverChange?.(true);
    if (enablePointerFX && buttonRef.current) {
      rectRef.current = buttonRef.current.getBoundingClientRect();
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>): void => {
    if (!enablePointerFX || event.pointerType !== 'mouse' || !buttonRef.current) {
      return;
    }

    const rect = rectRef.current ?? buttonRef.current.getBoundingClientRect();
    rectRef.current = rect;

    const relX = event.clientX - rect.left;
    const relY = event.clientY - rect.top;

    buttonRef.current.style.setProperty('--spot-x', `${relX}px`);
    buttonRef.current.style.setProperty('--spot-y', `${relY}px`);

    if (!isBusy) {
      const normX = (relX / Math.max(rect.width, 1) - 0.5) * 2;
      const normY = (relY / Math.max(rect.height, 1) - 0.5) * 2;
      rawX.set(normX * 4.5);
      rawY.set(normY * 3.5);
    }
  };

  const handlePointerLeave = (): void => {
    rectRef.current = null;
    rawX.set(0);
    rawY.set(0);
    onHoverChange?.(false);
    onPressChange?.(false);
  };

  return (
    <motion.button
      ref={buttonRef}
      type="submit"
      disabled={status === 'submitting'}
      aria-busy={status === 'submitting'}
      style={
        enablePointerFX
          ? {
              x: springX,
              y: springY,
            }
          : undefined
      }
      whileTap={prefersReducedMotion || isBusy ? undefined : { scale: 0.985 }}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={() => onPressChange?.(true)}
      onPointerUp={() => onPressChange?.(false)}
      onPointerCancel={() => onPressChange?.(false)}
      onFocus={() => onFocusChange?.(true)}
      onBlur={() => onFocusChange?.(false)}
      className={`group relative flex min-h-12 w-full items-center justify-center overflow-hidden rounded-xl border px-5 py-3 text-sm font-medium tracking-wide text-white transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aether-cyan/80 focus-visible:ring-offset-2 focus-visible:ring-offset-midnight-950 ${
        status === 'success'
          ? 'border-aether-cyan/60 bg-gradient-to-r from-cyan-500/30 via-violet-500/25 to-cyan-500/30 shadow-[0_0_32px_-6px_rgba(34,211,238,0.6)]'
          : 'border-white/20 bg-gradient-to-r from-violet-600/35 via-indigo-500/30 to-cyan-500/35 shadow-[0_12px_32px_-12px_rgba(139,92,246,0.55),inset_0_1px_0_0_rgba(255,255,255,0.22)] hover:border-aether-cyan/50 hover:shadow-[0_14px_38px_-10px_rgba(34,211,238,0.48),inset_0_1px_0_0_rgba(255,255,255,0.3)]'
      } disabled:cursor-wait`}
    >
      {/* Cursor-reactive radial illumination */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(150px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(34, 211, 238, 0.32), rgba(139, 92, 246, 0.16) 45%, transparent 75%)',
        }}
      />

      {/* Subtle top-edge liquid highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
      />

      {/* Loading shimmer sweep during simulated verification */}
      {status === 'submitting' && !prefersReducedMotion && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.22), transparent)',
          }}
          initial={{ x: '-120%' }}
          animate={{ x: '260%' }}
          transition={{
            duration: 1.05,
            repeat: Number.POSITIVE_INFINITY,
            ease: 'easeInOut',
          }}
        />
      )}

      <span className="relative z-10 flex items-center justify-center gap-2.5">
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
              <Loader2 className="h-4 w-4 animate-spin text-aether-cyan" aria-hidden="true" />
              <span>Verifying Demo Sequence...</span>
            </motion.span>
          ) : status === 'success' ? (
            <motion.span
              key="success"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
              className="flex items-center gap-2 text-cyan-100"
            >
              <Check className="h-4 w-4 text-aether-cyan" aria-hidden="true" />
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
                className="h-4 w-4 text-cyan-200 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
}
