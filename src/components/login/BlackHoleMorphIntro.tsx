import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { SpaceThemeConfig } from '../../themes/spaceThemes';

export interface BlackHoleMorphIntroProps {
  theme: SpaceThemeConfig;
  targetRef: React.RefObject<HTMLElement | null>;
  onRevealCard: () => void;
  onComplete: () => void;
}

const TRAIL_COUNT = 12;
const SPARK_COUNT = 14;

function evalQuadBezier(
  t: number,
  p0x: number,
  p0y: number,
  cx: number,
  cy: number,
  p1x: number,
  p1y: number
): { x: number; y: number } {
  const inv = 1 - t;
  return {
    x: inv * inv * p0x + 2 * inv * t * cx + t * t * p1x,
    y: inv * inv * p0y + 2 * inv * t * cy + t * t * p1y,
  };
}

function evalQuadTangent(
  t: number,
  p0x: number,
  p0y: number,
  cx: number,
  cy: number,
  p1x: number,
  p1y: number
): { dx: number; dy: number } {
  return {
    dx: 2 * (1 - t) * (cx - p0x) + 2 * t * (p1x - cx),
    dy: 2 * (1 - t) * (cy - p0y) + 2 * t * (p1y - cy),
  };
}

export function BlackHoleMorphIntro({
  theme,
  targetRef,
  onRevealCard,
  onComplete,
}: BlackHoleMorphIntroProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const originFlashRef = useRef<HTMLDivElement>(null);
  const originRingRef = useRef<HTMLDivElement>(null);
  const originRingInnerRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const orbCoreRef = useRef<HTMLDivElement>(null);
  const orbRingRef = useRef<HTMLDivElement>(null);
  const morphShellRef = useRef<HTMLDivElement>(null);
  const morphSeamRef = useRef<HTMLDivElement>(null);
  const morphShockwaveRef = useRef<HTMLDivElement>(null);
  const arcPathRef = useRef<SVGPathElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sparkRefs = useRef<(HTMLDivElement | null)[]>([]);

  const onRevealCardRef = useRef(onRevealCard);
  const onCompleteRef = useRef(onComplete);
  onRevealCardRef.current = onRevealCard;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (prefersReducedMotion) {
      onRevealCardRef.current();
      onCompleteRef.current();
      return undefined;
    }

    let cancelled = false;
    let ctx: gsap.Context | null = null;
    let rafId = 0;

    rafId = window.requestAnimationFrame(() => {
      if (cancelled) {
        return;
      }

      const targetEl = targetRef.current;
      const rootEl = rootRef.current;
      const orbEl = orbRef.current;
      const morphShellEl = morphShellRef.current;

      if (!targetEl || !rootEl || !orbEl || !morphShellEl) {
        onRevealCardRef.current();
        onCompleteRef.current();
        return;
      }

      const rect = targetEl.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40) {
        onRevealCardRef.current();
        onCompleteRef.current();
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isDesktop = vw >= 1024;

      // Align exact birth point with SpaceVideoBackground's black hole center
      const startX = isDesktop ? vw * 0.33 : vw * 0.5;
      const startY = isDesktop ? vh * 0.49 : vh * 0.47;

      // Destination is exact rendered center of the LoginPanel slot
      const endX = rect.left + rect.width / 2;
      const endY = rect.top + rect.height / 2;

      // Sweeping slingshot arc rising over the accretion disk and gliding into the card
      const ctrlX = isDesktop
        ? startX + (endX - startX) * 0.45
        : startX + Math.min(130, vw * 0.24);
      const ctrlY = isDesktop
        ? Math.min(startY, endY) - Math.min(190, vh * 0.24)
        : Math.min(startY, endY) - Math.min(110, vh * 0.14);

      const pathData = `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;

      ctx = gsap.context(() => {
        // Place origin flashes & shockwaves at black hole center
        if (originFlashRef.current) {
          gsap.set(originFlashRef.current, {
            x: startX,
            y: startY,
            xPercent: -50,
            yPercent: -50,
            scale: 0.15,
            opacity: 0,
          });
        }

        [originRingRef.current, originRingInnerRef.current].forEach((ring) => {
          if (!ring) {
            return;
          }
          gsap.set(ring, {
            x: startX,
            y: startY,
            xPercent: -50,
            yPercent: -50,
            scale: 0.15,
            opacity: 0,
          });
        });

        // Position orb at black hole center initially
        gsap.set(orbEl, {
          x: startX,
          y: startY,
          xPercent: -50,
          yPercent: -50,
          scale: 0.06,
          opacity: 0,
        });

        // Configure morphing shell centered on the card destination (starts as a glowing sphere)
        const orbMorphDiameter = 74;
        gsap.set(morphShellEl, {
          left: endX,
          top: endY,
          xPercent: -50,
          yPercent: -50,
          width: orbMorphDiameter,
          height: orbMorphDiameter,
          borderRadius: 999,
          opacity: 0,
          scale: 0.85,
        });

        if (morphShockwaveRef.current) {
          gsap.set(morphShockwaveRef.current, {
            x: endX,
            y: endY,
            xPercent: -50,
            yPercent: -50,
            scale: 0.2,
            opacity: 0,
          });
        }

        if (morphSeamRef.current) {
          gsap.set(morphSeamRef.current, {
            scaleX: 0.1,
            opacity: 0,
          });
        }

        // Prepare SVG curved trajectory ribbon
        let pathLength = 0;
        if (arcPathRef.current) {
          arcPathRef.current.setAttribute('d', pathData);
          pathLength = arcPathRef.current.getTotalLength();
          gsap.set(arcPathRef.current, {
            strokeDasharray: pathLength,
            strokeDashoffset: pathLength,
            opacity: 0,
          });
        }

        // Pre-seed radial ejection sparks around black hole center
        sparkRefs.current.forEach((spark, idx) => {
          if (!spark) {
            return;
          }
          gsap.set(spark, {
            x: startX,
            y: startY,
            xPercent: -50,
            yPercent: -50,
            scale: 0.3 + (idx % 3) * 0.25,
            opacity: 0,
          });
        });

        // Hide all trail dots initially
        trailRefs.current.forEach((dot) => {
          if (!dot) {
            return;
          }
          gsap.set(dot, {
            x: startX,
            y: startY,
            xPercent: -50,
            yPercent: -50,
            opacity: 0,
            scale: 0.2,
          });
        });

        const flight = { progress: 0 };
        const updateFlight = (): void => {
          const p = flight.progress;
          const pos = evalQuadBezier(p, startX, startY, ctrlX, ctrlY, endX, endY);
          const tan = evalQuadTangent(p, startX, startY, ctrlX, ctrlY, endX, endY);
          const angleDeg = (Math.atan2(tan.dy, tan.dx) * 180) / Math.PI;

          // Physical velocity-based squash & stretch peaking mid-arc
          const speedEnvelope = Math.sin(p * Math.PI);
          const stretchX = 1 + speedEnvelope * 0.42;
          const stretchY = 1 - speedEnvelope * 0.2;
          const sizeScale = 0.72 + p * 0.52;

          gsap.set(orbEl, {
            x: pos.x,
            y: pos.y,
            rotation: angleDeg,
            scaleX: sizeScale * stretchX,
            scaleY: sizeScale * stretchY,
          });

          // Smooth curved trail echoes lagging behind the flying singularity orb
          trailRefs.current.forEach((dot, idx) => {
            if (!dot) {
              return;
            }
            const lag = (idx + 1) * 0.026;
            const tp = Math.max(0, p - lag);
            const tPos = evalQuadBezier(tp, startX, startY, ctrlX, ctrlY, endX, endY);
            const falloff = 1 - idx / TRAIL_COUNT;
            const trailVisible = p > lag * 0.6 && p < 0.995;
            const fadeOutTail = p > 0.86 ? Math.max(0, 1 - (p - 0.86) / 0.14) : 1;

            gsap.set(dot, {
              x: tPos.x,
              y: tPos.y,
              scale: (0.28 + falloff * 0.88) * (0.65 + tp * 0.45),
              opacity: trailVisible ? falloff * 0.72 * fadeOutTail : 0,
            });
          });
        };

        const tl = gsap.timeline({
          onComplete: () => {
            if (!cancelled) {
              onCompleteRef.current();
            }
          },
        });

        // 1. Singularity Ignition inside the black hole
        if (originFlashRef.current) {
          tl.to(
            originFlashRef.current,
            {
              scale: 1.55,
              opacity: 0.95,
              duration: 0.34,
              ease: 'power2.out',
            },
            0
          ).to(
            originFlashRef.current,
            {
              scale: 2.35,
              opacity: 0,
              duration: 0.58,
              ease: 'power2.inOut',
            },
            0.34
          );
        }

        if (originRingRef.current) {
          tl.to(
            originRingRef.current,
            {
              scale: 2.25,
              opacity: 0.88,
              duration: 0.72,
              ease: 'expo.out',
            },
            0.05
          ).to(
            originRingRef.current,
            {
              scale: 3.1,
              opacity: 0,
              duration: 0.45,
              ease: 'power2.out',
            },
            0.48
          );
        }

        if (originRingInnerRef.current) {
          tl.to(
            originRingInnerRef.current,
            {
              scale: 1.65,
              opacity: 0.95,
              duration: 0.52,
              ease: 'expo.out',
            },
            0.12
          ).to(
            originRingInnerRef.current,
            {
              scale: 2.4,
              opacity: 0,
              duration: 0.36,
              ease: 'power2.out',
            },
            0.44
          );
        }

        // Radial sparks ejected off the event horizon rim
        sparkRefs.current.forEach((spark, idx) => {
          if (!spark) {
            return;
          }
          const angle = (idx / SPARK_COUNT) * Math.PI * 2 + (idx % 2) * 0.22;
          const dist = 62 + (idx % 4) * 32;
          tl.to(
            spark,
            {
              x: startX + Math.cos(angle) * dist,
              y: startY + Math.sin(angle) * dist,
              opacity: 0.92,
              scale: 0.95,
              duration: 0.42 + (idx % 3) * 0.08,
              ease: 'power2.out',
            },
            0.08 + idx * 0.014
          ).to(
            spark,
            {
              x: startX + Math.cos(angle) * (dist * 1.45),
              y: startY + Math.sin(angle) * (dist * 1.45),
              opacity: 0,
              scale: 0.1,
              duration: 0.38,
              ease: 'power1.in',
            },
            0.46 + idx * 0.014
          );
        });

        // Reveal the singularity orb emerging from the black hole
        tl.to(
          orbEl,
          {
            scale: 0.78,
            opacity: 1,
            duration: 0.36,
            ease: 'back.out(1.7)',
          },
          0.1
        );

        // Gently spin its inner gyro ring during flight
        if (orbRingRef.current) {
          tl.to(
            orbRingRef.current,
            {
              rotation: 360,
              duration: 1.45,
              ease: 'power1.inOut',
            },
            0.1
          );
        }

        // Trace the curved trajectory ribbon behind the orb
        if (arcPathRef.current && pathLength > 0) {
          tl.to(
            arcPathRef.current,
            {
              opacity: 0.55,
              duration: 0.2,
              ease: 'power1.out',
            },
            0.36
          )
            .to(
              arcPathRef.current,
              {
                strokeDashoffset: 0,
                duration: 0.98,
                ease: 'power3.inOut',
              },
              0.38
            )
            .to(
              arcPathRef.current,
              {
                opacity: 0,
                duration: 0.5,
                ease: 'power2.out',
              },
              1.12
            );
        }

        // 2. Curved Gravitational Slingshot Flight across to the login card position
        tl.to(
          flight,
          {
            progress: 1,
            duration: 1.05,
            ease: 'power3.inOut',
            onUpdate: updateFlight,
          },
          0.38
        );

        // 3. Arrival lock: orb snaps into round morph shell + emits shockwave flash
        tl.to(
          orbEl,
          {
            scaleX: 1.28,
            scaleY: 1.28,
            rotation: 0,
            duration: 0.14,
            ease: 'power2.out',
          },
          1.4
        )
          .to(
            orbEl,
            {
              scale: 0.4,
              opacity: 0,
              duration: 0.22,
              ease: 'power2.in',
            },
            1.52
          )
          .to(
            morphShellEl,
            {
              opacity: 1,
              scale: 1,
              duration: 0.18,
              ease: 'power2.out',
            },
            1.44
          );

        if (morphShockwaveRef.current) {
          tl.to(
            morphShockwaveRef.current,
            {
              scale: 2.35,
              opacity: 0.9,
              duration: 0.42,
              ease: 'expo.out',
            },
            1.44
          ).to(
            morphShockwaveRef.current,
            {
              scale: 3.3,
              opacity: 0,
              duration: 0.34,
              ease: 'power2.out',
            },
            1.76
          );
        }

        // 4. Ball physically MORPHS into the exact Login Card dimensions & rounded corners!
        tl.to(
          morphShellEl,
          {
            width: rect.width + 2,
            height: rect.height + 2,
            borderRadius: 28,
            duration: 0.62,
            ease: 'expo.inOut',
          },
          1.52
        );

        if (morphSeamRef.current) {
          tl.to(
            morphSeamRef.current,
            {
              scaleX: 1,
              opacity: 0.95,
              duration: 0.32,
              ease: 'power3.out',
            },
            1.68
          ).to(
            morphSeamRef.current,
            {
              opacity: 0,
              duration: 0.32,
              ease: 'power2.out',
            },
            2.0
          );
        }

        // Trigger real LoginPanel reveal right as morph shell locks into place
        tl.call(
          () => {
            if (!cancelled) {
              onRevealCardRef.current();
            }
          },
          undefined,
          1.96
        );

        // Smoothly dissolve morph overlay so interactive glass card takes over seamlessly
        tl.to(
          morphShellEl,
          {
            opacity: 0,
            scale: 1.02,
            duration: 0.48,
            ease: 'power2.out',
          },
          2.08
        );

        if (orbCoreRef.current) {
          tl.to(
            orbCoreRef.current,
            {
              scale: 1.45,
              duration: 0.24,
              ease: 'power2.out',
            },
            1.38
          );
        }
      }, rootRef);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      ctx?.revert();
    };
  }, [prefersReducedMotion, targetRef]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Subtle curved energy ribbon connecting the black hole to the card */}
      <svg className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="aether-bh-arc-grad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="45%" stopColor={theme.accentHex} stopOpacity="0.85" />
            <stop offset="100%" stopColor={theme.secondaryHex} stopOpacity="0.65" />
          </linearGradient>
          <filter id="aether-bh-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          ref={arcPathRef}
          fill="none"
          stroke="url(#aether-bh-arc-grad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          filter="url(#aether-bh-glow)"
        />
      </svg>

      {/* Black hole ignition flash */}
      <div
        ref={originFlashRef}
        className="absolute left-0 top-0 h-44 w-44 rounded-full blur-2xl"
        style={{
          background: `radial-gradient(circle, rgba(255,255,255,0.95) 0%, ${theme.accentHex} 38%, transparent 74%)`,
        }}
      />

      {/* Expanding gravitational shockwave rings at event horizon */}
      <div
        ref={originRingRef}
        className="absolute left-0 top-0 h-28 w-28 rounded-full border-2"
        style={{
          borderColor: theme.accentHex,
          boxShadow: `0 0 28px ${theme.glowStrong}, inset 0 0 18px ${theme.glowSoft}`,
        }}
      />
      <div
        ref={originRingInnerRef}
        className="absolute left-0 top-0 h-24 w-24 rounded-full border border-white/90"
        style={{
          boxShadow: `0 0 18px rgba(255,255,255,0.75)`,
        }}
      />

      {/* Radial ejection sparks peeling off the event horizon */}
      {Array.from({ length: SPARK_COUNT }).map((_, index) => (
        <div
          key={`spark-${index}`}
          ref={(el) => {
            sparkRefs.current[index] = el;
          }}
          className="absolute left-0 top-0 h-2 w-2 rounded-full"
          style={{
            backgroundColor: index % 2 === 0 ? '#ffffff' : theme.accentHex,
            boxShadow: `0 0 12px ${theme.accentHex}`,
          }}
        />
      ))}

      {/* Curved comet trail echoes following the exact Bezier trajectory */}
      {Array.from({ length: TRAIL_COUNT }).map((_, index) => {
        const size = Math.max(12, 40 - index * 2.2);
        return (
          <div
            key={`trail-${index}`}
            ref={(el) => {
              trailRefs.current[index] = el;
            }}
            className="absolute left-0 top-0 rounded-full"
            style={{
              width: size,
              height: size,
              background: `radial-gradient(circle, rgba(255,255,255,0.75) 0%, ${theme.accentHex} 45%, transparent 78%)`,
              filter: `blur(${Math.min(6, 1 + index * 0.45)}px)`,
            }}
          />
        );
      })}

      {/* Traveling singularity energy ball */}
      <div
        ref={orbRef}
        className="absolute left-0 top-0 h-16 w-16 rounded-full"
        style={{ willChange: 'transform, opacity' }}
      >
        {/* Outer corona glow */}
        <div
          className="absolute -inset-6 rounded-full blur-xl"
          style={{
            background: `radial-gradient(circle, ${theme.glowStrong} 0%, ${theme.glowSoft} 48%, transparent 76%)`,
          }}
        />
        {/* Rotating gyroscopic accretion ring */}
        <div
          ref={orbRingRef}
          className="absolute -inset-2 rounded-full border"
          style={{
            borderColor: 'rgba(255,255,255,0.55)',
            borderTopColor: theme.accentHex,
            borderBottomColor: theme.secondaryHex,
            boxShadow: `0 0 18px ${theme.glowStrong}`,
          }}
        />
        {/* Glossy incandescent core sphere */}
        <div
          ref={orbCoreRef}
          className="relative h-full w-full rounded-full border border-white/70"
          style={{
            background: `radial-gradient(circle at 34% 32%, #ffffff 0%, #fff7ed 20%, ${theme.accentHex} 56%, ${theme.secondaryHex} 86%, rgba(8, 10, 22, 0.96) 100%)`,
            boxShadow: `0 0 36px ${theme.glowStrong}, 0 0 70px ${theme.glowSoft}, inset -6px -8px 16px rgba(0, 0, 0, 0.55), inset 4px 4px 12px rgba(255, 255, 255, 0.85)`,
          }}
        />
      </div>

      {/* Arrival shockwave ring at the login card destination */}
      <div
        ref={morphShockwaveRef}
        className="absolute left-0 top-0 h-32 w-32 rounded-full border-2"
        style={{
          borderColor: theme.accentHex,
          boxShadow: `0 0 40px ${theme.glowStrong}, inset 0 0 24px ${theme.glowSoft}`,
        }}
      />

      {/* Morphing shell: transforms from round plasma ball → exact obsidian glass login card */}
      <div
        ref={morphShellRef}
        className="fixed overflow-hidden border backdrop-blur-2xl"
        style={{
          borderColor: `${theme.accentHex}cc`,
          background: `radial-gradient(circle at 50% 42%, ${theme.glowStrong} 0%, rgba(15, 23, 42, 0.78) 46%, rgba(6, 8, 18, 0.94) 100%)`,
          boxShadow: `0 0 65px -6px ${theme.glowStrong}, 0 32px 100px -16px rgba(0, 0, 0, 0.96), inset 0 1px 0 0 rgba(255, 255, 255, 0.55)`,
          willChange: 'width, height, border-radius, transform, opacity',
        }}
      >
        <div
          className="absolute inset-0 opacity-65"
          style={{
            background: `linear-gradient(135deg, rgba(255,255,255,0.22) 0%, transparent 40%, ${theme.glowSoft} 100%)`,
          }}
        />
        <div
          ref={morphSeamRef}
          className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 origin-center"
          style={{
            background: `linear-gradient(90deg, transparent, #ffffff, ${theme.accentHex}, #ffffff, transparent)`,
            boxShadow: `0 0 24px ${theme.accentHex}`,
          }}
        />
      </div>
    </div>
  );
}
