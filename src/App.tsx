import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { fadeRevealVariants } from './animations/motion';
import { AtmosphericBackdrop } from './components/background/AtmosphericBackdrop';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';

export function App() {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-midnight-950 px-6 py-12 text-aether-ice">
      <AtmosphericBackdrop />

      <motion.section
        aria-label="AETHER identity preview"
        className="relative z-10 flex max-w-xl flex-col items-center text-center"
        initial={prefersReducedMotion ? false : 'hidden'}
        animate="visible"
        variants={fadeRevealVariants}
      >
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-aether-cyan" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-slate-300/90">
            Architecture Foundation
          </span>
        </div>

        <h1 className="font-display bg-gradient-to-b from-white via-slate-100 to-slate-400/75 bg-clip-text text-5xl font-semibold tracking-[0.34em] text-transparent sm:text-7xl sm:pl-[0.34em]">
          AETHER
        </h1>

        <div
          aria-hidden="true"
          className="mt-6 h-px w-44 bg-gradient-to-r from-transparent via-aether-violet/60 to-transparent"
        />

        <p className="mt-6 max-w-md text-sm leading-relaxed tracking-wide text-slate-400 sm:text-base">
          Midnight atmosphere and liquid-glass typography canvas prepared for upcoming spatial and authentication layers.
        </p>
      </motion.section>
    </main>
  );
}

export default App;
