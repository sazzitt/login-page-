import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { validationMessageVariants } from '../../animations/motion';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { SpaceThemeConfig } from '../../themes/spaceThemes';
import { MagneticButton } from '../ui/MagneticButton';

export interface InputFieldProps {
  label: string;
  name: string;
  type: 'email' | 'password';
  value: string;
  theme: SpaceThemeConfig;
  onChange: (value: string) => void;
  onFocusField?: () => void;
  onBlurField?: () => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  disabled?: boolean;
}

export function InputField({
  label,
  name,
  type,
  value,
  theme,
  onChange,
  onFocusField,
  onBlurField,
  placeholder,
  autoComplete,
  error,
  disabled = false,
}: InputFieldProps) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const prefersReducedMotion = usePrefersReducedMotion();

  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;
  const hasValue = value.length > 0;
  const hasError = Boolean(error);

  const Icon = isPassword ? Lock : Mail;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor={inputId}
          className={`text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 ${
            hasError
              ? 'text-rose-300'
              : hasValue
                ? 'text-slate-200'
                : 'text-slate-400'
          }`}
          style={!hasError && isFocused ? { color: theme.accentHex } : undefined}
        >
          {label}
        </label>
      </div>

      <div
        className={`group relative overflow-hidden rounded-xl border transition-all duration-300 ${
          hasError
            ? 'border-rose-400/55 bg-rose-950/20 shadow-[0_0_24px_-10px_rgba(251,113,133,0.45)]'
            : isFocused
              ? 'bg-white/[0.065]'
              : 'border-white/[0.11] bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]'
        }`}
        style={
          !hasError && isFocused
            ? {
                borderColor: `${theme.accentHex}99`,
                boxShadow: `0 0 28px -10px ${theme.glowStrong}`,
              }
            : undefined
        }
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          initial={false}
          animate={{ opacity: isFocused ? 1 : 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.26 }}
          style={{
            background: `radial-gradient(ellipse 90% 70% at 50% 0%, ${theme.glowSoft}, transparent 75%)`,
          }}
        />

        <div className="relative flex items-center">
          <motion.span
            aria-hidden="true"
            animate={prefersReducedMotion ? undefined : { scale: isFocused ? 1.08 : 1 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none flex items-center pl-3.5 transition-colors duration-300 ${
              hasError ? 'text-rose-300' : 'text-slate-400'
            }`}
            style={!hasError && isFocused ? { color: theme.accentHex } : undefined}
          >
            <Icon className="h-4 w-4" />
          </motion.span>

          <input
            id={inputId}
            name={name}
            type={resolvedType}
            inputMode={type === 'email' ? 'email' : undefined}
            enterKeyHint={type === 'email' ? 'next' : 'go'}
            value={value}
            disabled={disabled}
            autoComplete={autoComplete}
            placeholder={placeholder}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : undefined}
            onChange={(event) => onChange(event.target.value)}
            onFocus={() => {
              setIsFocused(true);
              onFocusField?.();
            }}
            onBlur={() => {
              setIsFocused(false);
              onBlurField?.();
            }}
            className={`min-h-12 w-full bg-transparent py-3 pl-3 text-sm text-white placeholder:text-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
              isPassword ? 'pr-12' : 'pr-4'
            }`}
          />

          {isPassword && (
            <div className="absolute right-1.5">
              <MagneticButton
                strength={0.3}
                innerStrength={0.18}
                spotlight={false}
                disabled={disabled}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-50"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={showPassword ? 'hide' : 'show'}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, scale: 0.78, rotate: -10 }
                    }
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: 0, scale: 0.78, rotate: 10 }
                    }
                    transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
                    className="flex items-center justify-center"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </motion.span>
                </AnimatePresence>
              </MagneticButton>
            </div>
          )}
        </div>

        {/* Theme-matched animated gradient underline */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-center"
          initial={false}
          animate={{
            scaleX: isFocused || hasError ? 1 : 0,
            opacity: isFocused || hasError ? 1 : 0,
          }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: hasError
              ? 'linear-gradient(90deg, rgba(244,63,94,0.2), rgba(251,113,133,0.95), rgba(244,63,94,0.2))'
              : `linear-gradient(90deg, transparent, ${theme.accentHex}, ${theme.secondaryHex}, transparent)`,
          }}
        />
      </div>

      <AnimatePresence initial={false}>
        {hasError && (
          <motion.p
            id={errorId}
            role="alert"
            aria-live="polite"
            variants={prefersReducedMotion ? undefined : validationMessageVariants}
            initial={prefersReducedMotion ? false : 'initial'}
            animate="animate"
            exit={prefersReducedMotion ? undefined : 'exit'}
            className="flex items-center gap-1.5 overflow-hidden pl-1 text-xs font-medium text-rose-300"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
