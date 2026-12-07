import { type ReactNode, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ShieldCheck } from 'lucide-react';
import { panelItemVariants, panelStaggerVariants } from '../../animations/motion';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export interface LoginPanelProps {
  children?: ReactNode;
  accentActive?: boolean;
}

export function LoginPanel({ children, accentActive = false }: LoginPanelProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const sheenRef = useRef<HTMLDivElement>(null);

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
      {/* Subtle atmospheric refraction halo behind the glass card */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-px rounded-[28px] transition-opacity duration-500 ${
          accentActive ? 'opacity-90' : 'opacity-60'
        }`}
        style={{
          background:
            'linear-gradient(135deg, rgba(139, 92, 246, 0.35) 0%, rgba(255, 255, 255, 0.14) 38%, rgba(34, 211, 238, 0.28) 100%)',
        }}
      />

      {/* Primary layered liquid-glass shell */}
      <div className="relative overflow-hidden rounded-[27px] bg-gradient-to-b from-[#0b1224]/82 via-[#070b17]/78 to-[#050812]/88 p-5 shadow-[0_28px_90px_-18px_rgba(2,4,10,0.95),inset_0_1px_0_0_rgba(255,255,255,0.16)] backdrop-blur-xl sm:p-8 sm:backdrop-blur-2xl">
        {/* Inner top-edge specular gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-75"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 25% 0%, rgba(139, 92, 246, 0.14), transparent 70%), radial-gradient(ellipse 70% 55% at 85% 0%, rgba(34, 211, 238, 0.12), transparent 70%)',
          }}
        />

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
    </motion.section>
  );
}
