import { type FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { SpaceThemeConfig } from '../../themes/spaceThemes';
import type {
  OrbFocusTarget,
  OrbInteractionState,
} from '../experience/orbInteraction';
import { MagneticButton } from '../ui/MagneticButton';
import { InputField } from './InputField';
import { SubmitButton } from './SubmitButton';

export type LoginSubmissionPhase = 'idle' | 'submitting' | 'button-success' | 'success';

export interface LoginFormProps {
  theme: SpaceThemeConfig;
  onInteractionChange?: (state: OrbInteractionState) => void;
}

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

export function LoginForm({ theme, onInteractionChange }: LoginFormProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const timerRef = useRef<number | null>(null);
  const formShakeRef = useRef<HTMLFormElement>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState<TouchedFields>({
    email: false,
    password: false,
  });
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [phase, setPhase] = useState<LoginSubmissionPhase>('idle');
  const [verifiedDemoEmail, setVerifiedDemoEmail] = useState('');
  const [focusTarget, setFocusTarget] = useState<OrbFocusTarget>('idle');
  const [buttonHovered, setButtonHovered] = useState(false);
  const [buttonPressed, setButtonPressed] = useState(false);
  const [invalidPulseCount, setInvalidPulseCount] = useState(0);

  const errors: FormErrors = {
    email:
      touched.email || submitAttempted ? validateEmail(email) : undefined,
    password:
      touched.password || submitAttempted ? validatePassword(password) : undefined,
  };

  const hasValidationError = Boolean(errors.email || errors.password);

  useEffect(() => {
    onInteractionChange?.({
      focusTarget,
      buttonHovered,
      buttonPressed,
      authPhase:
        phase === 'button-success' || phase === 'success'
          ? 'success'
          : phase === 'submitting'
            ? 'submitting'
            : 'idle',
      hasValidationError,
    });
  }, [
    buttonHovered,
    buttonPressed,
    focusTarget,
    hasValidationError,
    onInteractionChange,
    phase,
  ]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (phase !== 'idle') {
      return;
    }

    setSubmitAttempted(true);
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    if (emailError || passwordError) {
      setInvalidPulseCount((count) => count + 1);
      return;
    }

    const normalizedEmail = email.trim();
    setPhase('submitting');

    timerRef.current = window.setTimeout(() => {
      setPassword('');
      setVerifiedDemoEmail(normalizedEmail);
      setPhase('button-success');

      timerRef.current = window.setTimeout(() => {
        setPhase('success');
      }, 540);
    }, 950);
  };

  const handleFillDemo = (): void => {
    if (phase !== 'idle') {
      return;
    }
    setEmail('pilot@aether.space');
    setPassword('aether-horizon-01');
    setTouched({ email: false, password: false });
    setSubmitAttempted(false);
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
    setFocusTarget('idle');
    setButtonHovered(false);
    setButtonPressed(false);
    setInvalidPulseCount(0);
    setPhase('idle');
  };

  useEffect(() => {
    if (invalidPulseCount === 0 || prefersReducedMotion || !formShakeRef.current) {
      return undefined;
    }

    const tween = gsap.fromTo(
      formShakeRef.current,
      { x: -6 },
      {
        x: 0,
        duration: 0.36,
        ease: 'elastic.out(1.2, 0.4)',
        clearProps: 'transform',
      }
    );

    return () => {
      tween.kill();
    };
  }, [invalidPulseCount, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {phase === 'success' ? (
        <motion.div
          key="demo-success"
          role="status"
          aria-live="polite"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5 rounded-2xl border border-white/15 bg-white/[0.04] p-5 text-center backdrop-blur-md"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { scale: 0.72, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/[0.08]"
            style={{
              color: theme.accentHex,
              boxShadow: `0 0 32px -4px ${theme.glowStrong}`,
            }}
          >
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </motion.div>

          <div className="space-y-1.5">
            <p
              className="font-mono text-[11px] uppercase tracking-[0.22em]"
              style={{ color: theme.accentHex }}
            >
              Horizon Lock Confirmed
            </p>
            <h3 className="font-display text-xl font-semibold text-white">
              Simulated Access Granted
            </h3>
            <p className="text-xs leading-relaxed text-slate-300/85">
              Preview session initialized for{' '}
              <span className="font-mono text-white">{verifiedDemoEmail}</span>.
              No credentials were transmitted or stored.
            </p>
          </div>

          <MagneticButton
            strength={0.2}
            innerStrength={0.14}
            spotlightColor={theme.glowSoft}
            onClick={handleResetDemo}
            className="min-h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-slate-100 transition-colors hover:border-white/30 hover:bg-white/[0.11] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return to Portal</span>
          </MagneticButton>
        </motion.div>
      ) : (
        <motion.form
          ref={formShakeRef}
          key="demo-form"
          onSubmit={handleSubmit}
          noValidate
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4"
        >
          <InputField
            label="Email"
            name="email"
            type="email"
            value={email}
            theme={theme}
            disabled={phase !== 'idle'}
            onChange={setEmail}
            onFocusField={() => setFocusTarget('email')}
            onBlurField={() => {
              setTouched((prev) => ({ ...prev, email: true }));
              setFocusTarget((prev) => (prev === 'email' ? 'idle' : prev));
            }}
            placeholder="pilot@aether.space"
            autoComplete="email"
            error={errors.email}
          />

          <InputField
            label="Password"
            name="password"
            type="password"
            value={password}
            theme={theme}
            disabled={phase !== 'idle'}
            onChange={setPassword}
            onFocusField={() => setFocusTarget('password')}
            onBlurField={() => {
              setTouched((prev) => ({ ...prev, password: true }));
              setFocusTarget((prev) => (prev === 'password' ? 'idle' : prev));
            }}
            placeholder="Minimum 8 characters"
            autoComplete="current-password"
            error={errors.password}
          />

          <div className="space-y-2.5 pt-2">
            <SubmitButton
              theme={theme}
              status={
                phase === 'button-success'
                  ? 'success'
                  : phase === 'submitting'
                    ? 'submitting'
                    : 'idle'
              }
              onHoverChange={setButtonHovered}
              onPressChange={setButtonPressed}
              onFocusChange={(focused) => {
                setFocusTarget((prev) =>
                  focused ? 'submit' : prev === 'submit' ? 'idle' : prev
                );
              }}
            />

            <div className="flex items-center justify-center pt-1">
              <MagneticButton
                strength={0.22}
                innerStrength={0.14}
                disabled={phase !== 'idle'}
                spotlightColor={theme.glowSoft}
                onClick={handleFillDemo}
                className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-slate-300 transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 disabled:opacity-50"
              >
                <Sparkles
                  className="h-3 w-3"
                  style={{ color: theme.accentHex }}
                  aria-hidden="true"
                />
                <span>Autofill Demo Credentials</span>
              </MagneticButton>
            </div>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
