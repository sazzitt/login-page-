import { type FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { InputField } from './InputField';

export type LoginSubmissionPhase = 'idle' | 'submitting' | 'success';

interface FormErrors {
  email?: string;
  password?: string;
}

interface TouchedFields {
  email: boolean;
  password: boolean;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Enter a valid email address (e.g. pilot@aether.space).';
  }
  return undefined;
}

function validatePassword(value: string): string | undefined {
  if (!value) {
    return 'Password is required.';
  }
  if (value.length < 8) {
    return 'Use at least 8 characters for the demo access key.';
  }
  return undefined;
}

export function LoginForm() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const timerRef = useRef<number | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState<TouchedFields>({
    email: false,
    password: false,
  });
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [phase, setPhase] = useState<LoginSubmissionPhase>('idle');
  const [verifiedDemoEmail, setVerifiedDemoEmail] = useState('');

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const errors: FormErrors = {
    email:
      touched.email || submitAttempted ? validateEmail(email) : undefined,
    password:
      touched.password || submitAttempted ? validatePassword(password) : undefined,
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (phase !== 'idle') {
      return;
    }

    setSubmitAttempted(true);
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    if (emailError || passwordError) {
      return;
    }

    const normalizedEmail = email.trim();
    setPhase('submitting');

    timerRef.current = window.setTimeout(() => {
      // Clear password from memory immediately; never persist credentials
      setPassword('');
      setVerifiedDemoEmail(normalizedEmail);
      setPhase('success');
    }, 900);
  };

  const handleResetDemo = (): void => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPassword('');
    setTouched({ email: false, password: false });
    setSubmitAttempted(false);
    setVerifiedDemoEmail('');
    setPhase('idle');
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {phase === 'success' ? (
        <motion.div
          key="demo-success"
          role="status"
          aria-live="polite"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5 rounded-2xl border border-aether-cyan/25 bg-aether-cyan/[0.06] p-5 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-aether-cyan/35 bg-aether-cyan/15 text-aether-cyan shadow-[0_0_28px_-4px_rgba(34,211,238,0.55)]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-aether-cyan">
              Demo Sequence Complete
            </p>
            <h3 className="font-display text-xl font-semibold text-white">
              Simulated Access Granted
            </h3>
            <p className="text-xs leading-relaxed text-slate-300/85">
              Preview session initialized for{' '}
              <span className="font-mono text-cyan-200">{verifiedDemoEmail}</span>.
              No credentials were transmitted or stored.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-slate-100 transition-colors hover:border-aether-cyan/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aether-cyan/70"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Return to Portal
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="demo-form"
          onSubmit={handleSubmit}
          noValidate
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
          className="space-y-4"
        >
          <InputField
            label="Email"
            name="email"
            type="email"
            value={email}
            disabled={phase === 'submitting'}
            onChange={setEmail}
            onBlurField={() => setTouched((prev) => ({ ...prev, email: true }))}
            placeholder="pilot@aether.space"
            autoComplete="email"
            error={errors.email}
          />

          <InputField
            label="Password"
            name="password"
            type="password"
            value={password}
            disabled={phase === 'submitting'}
            onChange={setPassword}
            onBlurField={() => setTouched((prev) => ({ ...prev, password: true }))}
            placeholder="Minimum 8 characters"
            autoComplete="current-password"
            error={errors.password}
          />

          <div className="pt-2">
            <button
              type="submit"
              disabled={phase === 'submitting'}
              aria-busy={phase === 'submitting'}
              className="min-h-12 w-full rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-medium tracking-wide text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aether-cyan/70 disabled:cursor-wait disabled:opacity-75"
            >
              {phase === 'submitting' ? 'Verifying Demo Sequence...' : 'Enter Demo Portal'}
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
