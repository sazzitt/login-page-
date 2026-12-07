import { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { fadeRevealVariants } from './animations/motion';
import { AtmosphericBackdrop } from './components/background/AtmosphericBackdrop';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

const OrbScene = lazy(() => import('./components/experience/OrbScene'));

export function App() {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden bg-midnight-950 px-6 py-10 text-aether-ice sm:py-14">
      <AtmosphericBackdrop />
      <Suspense fallback={null}>
        <OrbScene />
      </Suspense>

      <motion.header
        aria-label="AETHER identity preview"
        className="pointer-events-none relative z-10 flex max-w-xl flex-col items-center text-center"
        initial={prefersReducedMotion ? false : 'hidden'}
        animate="visible"
        variants={fadeRevealVariants}
      >
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-aether-cyan" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-slate-300/90">
            The Liquid Dimension
          </span>
        </div>

        <h1 className="font-display bg-gradient-to-b from-white via-slate-100 to-slate-400/75 bg-clip-text text-4xl font-semibold tracking-[0.34em] text-transparent sm:text-6xl sm:pl-[0.34em]">
          AETHER
        </h1>
      </motion.header>

      <motion.footer
        className="pointer-events-none relative z-10 flex max-w-md flex-col items-center text-center"
        initial={prefersReducedMotion ? false : 'hidden'}
        animate="visible"
        variants={fadeRevealVariants}
      >
        <div
          aria-hidden="true"
          className="mb-4 h-px w-40 bg-gradient-to-r from-transparent via-aether-violet/60 to-transparent"
        />
        <p className="text-xs leading-relaxed tracking-wider text-slate-400/90 sm:text-sm">
          Interactive liquid-glass core &amp; atmospheric depth field prepared for upcoming authentication interface.
        </p>
      </motion.footer>
    </main>
  );
}

export default App;
