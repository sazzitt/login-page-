import { useEffect, useRef } from 'react';
import type { OrbAuthPhase } from '../experience/orbInteraction';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export interface StarfieldCanvasProps {
  tint?: string;
  authPhase?: OrbAuthPhase;
  paused?: boolean;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  speed: number;
  twinklePhase: number;
  twinkleSpeed: number;
  depth: number;
}

export function StarfieldCanvas({
  tint = '#ffe8cc',
  authPhase = 'idle',
  paused = false,
}: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const stateRef = useRef({ tint, authPhase, paused });

  useEffect(() => {
    stateRef.current = { tint, authPhase, paused };
  }, [tint, authPhase, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return undefined;
    }

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pointerX = 0;
    let pointerY = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let warpFactor = 0;

    const starCount = Math.min(180, Math.max(90, Math.floor((width * height) / 11000)));
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: Math.random() * 1.45 + 0.35,
      alpha: Math.random() * 0.65 + 0.2,
      speed: Math.random() * 0.00018 + 0.00004,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.02 + 0.006,
      depth: Math.random() * 0.8 + 0.2,
    }));

    const resize = (): void => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handlePointerMove = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse') {
        return;
      }
      targetPointerX = (event.clientX / Math.max(width, 1) - 0.5) * 2;
      targetPointerY = (event.clientY / Math.max(height, 1) - 0.5) * 2;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const renderFrame = (): void => {
      const { tint: currentTint, authPhase: currentPhase, paused: isPaused } = stateRef.current;
      const shouldAnimate = !prefersReducedMotion && !isPaused;

      pointerX += (targetPointerX - pointerX) * 0.04;
      pointerY += (targetPointerY - pointerY) * 0.04;

      const targetWarp =
        currentPhase === 'submitting' ? 1 : currentPhase === 'success' ? 0.35 : 0;
      warpFactor += (targetWarp - warpFactor) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const centerX = width * 0.36;
      const centerY = height * 0.5;

      for (const star of stars) {
        if (shouldAnimate) {
          star.twinklePhase += star.twinkleSpeed;
          star.x -= star.speed * (1 + warpFactor * 6) * star.depth;
          if (star.x < -0.02) {
            star.x = 1.02;
            star.y = Math.random();
          }
        }

        const parallaxX = pointerX * -18 * star.depth;
        const parallaxY = pointerY * -12 * star.depth;
        const sx = star.x * width + parallaxX;
        const sy = star.y * height + parallaxY;

        const twinkle = 0.7 + Math.sin(star.twinklePhase) * 0.3;
        const alpha = Math.min(1, star.alpha * twinkle + warpFactor * 0.18);

        if (warpFactor > 0.08 && shouldAnimate) {
          const dx = sx - centerX;
          const dy = sy - centerY;
          const dist = Math.hypot(dx, dy) || 1;
          const streakLen = Math.min(48, (dist / width) * 60 * warpFactor * star.depth);

          ctx.strokeStyle = currentTint;
          ctx.globalAlpha = alpha * 0.75;
          ctx.lineWidth = star.radius * 0.9;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + (dx / dist) * streakLen, sy + (dy / dist) * streakLen);
          ctx.stroke();
        } else {
          ctx.fillStyle = star.depth > 0.72 ? currentTint : '#e2e8f0';
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(sx, sy, star.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full opacity-90"
    />
  );
}
