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

const TRAIL_COUNT = 14;
const SPARK_COUNT = 16;
const IMPACT_SPARK_COUNT = 12;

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
  const meteorRef = useRef<HTMLDivElement>(null);
  const rockRef = useRef<HTMLDivElement>(null);
  const bowShockRef = useRef<HTMLDivElement>(null);
  const morphShellRef = useRef<HTMLDivElement>(null);
  const morphSeamRef = useRef<HTMLDivElement>(null);
  const morphShockwaveRef = useRef<HTMLDivElement>(null);
  const morphShockwaveOuterRef = useRef<HTMLDivElement>(null);
  const impactFlashRef = useRef<HTMLDivElement>(null);
  const arcPathRef = useRef<SVGPathElement>(null);
  const arcSmokePathRef = useRef<SVGPathElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sparkRefs = useRef<(HTMLDivElement | null)[]>([]);
  const impactSparkRefs = useRef<(HTMLDivElement | null)[]>([]);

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
      const meteorEl = meteorRef.current;
      const morphShellEl = morphShellRef.current;

      if (!targetEl || !rootEl || !meteorEl || !morphShellEl) {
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

      // Align exact birth point with the Milky Way galactic core center
      const startX = isDesktop ? vw * 0.33 : vw * 0.5;
      const startY = isDesktop ? vh * 0.55 : vh * 0.54;

      // Destination is exact rendered center of the LoginPanel slot
      const endX = rect.left + rect.width / 2;
      const endY = rect.top + rect.height / 2;

      // High-energy slingshot entry arc sweeping out of the galaxy core toward the login card
      const ctrlX = isDesktop
        ? startX + (endX - startX) * 0.44
        : startX + Math.min(130, vw * 0.24);
      const ctrlY = isDesktop
        ? Math.min(startY, endY) - Math.min(200, vh * 0.25)
        : Math.min(startY, endY) - Math.min(115, vh * 0.14);

      const pathData = `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;

      ctx = gsap.context(() => {
        // Place galactic core burst elements at core origin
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

        // Position meteorite at galactic core initially
        gsap.set(meteorEl, {
          x: startX,
          y: startY,
          xPercent: -50,
          yPercent: -50,
          scale: 0.08,
          opacity: 0,
        });

        // Configure morphing shell centered on the card destination
        const impactDiameter = 86;
        gsap.set(morphShellEl, {
          left: endX,
          top: endY,
          xPercent: -50,
          yPercent: -50,
          width: impactDiameter,
          height: impactDiameter,
          borderRadius: 999,
          opacity: 0,
          scale: 0.85,
        });

        if (impactFlashRef.current) {
          gsap.set(impactFlashRef.current, {
            x: endX,
            y: endY,
            xPercent: -50,
            yPercent: -50,
            scale: 0.2,
            opacity: 0,
          });
        }

        [morphShockwaveRef.current, morphShockwaveOuterRef.current].forEach((ring) => {
          if (!ring) {
            return;
          }
          gsap.set(ring, {
            x: endX,
            y: endY,
            xPercent: -50,
            yPercent: -50,
            scale: 0.2,
            opacity: 0,
          });
        });

        if (morphSeamRef.current) {
          gsap.set(morphSeamRef.current, {
            scaleX: 0.1,
            opacity: 0,
          });
        }

        // Prepare SVG curved fire/smoke streak paths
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
        if (arcSmokePathRef.current) {
          arcSmokePathRef.current.setAttribute('d', pathData);
          const smokeLen = arcSmokePathRef.current.getTotalLength();
          gsap.set(arcSmokePathRef.current, {
            strokeDasharray: smokeLen,
            strokeDashoffset: smokeLen,
            opacity: 0,
          });
        }

        // Pre-seed ejection sparks around galactic core
        sparkRefs.current.forEach((spark, idx) => {
          if (!spark) {
            return;
          }
          gsap.set(spark, {
            x: startX,
            y: startY,
            xPercent: -50,
            yPercent: -50,
            scale: 0.35 + (idx % 3) * 0.22,
            opacity: 0,
          });
        });

        // Pre-seed impact debris sparks at destination center
        impactSparkRefs.current.forEach((spark) => {
          if (!spark) {
            return;
          }
          gsap.set(spark, {
            x: endX,
            y: endY,
            xPercent: -50,
            yPercent: -50,
            scale: 0.3,
            opacity: 0,
          });
        });

        // Hide fiery trail puffs initially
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

          // Grow larger as the meteorite hurtles closer to the login card
          const sizeScale = 0.68 + p * 0.56;

          gsap.set(meteorEl, {
            x: pos.x,
            y: pos.y,
            rotation: angleDeg,
            scale: sizeScale,
          });

          // Intense plasma bow-shock brightening near peak velocity
          if (bowShockRef.current) {
            const heat = Math.sin(p * Math.PI);
            gsap.set(bowShockRef.current, {
              opacity: 0.55 + heat * 0.45,
              scaleX: 0.92 + heat * 0.38,
              scaleY: 0.9 + heat * 0.16,
            });
          }

          // Multi-layered fiery plasma & smoke comet trail along the curved trajectory
          trailRefs.current.forEach((puff, idx) => {
            if (!puff) {
              return;
            }
            const lag = (idx + 1) * 0.024;
            const tp = Math.max(0, p - lag);
            const tPos = evalQuadBezier(tp, startX, startY, ctrlX, ctrlY, endX, endY);
            const falloff = 1 - idx / TRAIL_COUNT;
            const wobble =
              Math.sin(p * 26 + idx * 1.9) * (1.8 + idx * 0.45) * (1 - falloff * 0.4);
            const trailVisible = p > lag * 0.55 && p < 0.995;
            const fadeOutTail = p > 0.85 ? Math.max(0, 1 - (p - 0.85) / 0.15) : 1;

            gsap.set(puff, {
              x: tPos.x + wobble,
              y: tPos.y - wobble * 0.6,
              scale: (0.4 + falloff * 0.95) * (0.65 + tp * 0.55),
              opacity: trailVisible ? falloff * 0.86 * fadeOutTail : 0,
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

        // 1. Galactic Core Ignition Burst (Milky Way center flare)
        if (originFlashRef.current) {
          tl.to(
            originFlashRef.current,
            {
              scale: 1.75,
              opacity: 0.95,
              duration: 0.36,
              ease: 'power2.out',
            },
            0
          ).to(
            originFlashRef.current,
            {
              scale: 2.6,
              opacity: 0,
              duration: 0.62,
              ease: 'power2.inOut',
            },
            0.34
          );
        }

        if (originRingRef.current) {
          tl.to(
            originRingRef.current,
            {
              scale: 2.35,
              opacity: 0.85,
              duration: 0.72,
              ease: 'expo.out',
            },
            0.05
          ).to(
            originRingRef.current,
            {
              scale: 3.2,
              opacity: 0,
              duration: 0.48,
              ease: 'power2.out',
            },
            0.48
          );
        }

        if (originRingInnerRef.current) {
          tl.to(
            originRingInnerRef.current,
            {
              scale: 1.7,
              opacity: 0.92,
              duration: 0.5,
              ease: 'expo.out',
            },
            0.1
          ).to(
            originRingInnerRef.current,
            {
              scale: 2.5,
              opacity: 0,
              duration: 0.38,
              ease: 'power2.out',
            },
            0.44
          );
        }

        // Cosmic dust & ember sparks bursting off the Milky Way core
        sparkRefs.current.forEach((spark, idx) => {
          if (!spark) {
            return;
          }
          const angle = (idx / SPARK_COUNT) * Math.PI * 2 + (idx % 2) * 0.2;
          const dist = 58 + (idx % 4) * 34;
          tl.to(
            spark,
            {
              x: startX + Math.cos(angle) * dist,
              y: startY + Math.sin(angle) * dist,
              opacity: 0.95,
              scale: 1.0,
              duration: 0.42 + (idx % 3) * 0.08,
              ease: 'power2.out',
            },
            0.08 + idx * 0.012
          ).to(
            spark,
            {
              x: startX + Math.cos(angle) * (dist * 1.5),
              y: startY + Math.sin(angle) * (dist * 1.5),
              opacity: 0,
              scale: 0.1,
              duration: 0.4,
              ease: 'power1.in',
            },
            0.46 + idx * 0.012
          );
        });

        // Reveal tumbling rocky meteorite emerging from the galactic core
        tl.to(
          meteorEl,
          {
            scale: 0.72,
            opacity: 1,
            duration: 0.34,
            ease: 'back.out(1.6)',
          },
          0.1
        );

        // Continuously tumble the jagged rock body realistically throughout flight
        if (rockRef.current) {
          tl.to(
            rockRef.current,
            {
              rotation: 520,
              duration: 1.48,
              ease: 'power1.inOut',
            },
            0.08
          );
        }

        // Draw blazing plasma ribbon & faint atmospheric smoke wake behind the meteorite
        if (arcSmokePathRef.current) {
          tl.to(
            arcSmokePathRef.current,
            {
              opacity: 0.38,
              duration: 0.2,
              ease: 'power1.out',
            },
            0.38
          )
            .to(
              arcSmokePathRef.current,
              {
                strokeDashoffset: 0,
                duration: 1.02,
                ease: 'power3.inOut',
              },
              0.38
            )
            .to(
              arcSmokePathRef.current,
              {
                opacity: 0,
                duration: 0.58,
                ease: 'power2.out',
              },
              1.18
            );
        }

        if (arcPathRef.current && pathLength > 0) {
          tl.to(
            arcPathRef.current,
            {
              opacity: 0.72,
              duration: 0.18,
              ease: 'power1.out',
            },
            0.36
          )
            .to(
              arcPathRef.current,
              {
                strokeDashoffset: 0,
                duration: 1.0,
                ease: 'power3.inOut',
              },
              0.38
            )
            .to(
              arcPathRef.current,
              {
                opacity: 0,
                duration: 0.45,
                ease: 'power2.out',
              },
              1.14
            );
        }

        // 2. Curved Fiery Meteorite Flight across to the login card position
        tl.to(
          flight,
          {
            progress: 1,
            duration: 1.06,
            ease: 'power3.inOut',
            onUpdate: updateFlight,
          },
          0.38
        );

        // 3. Fiery Impact Flash + Dual Shockwaves + Scattering Debris Sparks
        tl.to(
          meteorEl,
          {
            scale: 1.38,
            duration: 0.1,
            ease: 'power2.out',
          },
          1.42
        ).to(
          meteorEl,
          {
            scale: 0.32,
            opacity: 0,
            duration: 0.2,
            ease: 'power2.in',
          },
          1.5
        );

        if (impactFlashRef.current) {
          tl.to(
            impactFlashRef.current,
            {
              scale: 2.1,
              opacity: 0.95,
              duration: 0.2,
              ease: 'power3.out',
            },
            1.42
          ).to(
            impactFlashRef.current,
            {
              scale: 3.1,
              opacity: 0,
              duration: 0.5,
              ease: 'power2.out',
            },
            1.6
          );
        }

        if (morphShockwaveRef.current) {
          tl.to(
            morphShockwaveRef.current,
            {
              scale: 2.6,
              opacity: 0.95,
              duration: 0.42,
              ease: 'expo.out',
            },
            1.44
          ).to(
            morphShockwaveRef.current,
            {
              scale: 3.6,
              opacity: 0,
              duration: 0.32,
              ease: 'power2.out',
            },
            1.76
          );
        }

        if (morphShockwaveOuterRef.current) {
          tl.to(
            morphShockwaveOuterRef.current,
            {
              scale: 3.3,
              opacity: 0.65,
              duration: 0.56,
              ease: 'expo.out',
            },
            1.48
          ).to(
            morphShockwaveOuterRef.current,
            {
              scale: 4.3,
              opacity: 0,
              duration: 0.38,
              ease: 'power2.out',
            },
            1.88
          );
        }

        // Debris sparks scattering sharply on meteorite impact
        impactSparkRefs.current.forEach((spark, idx) => {
          if (!spark) {
            return;
          }
          const angle = (idx / IMPACT_SPARK_COUNT) * Math.PI * 2 + 0.15;
          const dist = 95 + (idx % 4) * 46;
          tl.to(
            spark,
            {
              x: endX + Math.cos(angle) * dist,
              y: endY + Math.sin(angle) * dist,
              opacity: 0.95,
              scale: 1.05,
              duration: 0.36,
              ease: 'power3.out',
            },
            1.44
          ).to(
            spark,
            {
              x: endX + Math.cos(angle) * (dist * 1.45),
              y: endY + Math.sin(angle) * (dist * 1.45) + 18,
              opacity: 0,
              scale: 0.12,
              duration: 0.4,
              ease: 'power2.in',
            },
            1.76
          );
        });

        // 4. Molten Impact Core morphs seamlessly into exact Login Card footprint
        tl.to(
          morphShellEl,
          {
            opacity: 1,
            scale: 1,
            duration: 0.16,
            ease: 'power2.out',
          },
          1.45
        ).to(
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
              duration: 0.3,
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
            1.98
          );
        }

        // Reveal real interactive LoginPanel right as molten morph shell locks in place
        tl.call(
          () => {
            if (!cancelled) {
              onRevealCardRef.current();
            }
          },
          undefined,
          1.96
        );

        // Smoothly dissolve morph overlay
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
      {/* Blazing fire & smoke wake curved trajectory SVG */}
      <svg className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="aether-meteor-fire-grad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#dc2626" stopOpacity="0.15" />
            <stop offset="45%" stopColor="#f97316" stopOpacity="0.82" />
            <stop offset="82%" stopColor="#fde047" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>
          <filter id="aether-meteor-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          ref={arcSmokePathRef}
          fill="none"
          stroke="rgba(148, 163, 184, 0.34)"
          strokeWidth="12"
          strokeLinecap="round"
          filter="url(#aether-meteor-glow)"
        />
        <path
          ref={arcPathRef}
          fill="none"
          stroke="url(#aether-meteor-fire-grad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          filter="url(#aether-meteor-glow)"
        />
      </svg>

      {/* Milky Way core ejection flash */}
      <div
        ref={originFlashRef}
        className="absolute left-0 top-0 h-48 w-48 rounded-full blur-2xl"
        style={{
          background: `radial-gradient(circle, rgba(255,250,235,0.95) 0%, #fb923c 32%, ${theme.accentHex} 56%, transparent 76%)`,
        }}
      />

      {/* Expanding shockwave rings from galactic core */}
      <div
        ref={originRingRef}
        className="absolute left-0 top-0 h-28 w-28 rounded-full border-2"
        style={{
          borderColor: '#fdba74',
          boxShadow: `0 0 28px rgba(249, 115, 22, 0.65), inset 0 0 18px rgba(251, 146, 60, 0.35)`,
        }}
      />
      <div
        ref={originRingInnerRef}
        className="absolute left-0 top-0 h-24 w-24 rounded-full border border-amber-100/90"
        style={{
          boxShadow: '0 0 18px rgba(254, 243, 199, 0.85)',
        }}
      />

      {/* Radial ejection embers from galaxy core */}
      {Array.from({ length: SPARK_COUNT }).map((_, index) => (
        <div
          key={`spark-${index}`}
          ref={(el) => {
            sparkRefs.current[index] = el;
          }}
          className="absolute left-0 top-0 h-2 w-2 rounded-full"
          style={{
            backgroundColor:
              index % 3 === 0 ? '#fef9c3' : index % 2 === 0 ? '#fb923c' : theme.accentHex,
            boxShadow: '0 0 12px rgba(251, 146, 60, 0.9)',
          }}
        />
      ))}

      {/* Curved fiery plasma & soot tail puffs following the meteorite */}
      {Array.from({ length: TRAIL_COUNT }).map((_, index) => {
        const size = Math.max(14, 48 - index * 2.5);
        const isHot = index < 4;
        const isMid = index >= 4 && index < 9;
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
              background: isHot
                ? 'radial-gradient(circle, rgba(255,255,255,0.92) 0%, #fde047 28%, #f97316 62%, transparent 82%)'
                : isMid
                  ? 'radial-gradient(circle, #fb923c 0%, #ea580c 42%, rgba(124, 45, 18, 0.5) 70%, transparent 85%)'
                  : 'radial-gradient(circle, rgba(234, 88, 12, 0.52) 0%, rgba(51, 65, 85, 0.36) 52%, transparent 80%)',
              filter: `blur(${Math.min(8, 1.5 + index * 0.5)}px)`,
            }}
          />
        );
      })}

      {/* Tumbling Rocky Molten Meteorite with Superheated Bow-Shock */}
      <div
        ref={meteorRef}
        className="absolute left-0 top-0 h-20 w-20"
        style={{ willChange: 'transform, opacity' }}
      >
        {/* Outer blazing fire aura */}
        <div
          className="absolute -inset-6 rounded-full blur-xl"
          style={{
            background:
              'radial-gradient(circle, rgba(253, 186, 116, 0.72) 0%, rgba(234, 88, 12, 0.36) 48%, transparent 76%)',
          }}
        />

        {/* Trailing jet flame wedge locked behind the rock along travel axis */}
        <div
          className="absolute top-1/2 -left-16 h-12 w-24 -translate-y-1/2 rounded-full blur-[3px]"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(220, 38, 38, 0.55) 35%, rgba(251, 146, 60, 0.92) 72%, rgba(254, 249, 195, 0.96) 100%)',
          }}
        />

        {/* Forward white-hot atmospheric plasma bow-shock cone */}
        <div
          ref={bowShockRef}
          className="absolute top-1/2 -right-3 h-20 w-10 -translate-y-1/2 rounded-r-full"
          style={{
            background:
              'radial-gradient(ellipse at 25% 50%, rgba(255,255,255,0.95) 0%, rgba(254, 240, 138, 0.85) 32%, rgba(249, 115, 22, 0.55) 60%, transparent 82%)',
            filter: 'blur(2.5px)',
          }}
        />

        {/* Rotating jagged rocky asteroid body with craters and glowing magma fissures */}
        <div ref={rockRef} className="relative h-full w-full drop-shadow-[0_0_20px_rgba(249,115,22,0.85)]">
          <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
            <defs>
              <radialGradient id="aether-rock-body" cx="38%" cy="34%" r="68%">
                <stop offset="0%" stopColor="#a8a29e" />
                <stop offset="32%" stopColor="#57534e" />
                <stop offset="68%" stopColor="#292524" />
                <stop offset="100%" stopColor="#0c0a09" />
              </radialGradient>
              <filter id="aether-magma-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="2.2" result="mblur" />
                <feMerge>
                  <feMergeNode in="mblur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Jagged rocky silhouette */}
            <polygon
              points="52,8 73,13 88,28 92,48 86,69 70,84 48,91 26,84 12,68 9,45 19,24 34,13"
              fill="url(#aether-rock-body)"
              stroke="#fb923c"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Rocky shadow facets */}
            <polygon points="52,8 73,13 62,36 42,30" fill="rgba(255,255,255,0.14)" />
            <polygon points="88,28 92,48 72,56 62,36" fill="rgba(0,0,0,0.28)" />
            <polygon points="48,91 26,84 36,64 60,68" fill="rgba(0,0,0,0.36)" />

            {/* Realistic impact craters */}
            <ellipse
              cx="36"
              cy="34"
              rx="10"
              ry="8"
              transform="rotate(-18 36 34)"
              fill="rgba(12,10,9,0.58)"
              stroke="rgba(214,211,209,0.24)"
              strokeWidth="1.2"
            />
            <ellipse
              cx="67"
              cy="60"
              rx="9"
              ry="7"
              transform="rotate(22 67 60)"
              fill="rgba(12,10,9,0.62)"
              stroke="rgba(249,115,22,0.26)"
              strokeWidth="1.1"
            />
            <circle
              cx="46"
              cy="70"
              r="5.5"
              fill="rgba(12,10,9,0.55)"
              stroke="rgba(251,146,60,0.22)"
              strokeWidth="1"
            />

            {/* Glowing molten magma cracks cutting across the asteroid */}
            <g filter="url(#aether-magma-glow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path
                d="M24,28 L42,40 L58,36 L77,46"
                stroke="#f97316"
                strokeWidth="3.2"
              />
              <path
                d="M24,28 L42,40 L58,36 L77,46"
                stroke="#fef08a"
                strokeWidth="1.4"
              />
              <path
                d="M42,40 L48,58 L35,76"
                stroke="#ea580c"
                strokeWidth="2.6"
              />
              <path
                d="M42,40 L48,58 L35,76"
                stroke="#fef9c3"
                strokeWidth="1.1"
              />
              <path
                d="M58,36 L66,22"
                stroke="#fb923c"
                strokeWidth="2"
              />
              <path
                d="M48,58 L66,68"
                stroke="#fb923c"
                strokeWidth="1.8"
              />
            </g>
          </svg>
        </div>
      </div>

      {/* Supernova impact flash at the login card destination */}
      <div
        ref={impactFlashRef}
        className="absolute left-0 top-0 h-44 w-44 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.98) 0%, #fde047 26%, #f97316 54%, transparent 78%)',
        }}
      />

      {/* Expanding dual impact shockwaves */}
      <div
        ref={morphShockwaveRef}
        className="absolute left-0 top-0 h-32 w-32 rounded-full border-2"
        style={{
          borderColor: '#fdba74',
          boxShadow: `0 0 42px rgba(249, 115, 22, 0.8), inset 0 0 24px ${theme.glowSoft}`,
        }}
      />
      <div
        ref={morphShockwaveOuterRef}
        className="absolute left-0 top-0 h-32 w-32 rounded-full border"
        style={{
          borderColor: theme.accentHex,
          boxShadow: `0 0 28px ${theme.glowStrong}`,
        }}
      />

      {/* Scattering molten impact debris sparks */}
      {Array.from({ length: IMPACT_SPARK_COUNT }).map((_, index) => (
        <div
          key={`impact-spark-${index}`}
          ref={(el) => {
            impactSparkRefs.current[index] = el;
          }}
          className="absolute left-0 top-0 h-2.5 w-2.5 rounded-full"
          style={{
            backgroundColor: index % 2 === 0 ? '#fef08a' : '#f97316',
            boxShadow: '0 0 14px rgba(249, 115, 22, 0.95)',
          }}
        />
      ))}

      {/* Morphing shell: transforms from molten meteorite impact core → exact obsidian glass card */}
      <div
        ref={morphShellRef}
        className="fixed overflow-hidden border backdrop-blur-2xl"
        style={{
          borderColor: `${theme.accentHex}dd`,
          background: `radial-gradient(circle at 50% 42%, rgba(251, 146, 60, 0.45) 0%, rgba(15, 23, 42, 0.8) 46%, rgba(6, 8, 18, 0.95) 100%)`,
          boxShadow: `0 0 70px -6px rgba(249, 115, 22, 0.65), 0 32px 100px -16px rgba(0, 0, 0, 0.96), inset 0 1px 0 0 rgba(255, 255, 255, 0.58)`,
          willChange: 'width, height, border-radius, transform, opacity',
        }}
      >
        <div
          className="absolute inset-0 opacity-65"
          style={{
            background: `linear-gradient(135deg, rgba(255,255,255,0.24) 0%, transparent 40%, ${theme.glowSoft} 100%)`,
          }}
        />
        <div
          ref={morphSeamRef}
          className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 origin-center"
          style={{
            background: `linear-gradient(90deg, transparent, #ffffff, #fde047, ${theme.accentHex}, #ffffff, transparent)`,
            boxShadow: '0 0 24px rgba(251, 146, 60, 0.95)',
          }}
        />
      </div>
    </div>
  );
}
