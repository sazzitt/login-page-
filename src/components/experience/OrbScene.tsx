import { Component, type ErrorInfo, type ReactNode, memo, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { LiquidOrb, type OrbAnchorOffset, type PointerVector } from './LiquidOrb';
import { ParticleField } from './ParticleField';
import {
  DEFAULT_ORB_INTERACTION,
  type OrbInteractionState,
} from './orbInteraction';
import { useFinePointer } from '../../hooks/useFinePointer';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled gracefully by rendering the fallback UI
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl')
    );
  } catch {
    return false;
  }
}

function useCompactViewport(breakpoint = 768): boolean {
  const [compact, setCompact] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    return window.innerWidth < breakpoint;
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }
    const handleResize = (): void => {
      setCompact(window.innerWidth < breakpoint);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [breakpoint]);

  return compact;
}

interface SceneRigProps {
  pointerRef: React.RefObject<PointerVector>;
  interactionRef: React.RefObject<OrbInteractionState>;
  reducedMotion: boolean;
  compact: boolean;
}

function SceneRig({
  pointerRef,
  interactionRef,
  reducedMotion,
  compact,
}: SceneRigProps) {
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const violetLightRef = useRef<THREE.PointLight>(null);
  const anchorRef = useRef<OrbAnchorOffset>({ x: 0, y: 0 });
  const { camera, size } = useThree();

  useEffect(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    if (!('isPerspectiveCamera' in perspective)) {
      return;
    }
    const aspect = size.width / Math.max(size.height, 1);
    perspective.position.z =
      aspect < 0.7 ? 7.1 : aspect < 0.95 ? 6.4 : compact ? 5.9 : 5.2;
    perspective.updateProjectionMatrix();

    // Asymmetric desktop anchor shifts orb cleanly into the left spatial stage;
    // compact/portrait viewports lift the orb into the upper visual window above the form
    if (size.width >= 1024 && aspect >= 1.1) {
      anchorRef.current.x = -1.18;
      anchorRef.current.y = -0.04;
    } else if (size.width < 640) {
      anchorRef.current.x = 0;
      anchorRef.current.y = 1.05;
    } else {
      anchorRef.current.x = 0;
      anchorRef.current.y = 0.82;
    }
  }, [camera, compact, size.height, size.width]);

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    const pointer = pointerRef.current;
    const interaction = interactionRef.current;

    const isSuccess = interaction.authPhase === 'success';
    const isSubmitting = interaction.authPhase === 'submitting';
    const isSubmitActive =
      interaction.buttonHovered || interaction.focusTarget === 'submit';

    if (keyLightRef.current) {
      keyLightRef.current.position.x = THREE.MathUtils.damp(
        keyLightRef.current.position.x,
        3.2 + pointer.x * 1.4,
        3,
        clampedDelta
      );
      keyLightRef.current.position.y = THREE.MathUtils.damp(
        keyLightRef.current.position.y,
        3.4 + pointer.y * 1.1,
        3,
        clampedDelta
      );
    }

    if (rimLightRef.current) {
      const elapsed = reducedMotion ? 0 : state.clock.elapsedTime;
      rimLightRef.current.position.x = THREE.MathUtils.damp(
        rimLightRef.current.position.x,
        -3.5 - pointer.x * 1.1 + Math.sin(elapsed * 0.4) * 0.4,
        2.8,
        clampedDelta
      );
      rimLightRef.current.position.y = THREE.MathUtils.damp(
        rimLightRef.current.position.y,
        -2.0 - pointer.y * 0.9,
        2.8,
        clampedDelta
      );

      const targetCyanIntensity = isSuccess
        ? 6.4
        : isSubmitting || isSubmitActive || interaction.focusTarget === 'email'
          ? 5.4
          : 4.2;
      rimLightRef.current.intensity = THREE.MathUtils.damp(
        rimLightRef.current.intensity,
        targetCyanIntensity,
        3.6,
        clampedDelta
      );
    }

    if (violetLightRef.current) {
      const targetVioletIntensity =
        interaction.focusTarget === 'password'
          ? 5.0
          : isSubmitting
            ? 4.6
            : 3.6;
      violetLightRef.current.intensity = THREE.MathUtils.damp(
        violetLightRef.current.intensity,
        targetVioletIntensity,
        3.6,
        clampedDelta
      );
    }
  });

  return (
    <>
      <ambientLight intensity={0.28} color="#cbd5e1" />
      <directionalLight
        ref={keyLightRef}
        position={[3.2, 3.4, 4.5]}
        intensity={1.7}
        color="#f8fafc"
      />
      <pointLight
        ref={rimLightRef}
        position={[-3.5, -2.0, 2.5]}
        intensity={4.2}
        distance={14}
        decay={2}
        color="#22d3ee"
      />
      <pointLight
        ref={violetLightRef}
        position={[3.0, -2.6, -2.2]}
        intensity={3.6}
        distance={12}
        decay={2}
        color="#8b5cf6"
      />

      {/* Single-frame procedural studio lightformers for authentic glass reflections */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#f8fafc"
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 2.4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#8b5cf6"
          position={[-5, 1.5, -2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#22d3ee"
          position={[5, -1.5, -1]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 3.6, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          color="#e2e8f0"
          position={[0, -4.5, 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={5}
        />
      </Environment>

      <ParticleField
        pointerRef={pointerRef}
        interactionRef={interactionRef}
        reducedMotion={reducedMotion}
        compact={compact}
      />
      <LiquidOrb
        pointerRef={pointerRef}
        interactionRef={interactionRef}
        anchorRef={anchorRef}
        reducedMotion={reducedMotion}
        compact={compact}
      />
    </>
  );
}

function StaticOrbFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] flex items-start justify-center overflow-hidden pt-24 sm:pt-28 lg:items-center lg:pt-0 lg:pr-[34vw]"
    >
      <div
        className="h-44 w-44 rounded-full border border-white/15 shadow-[0_0_90px_rgba(139,92,246,0.28)] sm:h-60 sm:w-60 lg:h-80 lg:w-80"
        style={{
          background:
            'radial-gradient(circle at 34% 30%, rgba(248, 250, 252, 0.32), rgba(34, 211, 238, 0.22) 34%, rgba(139, 92, 246, 0.26) 66%, rgba(6, 10, 20, 0.85) 100%)',
        }}
      />
    </div>
  );
}

function usePageHidden(): boolean {
  const [hidden, setHidden] = useState<boolean>(() => {
    if (typeof document === 'undefined') {
      return false;
    }
    return document.visibilityState === 'hidden';
  });

  useEffect(() => {
    if (typeof document === 'undefined') {
      return undefined;
    }
    const handleVisibility = (): void => {
      setHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return hidden;
}

export interface OrbSceneProps {
  interaction?: OrbInteractionState;
}

function OrbSceneComponent({
  interaction = DEFAULT_ORB_INTERACTION,
}: OrbSceneProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useFinePointer();
  const compact = useCompactViewport();
  const isPageHidden = usePageHidden();
  const [webglReady, setWebglReady] = useState<boolean>(() => detectWebGLSupport());
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const [canvasVisible, setCanvasVisible] = useState<boolean>(prefersReducedMotion);
  const pointerRef = useRef<PointerVector>({ x: 0, y: 0 });
  const interactionRef = useRef<OrbInteractionState>(interaction);
  const viewportRef = useRef<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? Math.max(window.innerWidth, 1) : 1,
    height: typeof window !== 'undefined' ? Math.max(window.innerHeight, 1) : 1,
  });

  useEffect(() => {
    interactionRef.current = interaction;
  }, [interaction]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const syncViewport = (): void => {
      viewportRef.current.width = Math.max(window.innerWidth, 1);
      viewportRef.current.height = Math.max(window.innerHeight, 1);
    };

    const updatePointer = (clientX: number, clientY: number): void => {
      const { width, height } = viewportRef.current;
      pointerRef.current.x = THREE.MathUtils.clamp((clientX / width) * 2 - 1, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(-((clientY / height) * 2 - 1), -1, 1);
    };

    const handlePointer = (event: PointerEvent): void => {
      updatePointer(event.clientX, event.clientY);
    };

    const handlePointerReset = (): void => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    syncViewport();
    window.addEventListener('resize', syncViewport, { passive: true });
    if (isFinePointer) {
      window.addEventListener('pointermove', handlePointer, { passive: true });
    }
    window.addEventListener('pointerdown', handlePointer, { passive: true });
    window.addEventListener('pointerleave', handlePointerReset, { passive: true });
    window.addEventListener('pointercancel', handlePointerReset, { passive: true });
    window.addEventListener('blur', handlePointerReset, { passive: true });

    return () => {
      window.removeEventListener('resize', syncViewport);
      if (isFinePointer) {
        window.removeEventListener('pointermove', handlePointer);
      }
      window.removeEventListener('pointerdown', handlePointer);
      window.removeEventListener('pointerleave', handlePointerReset);
      window.removeEventListener('pointercancel', handlePointerReset);
      window.removeEventListener('blur', handlePointerReset);
    };
  }, [isFinePointer]);

  useEffect(() => {
    if (!canvasEl) {
      return undefined;
    }

    const handleContextLost = (event: Event): void => {
      event.preventDefault();
      setWebglReady(false);
    };

    const handleContextRestored = (): void => {
      setWebglReady(true);
    };

    canvasEl.addEventListener('webglcontextlost', handleContextLost, false);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored, false);

    return () => {
      canvasEl.removeEventListener('webglcontextlost', handleContextLost, false);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored, false);
    };
  }, [canvasEl]);

  if (!webglReady) {
    return <StaticOrbFallback />;
  }

  return (
    <CanvasErrorBoundary fallback={<StaticOrbFallback />}>
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[1] overflow-hidden transition-opacity duration-1000 ease-out ${
          canvasVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <Canvas
          frameloop={isPageHidden ? 'never' : 'always'}
          dpr={compact ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0, 5.2], fov: 42, near: 0.1, far: 40 }}
          gl={{
            antialias: !compact,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            setCanvasEl(gl.domElement);
            setCanvasVisible(true);
          }}
        >
          <SceneRig
            pointerRef={pointerRef}
            interactionRef={interactionRef}
            reducedMotion={prefersReducedMotion}
            compact={compact}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}

export const OrbScene = memo(OrbSceneComponent);

export default OrbScene;
