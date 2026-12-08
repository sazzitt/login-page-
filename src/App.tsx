import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Sparkles } from 'lucide-react';
import { ENTRANCE_TIMING } from './animations/motion';
import { AtmosphericBackdrop } from './components/background/AtmosphericBackdrop';
import {
  DEFAULT_ORB_INTERACTION,
  type OrbInteractionState,
} from './components/experience/orbInteraction';
import { LoginForm } from './components/login/LoginForm';
import { LoginPanel } from './components/login/LoginPanel';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

const OrbScene = lazy(() => import('./components/experience/OrbScene'));

export function App() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const brandStageRef = useRef<HTMLElement>(null);
  const [orbInteraction, setOrbInteraction] = useState<OrbInteractionState>(
    DEFAULT_ORB_INTERACTION
  );

  useEffect(() => {
    if (prefersReducedMotion || !brandStageRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        delay: ENTRANCE_TIMING.brandDelay,
        defaults: {
          ease: 'power3.out',
        },
      });

      timeline
        .from('[data-brand-badge]', {
          opacity: 0,
          y: 12,
          duration: 0.65,
        })
        .from(
          '[data-brand-wordmark]',
          {
            opacity: 0,
            y: 18,
            duration: 0.85,
          },
          '-=0.45'
        )
        .from(
          '[data-brand-copy]',
          {
            opacity: 0,
            y: 12,
            duration: 0.65,
          },
          '-=0.5'
        );
    }, brandStageRef);

    return () => {
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  const panelAccentActive =
    orbInteraction.focusTarget !== 'idle' ||
    orbInteraction.buttonHovered ||
    orbInteraction.authPhase !== 'idle';

  return (
    <main className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-hidden bg-midnight-950 px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-aether-ice sm:px-8 sm:py-10 lg:px-14 lg:py-12">
      <AtmosphericBackdrop />
      <Suspense fallback={null}>
        <OrbScene interaction={orbInteraction} />
      </Suspense>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-4 sm:gap-6 lg:grid-cols-12 lg:gap-12">
        {/* Asymmetric Spatial Brand Stage */}
        <section
          ref={brandStageRef}
          aria-label="AETHER identity"
          className="pointer-events-none flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left"
        >
          <div
            data-brand-badge
            className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 backdrop-blur-md sm:mb-4"
          >
            <Sparkles className="h-3.5 w-3.5 text-aether-cyan" aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-300/90 sm:text-[11px] sm:tracking-[0.24em]">
              AETHER // ACCESS PORTAL
            </span>
          </div>

          <h1
            data-brand-wordmark
            className="font-display bg-gradient-to-b from-white via-slate-100 to-slate-400/80 bg-clip-text text-3xl font-semibold tracking-[0.28em] text-transparent sm:text-5xl sm:tracking-[0.3em] lg:text-6xl"
          >
            AETHER
          </h1>

          {/* Dedicated breathing space for the 3D liquid orb */}
          <div className="h-44 w-full sm:h-52 lg:h-64" aria-hidden="true" />

          <p
            data-brand-copy
            className="hidden max-w-md text-sm leading-relaxed tracking-wide text-slate-300/75 lg:block"
          >
            Suspended in midnight refraction. Step through the liquid-glass threshold into your spatial workspace.
          </p>
        </section>

        {/* Floating Liquid-Glass Authentication Column */}
        <div className="flex w-full justify-center lg:col-span-5 lg:justify-end">
          <LoginPanel accentActive={panelAccentActive} interaction={orbInteraction}>
            <LoginForm onInteractionChange={setOrbInteraction} />
          </LoginPanel>
        </div>
      </div>
    </main>
  );
}

export default App;
