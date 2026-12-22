import { type FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { Check, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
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
  const autofillTimerRef = useRef<number | null>(null);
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
  const [autofillConfirmed, setAutofillConfirmed] = useState(false);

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
    setAutofillConfirmed(true);

    if (autofillTimerRef.current !== null) {
      window.clearTimeout(autofillTimerRef.current);
    }
    autofillTimerRef.current = window.setTimeout(() => {
      setAutofillConfirmed(false);
      autofillTimerRef.current = null;
    }, 1500);
  };

  const handleResetDemo = (): void => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (autofillTimerRef.current !== null) {
      window.clearTimeout(autofillTimerRef.current);
      autofillTimerRef.current = null;
    }
    setPassword('');
    setTouched({ email: false, password: false });
    setSubmitAttempted(false);
    setVerifiedDemoEmail('');
    setFocusTarget('idle');
    setButtonHovered(false);
    setButtonPressed(false);
    setInvalidPulseCount(0);
    setAutofillConfirmed(false);
    setPhase('idle');
  };

  useEffect(() => {
    if (invalidPulseCount === 0 || prefersReducedMotion || !formShakeRef.current) {
      return undefined;
    }

    const tween = gsap.fromTo(
      formShakeRef.current,
      { x: -7 },
      {
        x: 0,
        duration: 0.42,
        ease: 'elastic.out(1.25, 0.36)',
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
      if (autofillTimerRef.current !== null) {
        window.clearTimeout(autofillTimerRef.current);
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
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="group/success space-y-5 rounded-2xl border border-white/15 bg-white/[0.045] p-5 text-center backdrop-blur-md transition-all duration-500 hover:border-white/30 hover:bg-white/[0.065]"
        >
          <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
            {!prefersReducedMotion && (
              <span
                aria-hidden="true"
                className="aether-ping-ring absolute inset-0 rounded-full border"
                style={{ borderColor: theme.accentHex }}
              />
            )}
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.65, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/[0.09] transition-transform duration-500 group-hover/success:scale-110"
              style={{
                color: theme.accentHex,
                boxShadow: `0 0 36px -4px ${theme.glowStrong}`,
              }}
            >
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </motion.div>
          </div>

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
            hoverScale={1.022}
            spotlightColor={theme.glowSoft}
            rippleColor={theme.glowStrong}
            borderGlowColor={theme.accentHex}
            onClick={handleResetDemo}
            className="min-h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-slate-100 transition-all duration-300 hover:border-white/35 hover:bg-white/[0.12] hover:shadow-[0_12px_28px_-12px_var(--aether-glow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <RotateCcw
              className="h-3.5 w-3.5 transition-transform duration-500 ease-out group-hover/mag:-rotate-180"
              aria-hidden="true"
            />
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
            onChange={(value) => {
              setEmail(value);
              if (autofillConfirmed) {
                setAutofillConfirmed(false);
              }
            }}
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
            onChange={(value) => {
              setPassword(value);
              if (autofillConfirmed) {
                setAutofillConfirmed(false);
              }
            }}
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
                hoverScale={1.04}
                disabled={phase !== 'idle'}
                spotlightColor={theme.glowSoft}
                rippleColor={theme.glowStrong}
                borderGlowColor={theme.accentHex}
                onClick={handleFillDemo}
                className="rounded-full border border-white/12 bg-white/[0.035] px-4 py-1.5 text-[11px] font-medium tracking-wide text-slate-300 transition-all duration-300 hover:border-white/30 hover:bg-white/[0.09] hover:text-white hover:shadow-[0_0_24px_-8px_var(--aether-glow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 disabled:opacity-50"
                style={
                  autofillConfirmed
                    ? {
                        borderColor: `${theme.accentHex}aa`,
                        boxShadow: `0 0 24px -6px ${theme.glowStrong}`,
                        color: '#ffffff',
                      }
                    : undefined
                }
              >
                <AnimatePresence mode="wait" initial={false}>
                  {autofillConfirmed ? (
                    <motion.span
                      key="filled"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 5, scale: 0.92 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -5, scale: 0.92 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                      className="flex items-center gap-1.5"
                    >
                      <Check
                        className="h-3 w-3"
                        style={{ color: theme.accentHex }}
                        aria-hidden="true"
                      />
                      <span>Demo Credentials Ready</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="fill"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -5 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                      className="flex items-center gap-1.5"
                    >
                      <Sparkles
                        className="h-3 w-3 transition-transform duration-500 ease-out group-hover/mag:rotate-12 group-hover/mag:scale-125"
                        style={{ color: theme.accentHex }}
                        aria-hidden="true"
                      />
                      <span>Autofill Demo Credentials</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </MagneticButton>
            </div>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
