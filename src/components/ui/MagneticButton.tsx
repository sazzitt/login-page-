import {
  type ButtonHTMLAttributes,
  type ReactNode,
  useEffect,
  useRef,
} from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { MAGNETIC_SPRING } from '../../animations/motion';
import { useFinePointer } from '../../hooks/useFinePointer';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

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
  disableMagnet = false,
  disabled = false,
  type = 'button',
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  style,
  ...rest
}: MagneticButtonProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawInnerX = useMotionValue(0);
  const rawInnerY = useMotionValue(0);

  const springX = useSpring(rawX, MAGNETIC_SPRING.outer);
  const springY = useSpring(rawY, MAGNETIC_SPRING.outer);
  const innerX = useSpring(rawInnerX, MAGNETIC_SPRING.inner);
  const innerY = useSpring(rawInnerY, MAGNETIC_SPRING.inner);

  const enableMagnet = isFinePointer && !prefersReducedMotion && !disableMagnet && !disabled;

  const resetMagnet = (): void => {
    rectRef.current = null;
    rawX.set(0);
    rawY.set(0);
    rawInnerX.set(0);
    rawInnerY.set(0);
  };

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enableMagnet]);

  const handlePointerEnter = (event: React.PointerEvent<HTMLButtonElement>): void => {
    if (enableMagnet && buttonRef.current) {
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
      onPointerLeave={handlePointerLeave}
      whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.965 }}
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
      {spotlight && isFinePointer && !disabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/mag:opacity-100"
          style={{
            background: `radial-gradient(120px circle at var(--mag-x, 50%) var(--mag-y, 50%), ${spotlightColor}, transparent 72%)`,
          }}
        />
      )}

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
