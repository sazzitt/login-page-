import { type ReactNode, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import gsap from 'gsap';
import { ShieldCheck } from 'lucide-react';
import { panelItemVariants, panelStaggerVariants } from '../../animations/motion';
import type { OrbInteractionState } from '../experience/orbInteraction';
import { useFinePointer } from '../../hooks/useFinePointer';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export type GlassPanelTone =
  | 'idle'
  | 'email'
  | 'password'
  | 'submit'
  | 'error'
  | 'success';

export interface LoginPanelProps {
  children?: ReactNode;
  accentActive?: boolean;
  interaction?: OrbInteractionState;
}

function resolveGlassTone(interaction?: OrbInteractionState): GlassPanelTone {
  if (!interaction) {
    return 'idle';
  }
  if (interaction.authPhase === 'success') {
    return 'success';
  }
  if (interaction.hasValidationError) {
    return 'error';
  }
  if (interaction.buttonHovered || interaction.focusTarget === 'submit' || interaction.authPhase === 'submitting') {
    return 'submit';
  }
  if (interaction.focusTarget === 'email') {
    return 'email';
  }
  if (interaction.focusTarget === 'password') {
    return 'password';
  }
  return 'idle';
}

const BORDER_GRADIENTS: Record<GlassPanelTone, string> = {
  idle: 'linear-gradient(135deg, rgba(139, 92, 246, 0.34) 0%, rgba(255, 255, 255, 0.14) 40%, rgba(34, 211, 238, 0.26) 100%)',
  email: 'linear-gradient(135deg, rgba(34, 211, 238, 0.45) 0%, rgba(255, 255, 255, 0.2) 42%, rgba(139, 92, 246, 0.28) 100%)',
  password: 'linear-gradient(135deg, rgba(139, 92, 246, 0.5) 0%, rgba(255, 255, 255, 0.18) 42%, rgba(99, 102, 241, 0.32) 100%)',
  submit: 'linear-gradient(135deg, rgba(34, 211, 238, 0.48) 0%, rgba(226, 232, 240, 0.24) 48%, rgba(139, 92, 246, 0.45) 100%)',
  error: 'linear-gradient(135deg, rgba(251, 113, 133, 0.42) 0%, rgba(255, 255, 255, 0.14) 45%, rgba(139, 92, 246, 0.26) 100%)',
  success: 'linear-gradient(135deg, rgba(34, 211, 238, 0.56) 0%, rgba(248, 250, 252, 0.28) 50%, rgba(56, 189, 248, 0.45) 100%)',
};

const SPECULAR_BLOOMS: Record<GlassPanelTone, string> = {
  idle: 'radial-gradient(ellipse 80% 60% at 25% 0%, rgba(139, 92, 246, 0.13), transparent 70%), radial-gradient(ellipse 70% 55% at 85% 0%, rgba(34, 211, 238, 0.11), transparent 70%)',
  email: 'radial-gradient(ellipse 80% 60% at 30% 0%, rgba(34, 211, 238, 0.18), transparent 70%), radial-gradient(ellipse 70% 55% at 85% 0%, rgba(139, 92, 246, 0.1), transparent 70%)',
  password: 'radial-gradient(ellipse 80% 60% at 25% 0%, rgba(139, 92, 246, 0.2), transparent 70%), radial-gradient(ellipse 70% 55% at 80% 0%, rgba(99, 102, 241, 0.12), transparent 70%)',
  submit: 'radial-gradient(ellipse 85% 60% at 50% 0%, rgba(34, 211, 238, 0.19), rgba(139, 92, 246, 0.12) 50%, transparent 75%)',
  error: 'radial-gradient(ellipse 80% 60% at 30% 0%, rgba(251, 113, 133, 0.15), transparent 70%), radial-gradient(ellipse 70% 55% at 80% 0%, rgba(139, 92, 246, 0.08), transparent 70%)',
  success: 'radial-gradient(ellipse 90% 65% at 50% 0%, rgba(34, 211, 238, 0.24), rgba(226, 232, 240, 0.1) 50%, transparent 75%)',
};

export function LoginPanel({
  children,
  accentActive = false,
  interaction,
}: LoginPanelProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();
  const enableCursorMotion = isFinePointer && !prefersReducedMotion;
  const tone = resolveGlassTone(interaction);

  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 170, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 170, damping: 24, mass: 0.6 });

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

    // Controlled perspective response (±2deg max) to avoid motion fatigue
    rawRotateY.set(normX * 2.0);
    rawRotateX.set(-normY * 1.8);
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
          xPercent: 140,
          opacity: 0.7,
          duration: 1.8,
          delay: 0.35,
          ease: 'power2.inOut',
        }
      );
    }, sheenRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <motion.section
      aria-label="AETHER authentication portal"
      className="relative w-full max-w-[440px]"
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
                transformPerspective: 1100,
                rotateX,
                rotateY,
                willChange: 'transform',
              }
            : undefined
        }
        className="group/panel relative"
      >
        {/* Subtle atmospheric refraction border rim responding to active portal state */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-px rounded-[28px] transition-all duration-500 ${
            accentActive || tone !== 'idle'
              ? 'opacity-95'
              : 'opacity-65 group-hover/panel:opacity-85'
          }`}
          style={{
            background: BORDER_GRADIENTS[tone],
          }}
        />

        {/* Primary layered liquid-glass shell */}
        <div className="relative overflow-hidden rounded-[27px] bg-gradient-to-b from-[#0b1224]/82 via-[#070b17]/78 to-[#050812]/88 p-5 shadow-[0_28px_90px_-18px_rgba(2,4,10,0.95),inset_0_1px_0_0_rgba(255,255,255,0.16)] backdrop-blur-xl sm:p-8 sm:backdrop-blur-2xl">
          {/* Inner crisp glass bevel highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[1px] rounded-[26px] border border-white/[0.06]"
          />

          {/* Top-edge specular hairline shimmer */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-8 top-0 h-px transition-opacity duration-500 ${
              accentActive ? 'opacity-90' : 'opacity-50 group-hover/panel:opacity-75'
            }`}
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.55), transparent)',
            }}
          />

          {/* Cursor-reactive liquid glass surface illumination (fine pointer only) */}
          {enableCursorMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/panel:opacity-100"
              style={{
                background:
                  'radial-gradient(280px circle at var(--panel-spot-x, 50%) var(--panel-spot-y, 20%), rgba(34, 211, 238, 0.1), rgba(139, 92, 246, 0.06) 45%, transparent 75%)',
              }}
            />
          )}

          {/* Inner top-edge specular gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-80 transition-all duration-500"
            style={{
              background: SPECULAR_BLOOMS[tone],
            }}
          />

          {/* Subtle refractive caustic drift layer */}
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -left-1/3 h-40 w-2/3 rotate-12 rounded-full opacity-[0.045] blur-2xl"
              style={{
                background:
                  'linear-gradient(90deg, rgba(139, 92, 246, 0.7), rgba(34, 211, 238, 0.7))',
              }}
              animate={{
                x: ['0%', '65%', '0%'],
              }}
              transition={{
                duration: 14,
                repeat: Number.POSITIVE_INFINITY,
                ease: 'easeInOut',
              }}
            />
          )}

        {/* GSAP diagonal entrance specular sheen */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 opacity-0"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), transparent)',
          }}
        />

        <div className="relative z-10">
          {/* Demo badge & welcome header */}
          <motion.div variants={panelItemVariants} className="mb-6">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-aether-cyan/20 bg-aether-cyan/[0.06] px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-aether-cyan" aria-hidden="true" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/90">
                Interactive Demo · Local Only
              </span>
            </div>

            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-[1.75rem]">
              Enter AETHER
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300/80">
              Sign in to preview the spatial liquid-glass access sequence.
            </p>
          </motion.div>

          {/* Form region */}
          <motion.div variants={panelItemVariants}>{children}</motion.div>

          {/* Subtle glass footer */}
          <motion.div
            variants={panelItemVariants}
            className="mt-6 border-t border-white/10 pt-4 text-center sm:text-left"
          >
            <p className="text-[11px] leading-relaxed tracking-wide text-slate-400/85">
              Frontend portfolio simulation. No backend, cookies, or credential storage.
            </p>
          </motion.div>
        </div>
        </div>
      </motion.div>
    </motion.section>
  );
}
