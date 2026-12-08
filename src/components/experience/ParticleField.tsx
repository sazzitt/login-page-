import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { PointerVector } from './LiquidOrb';
import {
  DEFAULT_ORB_INTERACTION,
  type OrbInteractionState,
} from './orbInteraction';

export interface ParticleFieldProps {
  pointerRef: React.RefObject<PointerVector>;
  interactionRef?: React.RefObject<OrbInteractionState>;
  reducedMotion: boolean;
  compact?: boolean;
}

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uParallax;

  attribute float aSize;
  attribute float aPhase;
  attribute float aDepthFactor;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;

    // Slow organic drift computed entirely on GPU
    pos.x += sin(uTime * 0.22 + aPhase) * 0.16 * aDepthFactor;
    pos.y += cos(uTime * 0.18 + aPhase * 1.3) * 0.18 * aDepthFactor;
    pos.z += sin(uTime * 0.15 + aPhase * 0.7) * 0.12;

    // Depth-weighted pointer parallax
    pos.xy += uParallax * (0.28 * aDepthFactor);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 1.0);

    gl_PointSize = aSize * uPixelRatio * (26.0 / dist);
    gl_Position = projectionMatrix * mvPosition;

    vColor = aColor;
    vAlpha = clamp(0.32 + 0.48 * aDepthFactor + 0.15 * sin(uTime * 0.45 + aPhase), 0.18, 0.85);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float d = length(centered);
    if (d > 0.5) discard;

    // Soft glowing core with smooth radial falloff
    float glow = pow(1.0 - smoothstep(0.0, 0.5, d), 2.2);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function ParticleFieldComponent({
  pointerRef,
  interactionRef,
  reducedMotion,
  compact = false,
}: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const particleTimeRef = useRef(0);
  const gl = useThree((state) => state.gl);

  const count = compact ? 72 : 140;

  const geometry = useMemo(() => {
    const rand = createSeededRandom(20261207);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const depthFactors = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const violet = new THREE.Color('#8b5cf6');
    const cyan = new THREE.Color('#22d3ee');
    const silver = new THREE.Color('#cbd5e1');

    for (let i = 0; i < count; i++) {
      // Distribute in layered depth shells avoiding the immediate orb center
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const radius = 2.6 + Math.pow(rand(), 0.8) * 6.2;

      const x = radius * Math.sin(phi) * Math.cos(theta) * 1.35;
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.92;
      const z = radius * Math.cos(phi) - 1.2;

      const idx3 = i * 3;
      positions[idx3] = x;
      positions[idx3 + 1] = y;
      positions[idx3 + 2] = z;

      // Normalized depth factor (0.35 far -> 1.15 near)
      const normalizedDepth = THREE.MathUtils.clamp((z + 7.5) / 9.5, 0.35, 1.15);
      depthFactors[i] = normalizedDepth;
      sizes[i] = 1.6 + rand() * 3.4 * normalizedDepth;
      phases[i] = rand() * Math.PI * 2;

      const paletteRoll = rand();
      const chosen =
        paletteRoll < 0.44 ? violet : paletteRoll < 0.84 ? cyan : silver;
      colors[idx3] = chosen.r;
      colors[idx3 + 1] = chosen.g;
      colors[idx3 + 2] = chosen.b;
    }

    const bufferGeometry = new THREE.BufferGeometry();
    bufferGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    bufferGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    bufferGeometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    bufferGeometry.setAttribute('aDepthFactor', new THREE.BufferAttribute(depthFactors, 1));
    bufferGeometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    return bufferGeometry;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uParallax: { value: new THREE.Vector2(0, 0) },
    }),
    [gl]
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: PARTICLE_VERTEX_SHADER,
        fragmentShader: PARTICLE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [uniforms]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    const pointer = pointerRef.current;

    uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
    uniforms.uParallax.value.x = THREE.MathUtils.damp(
      uniforms.uParallax.value.x,
      pointer.x,
      2.6,
      clampedDelta
    );
    uniforms.uParallax.value.y = THREE.MathUtils.damp(
      uniforms.uParallax.value.y,
      pointer.y,
      2.6,
      clampedDelta
    );

    if (!reducedMotion) {
      const interaction = interactionRef?.current ?? DEFAULT_ORB_INTERACTION;
      const driftScale =
        interaction.authPhase === 'submitting'
          ? 1.65
          : interaction.authPhase === 'success'
            ? 1.35
            : interaction.buttonHovered
              ? 1.25
              : 1;
      particleTimeRef.current += clampedDelta * driftScale;
      uniforms.uTime.value = particleTimeRef.current;
      if (pointsRef.current) {
        pointsRef.current.rotation.y = particleTimeRef.current * 0.015;
      }
    }
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}

export const ParticleField = memo(ParticleFieldComponent);
