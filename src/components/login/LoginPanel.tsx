import { type ReactNode, useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ShieldCheck } from 'lucide-react';
import { panelItemVariants } from '../../animations/motion';
import type { OrbInteractionState } from '../experience/orbInteraction';
import { useFinePointer } from '../../hooks/useFinePointer';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { SpaceThemeConfig } from '../../themes/spaceThemes';

export interface LoginPanelProps {
  children?: ReactNode;
  theme: SpaceThemeConfig;
  accentActive?: boolean;
  interaction?: OrbInteractionState;
  introReady?: boolean;
}

const CORNER_POSITIONS = [
  'top-0 left-0 border-t-2 border-l-2 rounded-tl-xl -translate-x-1 -translate-y-1 group-hover/panel:-translate-x-2 group-hover/panel:-translate-y-2',
  'top-0 right-0 border-t-2 border-r-2 rounded-tr-xl translate-x-1 -translate-y-1 group-hover/panel:translate-x-2 group-hover/panel:-translate-y-2',
  'bottom-0 left-0 border-b-2 border-l-2 rounded-bl-xl -translate-x-1 translate-y-1 group-hover/panel:-translate-x-2 group-hover/panel:translate-y-2',
  'bottom-0 right-0 border-b-2 border-r-2 rounded-br-xl translate-x-1 translate-y-1 group-hover/panel:translate-x-2 group-hover/panel:translate-y-2',
] as const;

export function LoginPanel({
  children,
  theme,
  accentActive = false,
  interaction,
  introReady = true,
}: LoginPanelProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();
  const enableCursorMotion = isFinePointer && !prefersReducedMotion;

  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const lastSweepRef = useRef(0);
  const [isCardHovered, setIsCardHovered] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawLift = useMotionValue(0);
  const rawScale = useMotionValue(1);

  const rotateX = useSpring(rawRotateX, { stiffness: 170, damping: 20, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 170, damping: 20, mass: 0.5 });
  const liftY = useSpring(rawLift, { stiffness: 220, damping: 24, mass: 0.5 });
  const cardScale = useSpring(rawScale, { stiffness: 240, damping: 24, mass: 0.5 });

  const glareX = useTransform(rotateY, [-6.2, 6.2], ['-18%', '18%']);
  const glareY = useTransform(rotateX, [-5.2, 5.2], ['14%', '-14%']);

  const hasError = Boolean(interaction?.hasValidationError);
  const isSubmitting = interaction?.authPhase === 'submitting';
  const isSuccess = interaction?.authPhase === 'success';
  const isEngaged = isCardHovered || accentActive || isSuccess || isSubmitting;

  const triggerSheenSweep = (duration = 1.15, opacity = 0.7): void => {
    if (prefersReducedMotion || !sheenRef.current) {
      return;
    }

    const now = performance.now();
    if (now - lastSweepRef.current < 450) {
      return;
    }
    lastSweepRef.current = now;

    gsap.killTweensOf(sheenRef.current);
    gsap.fromTo(
      sheenRef.current,
      { xPercent: -135, opacity: 0 },
      {
        xPercent: 255,
        opacity,
        duration,
        ease: 'power2.inOut',
      }
    );
  };

  useEffect(() => {
    if (!enableCursorMotion) {
      rectRef.current = null;
      rawRotateX.set(0);
      rawRotateY.set(0);
      rawLift.set(0);
      rawScale.set(1);
      setIsCardHovered(false);
      return undefined;
    }

    const invalidateRect = (): void => {
      rectRef.current = null;
    };

    window.addEventListener('resize', invalidateRect, { passive: true });
    return () => {
      window.removeEventListener('resize', invalidateRect);
    };
  }, [enableCursorMotion, rawLift, rawRotateX, rawRotateY, rawScale]);

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (!enableCursorMotion || event.pointerType !== 'mouse' || !cardRef.current) {
      return;
    }
    rectRef.current = cardRef.current.getBoundingClientRect();
    setIsCardHovered(true);
    rawLift.set(-4);
    rawScale.set(1.012);
    triggerSheenSweep(1.05, 0.58);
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

    const normX = Math.max(-1, Math.min(1, (relX / Math.max(rect.width, 1) - 0.5) * 2));
    const normY = Math.max(-1, Math.min(1, (relY / Math.max(rect.height, 1) - 0.5) * 2));

    rawRotateY.set(normX * 6.2);
    rawRotateX.set(-normY * 5.2);
  };

  const handlePointerLeave = (): void => {
    rectRef.current = null;
    setIsCardHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawLift.set(0);
    rawScale.set(1);
  };

  useEffect(() => {
    if (prefersReducedMotion || !introReady || !sheenRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sheenRef.current,
        { xPercent: -135, opacity: 0 },
        {
          xPercent: 255,
          opacity: 0.78,
          duration: 1.45,
          delay: 0.14,
          ease: 'power2.inOut',
        }
      );
    }, sheenRef);

    return () => {
      ctx.revert();
    };
  }, [introReady, prefersReducedMotion]);

  const borderGradient = hasError
    ? 'linear-gradient(135deg, rgba(251, 113, 133, 0.65) 0%, rgba(255, 255, 255, 0.16) 45%, rgba(244, 63, 94, 0.45) 100%)'
    : accentActive || isSuccess
      ? theme.panelBorderActive
      : theme.panelBorderIdle;

  const conicAccent = hasError
    ? 'rgba(251, 113, 133, 0.92)'
    : theme.accentHex;
  const conicSecondary = hasError
    ? 'rgba(244, 63, 94, 0.7)'
    : theme.secondaryHex;

  return (
    <motion.section
      aria-label="AETHER authentication portal"
      className={`relative w-full max-w-[432px] ${introReady ? '' : 'pointer-events-none select-none'}`}
      initial={prefersReducedMotion ? false : 'hidden'}
      animate={introReady || prefersReducedMotion ? 'visible' : 'hidden'}
      variants={{
        hidden: {
          opacity: 0,
          scale: 0.96,
        },
        visible: {
          opacity: 1,
          scale: 1,
          transition: {
            duration: 0.5,
            ease: [0.22, 1, 0.36, 1],
            staggerChildren: 0.06,
            delayChildren: 0.04,
          },
        },
      }}
    >
      <motion.div
        ref={cardRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          enableCursorMotion
            ? {
                transformPerspective: 1100,
                rotateX,
                rotateY,
                y: liftY,
                scale: cardScale,
                willChange: 'transform',
              }
            : undefined
        }
        className="group/panel relative"
      >
        {/* Soft outer accretion bloom expanding smoothly on hover */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-4 rounded-[40px] blur-3xl transition-all duration-700 ${
            isEngaged
              ? 'opacity-80 scale-[1.03]'
              : 'opacity-28 group-hover/panel:opacity-65'
          } ${!prefersReducedMotion && isEngaged ? 'aether-aura-breathe' : ''}`}
          style={{
            background: hasError
              ? 'radial-gradient(ellipse at center, rgba(244, 63, 94, 0.34), transparent 68%)'
              : `radial-gradient(ellipse at center, ${theme.glowStrong}, transparent 70%)`,
          }}
        />

        {/* Precision aerospace corner reticles expanding on hover */}
        {CORNER_POSITIONS.map((positionClass, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={`pointer-events-none absolute z-20 h-4 w-4 transition-all duration-500 ease-out ${positionClass} ${
              isEngaged
                ? 'opacity-95 scale-105'
                : 'opacity-0 group-hover/panel:opacity-85'
            }`}
            style={{
              borderColor: conicAccent,
              filter: `drop-shadow(0 0 6px ${conicAccent})`,
            }}
          />
        ))}

        {/* Static adaptive hairline border base */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-px rounded-[28px] transition-all duration-500 ${
            accentActive || isSuccess || hasError
              ? 'opacity-95'
              : 'opacity-65 group-hover/panel:opacity-90'
          }`}
          style={{ background: borderGradient }}
        />

        {/* Live rotating conic orbital rim beam */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-[1.5px] rounded-[29px] transition-opacity duration-500 ${
            isEngaged || hasError
              ? 'opacity-100'
              : 'opacity-0 group-hover/panel:opacity-90'
          } ${isSubmitting ? 'aether-orbit-border-fast' : 'aether-orbit-border'}`}
          style={{
            background: `conic-gradient(from var(--aether-border-angle), transparent 0deg, transparent 220deg, ${conicAccent} 295deg, rgba(255, 255, 255, 0.92) 325deg, ${conicSecondary} 348deg, transparent 360deg)`,
          }}
        />

        {/* Smoked obsidian glass shell */}
        <div
          className="relative overflow-hidden rounded-[27px] bg-[#060812]/76 p-6 backdrop-blur-2xl transition-shadow duration-500 sm:p-8"
          style={{
            boxShadow: isEngaged
              ? `0 40px 115px -16px rgba(0, 0, 0, 0.98), 0 0 42px -16px ${hasError ? 'rgba(244, 63, 94, 0.45)' : theme.glowStrong}, inset 0 1px 0 0 rgba(255, 255, 255, 0.24)`
              : '0 32px 100px -16px rgba(0, 0, 0, 0.95), inset 0 1px 0 0 rgba(255, 255, 255, 0.16)',
          }}
        >
          {/* Inner bevel hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[1px] rounded-[26px] border border-white/[0.06] transition-colors duration-500 group-hover/panel:border-white/[0.12]"
          />

          {/* Top specular edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px opacity-75 transition-all duration-500 group-hover/panel:inset-x-6 group-hover/panel:opacity-100"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.72), transparent)',
            }}
          />

          {/* Pointer-reactive glass surface spotlight */}
          {enableCursorMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/panel:opacity-100"
              style={{ background: theme.panelSpotlight }}
            />
          )}

          {/* Inverse-tilt floating optical glare */}
          {enableCursorMotion && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1/3 opacity-0 transition-opacity duration-500 group-hover/panel:opacity-100"
              style={{
                x: glareX,
                y: glareY,
                background:
                  'radial-gradient(ellipse 38% 24% at 45% 24%, rgba(255, 255, 255, 0.085), transparent 72%)',
              }}
            />
          )}

          {/* Cursor-tracked crisp inner rim glint */}
          {enableCursorMotion && (
            <div
              aria-hidden="true"
              className="aether-edge-mask pointer-events-none absolute inset-0 rounded-[27px] p-px opacity-0 transition-opacity duration-400 group-hover/panel:opacity-100"
              style={{
                background: `radial-gradient(240px circle at var(--panel-spot-x, 50%) var(--panel-spot-y, 20%), ${conicAccent}, transparent 70%)`,
              }}
            />
          )}

          {/* Subtle top ambient aura matching active space theme */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 h-40 transition-all duration-500 ${
              isEngaged ? 'opacity-100' : 'opacity-75 group-hover/panel:opacity-95'
            }`}
            style={{
              background: `radial-gradient(ellipse 85% 65% at 30% 0%, ${theme.glowSoft}, transparent 74%)`,
            }}
          />

          {/* GSAP diagonal entrance & hover light sweep */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 opacity-0"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.12), transparent)',
            }}
          />

          <div className="relative z-10">
            <motion.div variants={panelItemVariants} className="mb-6">
              <div
                className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 transition-all duration-500 group-hover/panel:scale-[1.02] group-hover/panel:shadow-[0_0_20px_-8px_var(--aether-glow)] ${theme.badgeClass}`}
              >
                <ShieldCheck
                  className="h-3.5 w-3.5 transition-transform duration-500 group-hover/panel:rotate-6 group-hover/panel:scale-110"
                  aria-hidden="true"
                />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                  Local Simulation · Zero Backend
                </span>
              </div>

              <h2 className="font-display text-2xl font-semibold tracking-tight text-white transition-transform duration-500 group-hover/panel:translate-x-0.5 sm:text-[1.8rem]">
                Access Portal
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300/80 transition-colors duration-500 group-hover/panel:text-slate-200/90">
                Sign in to launch the reactive deep-space entry sequence.
              </p>
            </motion.div>

            <motion.div variants={panelItemVariants}>{children}</motion.div>

            <motion.div
              variants={panelItemVariants}
              className="mt-6 border-t border-white/[0.08] pt-4 text-center transition-colors duration-500 group-hover/panel:border-white/[0.15] sm:text-left"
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
