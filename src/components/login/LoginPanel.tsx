import { type ReactNode, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import gsap from 'gsap';
import { ShieldCheck } from 'lucide-react';
import { panelItemVariants, panelStaggerVariants } from '../../animations/motion';
import type { OrbInteractionState } from '../experience/orbInteraction';
import { useFinePointer } from '../../hooks/useFinePointer';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { SpaceThemeConfig } from '../../themes/spaceThemes';

export interface LoginPanelProps {
  children?: ReactNode;
  theme: SpaceThemeConfig;
  accentActive?: boolean;
  interaction?: OrbInteractionState;
}

export function LoginPanel({
  children,
  theme,
  accentActive = false,
  interaction,
}: LoginPanelProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();
  const enableCursorMotion = isFinePointer && !prefersReducedMotion;

  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 180, damping: 24, mass: 0.55 });
  const rotateY = useSpring(rawRotateY, { stiffness: 180, damping: 24, mass: 0.55 });

  const hasError = Boolean(interaction?.hasValidationError);
  const isSuccess = interaction?.authPhase === 'success';

  useEffect(() => {
    if (!enableCursorMotion) {
      rectRef.current = null;
      rawRotateX.set(0);
      rawRotateY.set(0);
      return undefined;
    }

    const invalidateRect = (): void => {
      rectRef.current = null;
    };

    window.addEventListener('resize', invalidateRect, { passive: true });
    return () => {
      window.removeEventListener('resize', invalidateRect);
    };
  }, [enableCursorMotion, rawRotateX, rawRotateY]);

  const handlePointerEnter = (): void => {
    if (!enableCursorMotion || !cardRef.current) {
      return;
    }
    rectRef.current = cardRef.current.getBoundingClientRect();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (!enableCursorMotion || event.pointerType !== 'mouse' || !cardRef.current) {
      return;
    }

    const rect = rectRef.current ?? cardRef.current.getBoundingClientRect();
    rectRef.current = rect;

    const relX = event.clientX - rect.left;
    const relY = event.clientY - rect.top;

    cardRef.current.style.setProperty('--panel-spot-x', `${relX}px`);
    cardRef.current.style.setProperty('--panel-spot-y', `${relY}px`);

    const normX = (relX / Math.max(rect.width, 1) - 0.5) * 2;
    const normY = (relY / Math.max(rect.height, 1) - 0.5) * 2;

    rawRotateY.set(normX * 2.2);
    rawRotateX.set(-normY * 2.0);
  };

  const handlePointerLeave = (): void => {
    rectRef.current = null;
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  useEffect(() => {
    if (prefersReducedMotion || !sheenRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sheenRef.current,
        { xPercent: -120, opacity: 0 },
        {
          xPercent: 160,
          opacity: 0.75,
          duration: 1.7,
          delay: 0.35,
          ease: 'power2.inOut',
        }
      );
    }, sheenRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  const borderGradient = hasError
    ? 'linear-gradient(135deg, rgba(251, 113, 133, 0.55) 0%, rgba(255, 255, 255, 0.14) 45%, rgba(244, 63, 94, 0.38) 100%)'
    : accentActive || isSuccess
      ? theme.panelBorderActive
      : theme.panelBorderIdle;

  return (
    <motion.section
      aria-label="AETHER authentication portal"
      className="relative w-full max-w-[432px]"
      initial={prefersReducedMotion ? false : 'hidden'}
      animate="visible"
      variants={panelStaggerVariants}
    >
      <motion.div
        ref={cardRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          enableCursorMotion
            ? {
                transformPerspective: 1200,
                rotateX,
                rotateY,
                willChange: 'transform',
              }
            : undefined
        }
        className="group/panel relative"
      >
        {/* Outer adaptive luminous hairline border */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-px rounded-[28px] transition-all duration-500 ${
            accentActive || isSuccess || hasError
              ? 'opacity-95'
              : 'opacity-70 group-hover/panel:opacity-90'
          }`}
          style={{ background: borderGradient }}
        />

        {/* Smoked obsidian glass shell */}
        <div className="relative overflow-hidden rounded-[27px] bg-[#060812]/72 p-6 shadow-[0_32px_100px_-16px_rgba(0,0,0,0.95),inset_0_1px_0_0_rgba(255,255,255,0.16)] backdrop-blur-2xl sm:p-8">
          {/* Inner bevel hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[1px] rounded-[26px] border border-white/[0.06]"
          />

          {/* Top specular edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px opacity-75 transition-opacity duration-500 group-hover/panel:opacity-100"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent)',
            }}
          />

          {/* Cursor-reactive glass surface spotlight */}
          {enableCursorMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/panel:opacity-100"
              style={{ background: theme.panelSpotlight }}
            />
          )}

          {/* Subtle top ambient aura matching active space theme */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-36 opacity-80 transition-all duration-500"
            style={{
              background: `radial-gradient(ellipse 85% 65% at 30% 0%, ${theme.glowSoft}, transparent 74%)`,
            }}
          />

          {/* GSAP diagonal entrance sheen */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 opacity-0"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.09), transparent)',
            }}
          />

          <div className="relative z-10">
            <motion.div variants={panelItemVariants} className="mb-6">
              <div
                className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 transition-colors duration-500 ${theme.badgeClass}`}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                  Local Simulation · Zero Backend
                </span>
              </div>

              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-[1.8rem]">
                Access Portal
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300/80">
                Sign in to launch the reactive deep-space entry sequence.
              </p>
            </motion.div>

            <motion.div variants={panelItemVariants}>{children}</motion.div>

            <motion.div
              variants={panelItemVariants}
              className="mt-6 border-t border-white/[0.08] pt-4 text-center sm:text-left"
            >
              <p className="text-[11px] leading-relaxed tracking-wide text-slate-400/80">
                Interactive portfolio demo. No backend, cookies, or credential storage.
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </motion.section>
  );
}
