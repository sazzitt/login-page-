import {
  type ButtonHTMLAttributes,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { MAGNETIC_SPRING } from '../../animations/motion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

export interface MagneticButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    | 'onDrag'
    | 'onDragStart'
    | 'onDragEnd'
    | 'onAnimationStart'
    | 'onAnimationEnd'
    | 'style'
  > {
  children: ReactNode;
  strength?: number;
  innerStrength?: number;
  spotlight?: boolean;
  spotlightColor?: string;
  sheen?: boolean;
  ripple?: boolean;
  rippleColor?: string;
  borderGlow?: boolean;
  borderGlowColor?: string;
  hoverScale?: number;
  innerClassName?: string;
  disableMagnet?: boolean;
  style?: React.CSSProperties;
}

export function MagneticButton({
  children,
  className = '',
  innerClassName = '',
  strength = 0.28,
  innerStrength = 0.18,
  spotlight = true,
  spotlightColor = 'rgba(255, 255, 255, 0.22)',
  sheen = true,
  ripple = true,
  rippleColor = 'rgba(255, 255, 255, 0.34)',
  borderGlow = true,
  borderGlowColor = 'rgba(255, 255, 255, 0.65)',
  hoverScale = 1.018,
  disableMagnet = false,
  disabled = false,
  type = 'button',
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  style,
  ...rest
}: MagneticButtonProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const nextRippleIdRef = useRef(0);
  const rippleTimersRef = useRef<number[]>([]);
  const [ripples, setRipples] = useState<RippleItem[]>([]);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawInnerX = useMotionValue(0);
  const rawInnerY = useMotionValue(0);

  const springX = useSpring(rawX, MAGNETIC_SPRING.outer);
  const springY = useSpring(rawY, MAGNETIC_SPRING.outer);
  const innerX = useSpring(rawInnerX, MAGNETIC_SPRING.inner);
  const innerY = useSpring(rawInnerY, MAGNETIC_SPRING.inner);

  const enableMagnet =
    isFinePointer && !prefersReducedMotion && !disableMagnet && !disabled;
  const enableRipple = ripple && !prefersReducedMotion && !disabled;
  const enableSheen = sheen && !prefersReducedMotion && !disabled;
  const enableBorderGlow = borderGlow && isFinePointer && !disabled;

  const resetMagnet = useCallback((): void => {
    rectRef.current = null;
    rawX.set(0);
    rawY.set(0);
    rawInnerX.set(0);
    rawInnerY.set(0);
  }, [rawInnerX, rawInnerY, rawX, rawY]);

  useEffect(() => {
    if (!enableMagnet) {
      resetMagnet();
      return undefined;
    }

    const invalidateRect = (): void => {
      rectRef.current = null;
    };

    window.addEventListener('resize', invalidateRect, { passive: true });
    window.addEventListener('scroll', invalidateRect, { passive: true });
    return () => {
      window.removeEventListener('resize', invalidateRect);
      window.removeEventListener('scroll', invalidateRect);
    };
  }, [enableMagnet, resetMagnet]);

  useEffect(() => {
    return () => {
      rippleTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      rippleTimersRef.current = [];
    };
  }, []);

  const handlePointerEnter = (event: React.PointerEvent<HTMLButtonElement>): void => {
    if (buttonRef.current) {
      rectRef.current = buttonRef.current.getBoundingClientRect();
    }
    onPointerEnter?.(event);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>): void => {
    if (buttonRef.current && event.pointerType === 'mouse') {
      const rect = rectRef.current ?? buttonRef.current.getBoundingClientRect();
      rectRef.current = rect;

      const relX = event.clientX - rect.left;
      const relY = event.clientY - rect.top;

      buttonRef.current.style.setProperty('--mag-x', `${relX}px`);
      buttonRef.current.style.setProperty('--mag-y', `${relY}px`);

      if (enableMagnet) {
        const offsetX = relX - rect.width / 2;
        const offsetY = relY - rect.height / 2;
        rawX.set(offsetX * strength);
        rawY.set(offsetY * strength);
        rawInnerX.set(offsetX * innerStrength);
        rawInnerY.set(offsetY * innerStrength);
      }
    }

    onPointerMove?.(event);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>): void => {
    if (enableRipple && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const size = Math.max(rect.width, rect.height) * 2.3;
      const id = nextRippleIdRef.current++;

      setRipples((prev) => [...prev.slice(-2), { id, x, y, size }]);

      const timerId = window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
        rippleTimersRef.current = rippleTimersRef.current.filter((t) => t !== timerId);
      }, 720);
      rippleTimersRef.current.push(timerId);
    }

    onPointerDown?.(event);
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLButtonElement>): void => {
    resetMagnet();
    onPointerLeave?.(event);
  };

  return (
    <motion.button
      ref={buttonRef}
      type={type}
      disabled={disabled}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      whileHover={
        prefersReducedMotion || disabled ? undefined : { scale: hoverScale }
      }
      whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.955 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24, mass: 0.5 }}
      style={{
        ...style,
        ...(enableMagnet
          ? {
              x: springX,
              y: springY,
              willChange: 'transform',
            }
          : undefined),
      }}
      className={`group/mag relative inline-flex cursor-pointer items-center justify-center overflow-hidden select-none disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {/* Pointer-tracked radial glass spotlight */}
      {spotlight && isFinePointer && !disabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/mag:opacity-100"
          style={{
            background: `radial-gradient(140px circle at var(--mag-x, 50%) var(--mag-y, 50%), ${spotlightColor}, transparent 72%)`,
          }}
        />
      )}

      {/* Pointer-tracked perimeter edge highlight */}
      {enableBorderGlow && (
        <span
          aria-hidden="true"
          className="aether-edge-mask pointer-events-none absolute inset-0 rounded-[inherit] p-px opacity-0 transition-opacity duration-300 group-hover/mag:opacity-100"
          style={{
            background: `radial-gradient(120px circle at var(--mag-x, 50%) var(--mag-y, 50%), ${borderGlowColor}, transparent 72%)`,
          }}
        />
      )}

      {/* Diagonal specular glass sheen sweep on hover */}
      {enableSheen && (
        <span
          aria-hidden="true"
          className="aether-button-sheen pointer-events-none absolute inset-y-0 left-0 w-2/5"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.28), transparent)',
          }}
        />
      )}

      {/* Tactile click/press light ripple bursts */}
      {enableRipple &&
        ripples.map((item) => (
          <span
            key={item.id}
            aria-hidden="true"
            className="aether-ripple pointer-events-none absolute rounded-full"
            style={{
              left: item.x,
              top: item.y,
              width: item.size,
              height: item.size,
              background: `radial-gradient(circle, ${rippleColor} 0%, transparent 70%)`,
            }}
          />
        ))}

      <motion.span
        style={
          enableMagnet
            ? {
                x: innerX,
                y: innerY,
                willChange: 'transform',
              }
            : undefined
        }
        className={`relative z-10 inline-flex items-center justify-center gap-2 ${innerClassName}`}
      >
        {children}
      </motion.span>
    </motion.button>
  );
}
