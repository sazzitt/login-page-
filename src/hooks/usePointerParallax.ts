import { useEffect } from 'react';
import { type MotionValue, useMotionValue, useSpring } from 'framer-motion';
import { useFinePointer } from './useFinePointer';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export interface PointerParallaxResult {
  normX: MotionValue<number>;
  normY: MotionValue<number>;
  enabled: boolean;
}

export function usePointerParallax(stiffness = 65, damping = 22): PointerParallaxResult {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();
  const enabled = isFinePointer && !prefersReducedMotion;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const normX = useSpring(rawX, { stiffness, damping, mass: 0.9 });
  const normY = useSpring(rawY, { stiffness, damping, mass: 0.9 });

  useEffect(() => {
    if (!enabled) {
      rawX.set(0);
      rawY.set(0);
      return undefined;
    }

    const handleMove = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse') {
        return;
      }
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      rawX.set((event.clientX / w - 0.5) * 2);
      rawY.set((event.clientY / h - 0.5) * 2);
    };

    const handleLeave = (): void => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', handleLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, [enabled, rawX, rawY]);

  return { normX, normY, enabled };
}
