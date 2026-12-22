import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Orbit, Radio } from 'lucide-react';
import { ENTRANCE_TIMING } from './animations/motion';
import { AtmosphericBackdrop } from './components/background/AtmosphericBackdrop';
import { MotionControl } from './components/controls/MotionControl';
import { ThemeSwitcher } from './components/controls/ThemeSwitcher';
import {
  DEFAULT_PORTAL_INTERACTION,
  type PortalInteractionState,
} from './components/experience/orbInteraction';
import { LoginForm } from './components/login/LoginForm';
import { BlackHoleMorphIntro } from './components/login/BlackHoleMorphIntro';
import { LoginPanel } from './components/login/LoginPanel';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { SPACE_THEMES, type SpaceThemeId } from './themes/spaceThemes';

export function App() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const brandStageRef = useRef<HTMLElement>(null);
  const portalSlotRef = useRef<HTMLDivElement>(null);
  const [themeId, setThemeId] = useState<SpaceThemeId>('solar');
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [portalInteraction, setPortalInteraction] =
    useState<PortalInteractionState>(DEFAULT_PORTAL_INTERACTION);
  const [introCardReady, setIntroCardReady] = useState(prefersReducedMotion);
  const [introComplete, setIntroComplete] = useState(prefersReducedMotion);

  const activeTheme = SPACE_THEMES[themeId];

  useEffect(() => {
    if (prefersReducedMotion) {
      setIntroCardReady(true);
      setIntroComplete(true);
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--aether-accent', activeTheme.accentHex);
    root.style.setProperty('--aether-accent-secondary', activeTheme.secondaryHex);
    root.style.setProperty('--aether-accent-rgb', activeTheme.accentRgb);
    root.style.setProperty('--aether-glow', activeTheme.glowStrong);
  }, [activeTheme]);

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
            y: 20,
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
    portalInteraction.focusTarget !== 'idle' ||
    portalInteraction.buttonHovered ||
    portalInteraction.authPhase !== 'idle';

  const statusLabel =
    portalInteraction.authPhase === 'submitting'
      ? 'Engaging Warp Drive'
      : portalInteraction.authPhase === 'success'
        ? 'Event Horizon Synced'
        : portalInteraction.hasValidationError
          ? 'Signal Check Required'
          : 'Deep Space Telemetry Online';

  return (
    <main className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-hidden bg-midnight-950 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] text-aether-ice sm:px-8 sm:py-7 lg:px-14 lg:py-8">
      <AtmosphericBackdrop
        theme={activeTheme}
        interaction={portalInteraction}
        videoPlaying={videoPlaying}
      />

      {/* Minimal Floating Top Bar with Magnetic Controls */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-black/45 px-3.5 py-2 backdrop-blur-xl">
          <Orbit
            className="h-4 w-4 transition-colors duration-500"
            style={{ color: activeTheme.accentHex }}
            aria-hidden="true"
          />
          <span className="font-display text-xs font-semibold tracking-[0.26em] text-white">
            AETHER
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeSwitcher activeThemeId={themeId} onChange={setThemeId} />
          <MotionControl
            playing={videoPlaying}
            theme={activeTheme}
            onToggle={() => setVideoPlaying((prev) => !prev)}
          />
        </div>
      </header>

      {/* Main Spatial Composition: Clear Black Hole Window on Left, Smoked Glass Portal on Right */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-6 py-6 sm:gap-8 lg:grid-cols-12 lg:gap-12 lg:py-4">
        <section
          ref={brandStageRef}
          aria-label="AETHER identity"
          className="pointer-events-none flex min-h-[200px] flex-col items-center justify-between text-center sm:min-h-[250px] lg:col-span-7 lg:min-h-[540px] lg:items-start lg:text-left"
        >
          <div className="flex flex-col items-center lg:items-start">
            <div
              data-brand-badge
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/45 px-3.5 py-1.5 backdrop-blur-md"
            >
              <Radio
                className="h-3.5 w-3.5 animate-pulse transition-colors duration-500"
                style={{ color: activeTheme.accentHex }}
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-200/90 sm:text-[11px]">
                {statusLabel}
              </span>
            </div>

            <h1
              data-brand-wordmark
              className="font-display bg-gradient-to-b from-white via-slate-100 to-slate-400/85 bg-clip-text text-4xl font-semibold tracking-[0.28em] text-transparent drop-shadow-[0_6px_30px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-7xl"
            >
              AETHER
            </h1>
          </div>

          <div
            data-brand-copy
            className="hidden max-w-md space-y-3 rounded-2xl border border-white/[0.08] bg-black/35 p-4 backdrop-blur-md lg:block"
          >
            <p className="text-sm leading-relaxed tracking-wide text-slate-200/85">
              Cross the event horizon. Real-time reactive deep-space motion paired with precision magnetic controls.
            </p>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
              <span>NASA SVS 13326</span>
              <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden="true" />
              <span>Accretion Loop</span>
            </div>
          </div>
        </section>

        <div className="flex w-full justify-center lg:col-span-5 lg:justify-end">
          <div ref={portalSlotRef} className="w-full max-w-[432px]">
            <LoginPanel
              theme={activeTheme}
              accentActive={panelAccentActive}
              interaction={portalInteraction}
              introReady={introCardReady}
            >
              <LoginForm
                theme={activeTheme}
                onInteractionChange={setPortalInteraction}
              />
            </LoginPanel>
          </div>
        </div>
      </div>

      {/* Cinematic black hole singularity orb -> curved flight -> login card morph */}
      {!introComplete && (
        <BlackHoleMorphIntro
          theme={activeTheme}
          targetRef={portalSlotRef}
          onRevealCard={() => setIntroCardReady(true)}
          onComplete={() => setIntroComplete(true)}
        />
      )}

      {/* Minimal Bottom Telemetry Line */}
      <footer className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500">
        <span>Simulation Mode · Client Side Only</span>
        <span className="hidden sm:inline">Move cursor for parallax &amp; magnetic pull</span>
      </footer>
    </main>
  );
}

export default App;
