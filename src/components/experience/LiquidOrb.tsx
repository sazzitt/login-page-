import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DEFAULT_ORB_INTERACTION,
  type OrbInteractionState,
} from './orbInteraction';

export interface PointerVector {
  x: number;
  y: number;
}

export interface OrbAnchorOffset {
  x: number;
  y: number;
}

export interface LiquidOrbProps {
  pointerRef: React.RefObject<PointerVector>;
  interactionRef?: React.RefObject<OrbInteractionState>;
  anchorRef?: React.RefObject<OrbAnchorOffset>;
  reducedMotion: boolean;
  compact?: boolean;
}

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vDisplacement;

  // Compact 3D harmonic turbulence for organic liquid undulation
  float liquidWave(vec3 p, float t) {
    float w1 = sin(p.x * 2.4 + t * 0.9) * cos(p.y * 2.1 - t * 0.7) * sin(p.z * 2.3 + t * 0.8);
    float w2 = sin(p.y * 3.6 - t * 1.15 + p.z * 2.7) * 0.45;
    float w3 = cos(p.z * 4.4 + t * 0.65 - p.x * 3.1) * 0.22;
    return (w1 + w2 + w3) * 0.085;
  }

  void main() {
    vec3 dir = normalize(position);
    float pointerBias = dot(dir.xy, uPointer) * 0.035;
    float disp = liquidWave(dir, uTime) + pointerBias;
    vec3 displaced = position + normal * disp;

    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);
    vLocalPos = displaced;
    vDisplacement = disp;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vDisplacement;

  void main() {
    vec3 normal = normalize(vNormalWorld);
    vec3 viewDir = normalize(vViewDir);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.35);

    // Flowing internal caustic bands
    float flowA = sin(vLocalPos.x * 3.8 + uTime * 0.8 + vLocalPos.y * 2.6);
    float flowB = cos(vLocalPos.z * 3.4 - uTime * 0.65 + vLocalPos.x * 2.1);
    float caustic = smoothstep(-0.3, 0.85, (flowA + flowB) * 0.5 + vDisplacement * 4.0);

    vec3 deepMidnight = vec3(0.035, 0.045, 0.11);
    vec3 violetGlow = vec3(0.545, 0.361, 0.965);
    vec3 cyanGlow = vec3(0.133, 0.827, 0.933);
    vec3 silverSheen = vec3(0.886, 0.925, 0.985);

    float pointerShift = clamp(0.5 + uPointer.x * 0.25 + sin(uTime * 0.35) * 0.2, 0.0, 1.0);
    vec3 accent = mix(violetGlow, cyanGlow, clamp(caustic * 0.75 + pointerShift * 0.25, 0.0, 1.0));

    vec3 baseColor = mix(deepMidnight, accent, 0.42 + caustic * 0.44);
    vec3 rimColor = mix(violetGlow, silverSheen, 0.45 + 0.35 * sin(uTime * 0.5 + vLocalPos.y * 2.0));
    vec3 finalColor = baseColor + rimColor * fresnel * 1.15;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const IRIDESCENCE_THICKNESS_RANGE: [number, number] = [180, 560];

const COLOR_VIOLET = new THREE.Color('#a78bfa');
const COLOR_CYAN = new THREE.Color('#22d3ee');
const COLOR_DEEP_VIOLET = new THREE.Color('#8b5cf6');
const COLOR_ALERT = new THREE.Color('#fb7185');

const ATTENUATION_VIOLET = new THREE.Color('#6d28d9');
const ATTENUATION_CYAN = new THREE.Color('#0891b2');
const ATTENUATION_ALERT = new THREE.Color('#be123c');

const RING_SILVER = new THREE.Color('#cbd5e1');
const RING_CYAN = new THREE.Color('#67e8f9');
const RING_ALERT = new THREE.Color('#fda4af');

function LiquidOrbComponent({
  pointerRef,
  interactionRef,
  anchorRef,
  reducedMotion,
  compact = false,
}: LiquidOrbProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const ringAngleRef = useRef(0);
  const coreTimeRef = useRef(0);
  const entranceProgressRef = useRef(reducedMotion ? 1 : 0);

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  const coreMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: coreUniforms,
        vertexShader: CORE_VERTEX_SHADER,
        fragmentShader: CORE_FRAGMENT_SHADER,
      }),
    [coreUniforms]
  );

  const glassMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#dbeafe'),
        transmission: 0.94,
        opacity: 1,
        transparent: false,
        roughness: 0.045,
        metalness: 0.02,
        ior: 1.46,
        thickness: 1.45,
        attenuationColor: new THREE.Color('#6d28d9'),
        attenuationDistance: 2.5,
        iridescence: 1,
        iridescenceIOR: 1.36,
        iridescenceThicknessRange: IRIDESCENCE_THICKNESS_RANGE,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        specularIntensity: 1.15,
        specularColor: new THREE.Color('#e0f2fe'),
        envMapIntensity: 1.65,
      }),
    []
  );

  const ringMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#cbd5e1'),
        metalness: 0.85,
        roughness: 0.16,
        iridescence: 0.9,
        iridescenceIOR: 1.32,
        iridescenceThicknessRange: IRIDESCENCE_THICKNESS_RANGE,
        envMapIntensity: 1.4,
        transparent: true,
        opacity: 0.42,
      }),
    []
  );

  useEffect(() => {
    return () => {
      coreMaterial.dispose();
      glassMaterial.dispose();
      ringMaterial.dispose();
    };
  }, [coreMaterial, glassMaterial, ringMaterial]);

  const outerSegments = compact ? 48 : 80;
  const coreDetail = compact ? 24 : 36;
  const ringSegments = compact ? 84 : 128;

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    const pointer = pointerRef.current;
    const interaction = interactionRef?.current ?? DEFAULT_ORB_INTERACTION;
    const anchor = anchorRef?.current ?? { x: 0, y: 0 };

    const isSuccess = interaction.authPhase === 'success';
    const isSubmitting = interaction.authPhase === 'submitting';
    const isSubmitActive =
      interaction.buttonHovered || interaction.focusTarget === 'submit';

    if (reducedMotion) {
      coreUniforms.uPointer.value.set(pointer.x * 0.25, pointer.y * 0.25);
      if (rootGroupRef.current) {
        rootGroupRef.current.position.x = THREE.MathUtils.damp(
          rootGroupRef.current.position.x,
          anchor.x,
          4,
          clampedDelta
        );
        rootGroupRef.current.position.y = THREE.MathUtils.damp(
          rootGroupRef.current.position.y,
          anchor.y,
          4,
          clampedDelta
        );
        rootGroupRef.current.rotation.y = THREE.MathUtils.damp(
          rootGroupRef.current.rotation.y,
          pointer.x * 0.16,
          4,
          clampedDelta
        );
        rootGroupRef.current.rotation.x = THREE.MathUtils.damp(
          rootGroupRef.current.rotation.x,
          -pointer.y * 0.12,
          4,
          clampedDelta
        );
      }
      if (coreLightRef.current) {
        const targetIntensity = isSuccess ? 3.8 : isSubmitActive ? 3.0 : 2.4;
        coreLightRef.current.intensity = THREE.MathUtils.damp(
          coreLightRef.current.intensity,
          targetIntensity,
          4,
          clampedDelta
        );
        coreLightRef.current.color.lerp(
          isSuccess ? COLOR_CYAN : COLOR_VIOLET,
          1 - Math.exp(-4 * clampedDelta)
        );
      }
      return;
    }

    const elapsed = state.clock.elapsedTime;
    const coreSpeed = isSubmitting
      ? 1.7
      : isSuccess
        ? 1.25
        : isSubmitActive
          ? 1.32
          : interaction.focusTarget === 'email'
            ? 1.15
            : interaction.focusTarget === 'password'
              ? 0.88
              : 1;
    coreTimeRef.current += clampedDelta * coreSpeed;
    coreUniforms.uTime.value = coreTimeRef.current;

    coreUniforms.uPointer.value.x = THREE.MathUtils.damp(
      coreUniforms.uPointer.value.x,
      pointer.x,
      3.5,
      clampedDelta
    );
    coreUniforms.uPointer.value.y = THREE.MathUtils.damp(
      coreUniforms.uPointer.value.y,
      pointer.y,
      3.5,
      clampedDelta
    );

    const focusTiltY =
      interaction.focusTarget === 'email' || interaction.focusTarget === 'password'
        ? 0.14
        : isSubmitActive
          ? 0.18
          : 0;

    const targetScale = interaction.buttonPressed
      ? 0.968
      : isSuccess
        ? 1.045
        : isSubmitting
          ? 1.02
          : isSubmitActive
            ? 1.022
            : 1 + Math.sin(elapsed * 0.95) * 0.015;

    if (entranceProgressRef.current < 1) {
      entranceProgressRef.current = Math.min(
        1,
        entranceProgressRef.current + clampedDelta * 0.9
      );
    }
    const entranceEase = 1 - Math.pow(1 - entranceProgressRef.current, 3);
    const entranceScaleFactor = 0.84 + 0.16 * entranceEase;

    const group = rootGroupRef.current;
    if (group) {
      const targetPosX = anchor.x + pointer.x * 0.2;
      const targetPosY =
        anchor.y + Math.sin(elapsed * 0.72) * 0.11 + pointer.y * 0.13;
      group.position.x = THREE.MathUtils.damp(group.position.x, targetPosX, 3.2, clampedDelta);
      group.position.y = THREE.MathUtils.damp(group.position.y, targetPosY, 3.2, clampedDelta);

      const targetRotY = elapsed * 0.16 + pointer.x * 0.3 + focusTiltY;
      const targetRotX = Math.sin(elapsed * 0.42) * 0.08 - pointer.y * 0.22;
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, 3.8, clampedDelta);
      group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, 3.8, clampedDelta);

      const dampedScale = THREE.MathUtils.damp(
        group.scale.x,
        targetScale * entranceScaleFactor,
        5.5,
        clampedDelta
      );
      group.scale.setScalar(dampedScale);
    }

    if (ringRef.current) {
      const ringSpeed = isSubmitting ? 0.55 : isSubmitActive ? 0.26 : isSuccess ? 0.18 : 0.11;
      ringAngleRef.current += clampedDelta * ringSpeed;
      ringRef.current.rotation.z = ringAngleRef.current;
      ringRef.current.rotation.x = Math.PI * 0.37 + Math.sin(elapsed * 0.35) * 0.07;
      ringRef.current.rotation.y = Math.cos(elapsed * 0.28) * 0.12 + pointer.x * 0.18;

      const targetRingOpacity = isSuccess || isSubmitting ? 0.68 : isSubmitActive ? 0.56 : 0.42;
      ringMaterial.opacity = THREE.MathUtils.damp(
        ringMaterial.opacity,
        targetRingOpacity,
        4,
        clampedDelta
      );
      const targetRingColor = isSuccess
        ? RING_CYAN
        : interaction.hasValidationError
          ? RING_ALERT
          : RING_SILVER;
      ringMaterial.color.lerp(targetRingColor, 1 - Math.exp(-3.5 * clampedDelta));
    }

    const targetAttenuation = isSuccess || isSubmitActive || interaction.focusTarget === 'email'
      ? ATTENUATION_CYAN
      : interaction.hasValidationError
        ? ATTENUATION_ALERT
        : ATTENUATION_VIOLET;
    glassMaterial.attenuationColor.lerp(
      targetAttenuation,
      1 - Math.exp(-3.0 * clampedDelta)
    );
    glassMaterial.attenuationDistance = THREE.MathUtils.damp(
      glassMaterial.attenuationDistance,
      isSuccess ? 3.1 : isSubmitting ? 2.9 : 2.5,
      3.2,
      clampedDelta
    );

    if (coreLightRef.current) {
      const baseIntensity = isSuccess
        ? 4.1
        : isSubmitting
          ? 3.6
          : isSubmitActive
            ? 3.2
            : interaction.focusTarget === 'password'
              ? 2.95
              : interaction.focusTarget === 'email'
                ? 2.85
                : 2.4;
      const targetIntensity = baseIntensity + Math.sin(elapsed * 1.3) * 0.3;
      coreLightRef.current.intensity = THREE.MathUtils.damp(
        coreLightRef.current.intensity,
        targetIntensity,
        4.2,
        clampedDelta
      );

      const targetColor = isSuccess
        ? COLOR_CYAN
        : interaction.hasValidationError
          ? COLOR_ALERT
          : interaction.focusTarget === 'email' || isSubmitActive
            ? COLOR_CYAN
            : interaction.focusTarget === 'password'
              ? COLOR_DEEP_VIOLET
              : COLOR_VIOLET;

      coreLightRef.current.color.lerp(targetColor, 1 - Math.exp(-3.6 * clampedDelta));
      coreLightRef.current.position.x = pointer.x * 0.45;
      coreLightRef.current.position.y = pointer.y * 0.45;
    }
  });

  return (
    <group ref={rootGroupRef} position={[0, 0, 0]} scale={reducedMotion ? 1 : 0.84}>
      {/* Internal energy light reacting subtly to pointer and liquid pulse */}
      <pointLight
        ref={coreLightRef}
        color="#a78bfa"
        intensity={2.4}
        distance={7}
        decay={2}
      />

      {/* Inner flowing liquid plasma core, refracted through the outer glass shell */}
      <mesh material={coreMaterial}>
        <icosahedronGeometry args={[0.92, coreDetail]} />
      </mesh>

      {/* Outer translucent iridescent liquid-glass shell */}
      <mesh material={glassMaterial}>
        <sphereGeometry args={[1.42, outerSegments, outerSegments]} />
      </mesh>

      {/* Precision silver-iridescent orbital contour */}
      <mesh ref={ringRef} material={ringMaterial} rotation={[Math.PI * 0.37, 0, 0]}>
        <torusGeometry args={[1.88, 0.007, 16, ringSegments]} />
      </mesh>
    </group>
  );
}

export const LiquidOrb = memo(LiquidOrbComponent);
