import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface PointerVector {
  x: number;
  y: number;
}

export interface LiquidOrbProps {
  pointerRef: React.RefObject<PointerVector>;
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

export function LiquidOrb({
  pointerRef,
  reducedMotion,
  compact = false,
}: LiquidOrbProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);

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

    if (reducedMotion) {
      coreUniforms.uPointer.value.set(pointer.x * 0.25, pointer.y * 0.25);
      if (rootGroupRef.current) {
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
      return;
    }

    const elapsed = state.clock.elapsedTime;
    coreUniforms.uTime.value = elapsed;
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

    const group = rootGroupRef.current;
    if (group) {
      const targetPosX = pointer.x * 0.22;
      const targetPosY = Math.sin(elapsed * 0.72) * 0.11 + pointer.y * 0.14;
      group.position.x = THREE.MathUtils.damp(group.position.x, targetPosX, 3.2, clampedDelta);
      group.position.y = THREE.MathUtils.damp(group.position.y, targetPosY, 3.2, clampedDelta);

      const targetRotY = elapsed * 0.16 + pointer.x * 0.32;
      const targetRotX = Math.sin(elapsed * 0.42) * 0.08 - pointer.y * 0.24;
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetRotY, 3.8, clampedDelta);
      group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetRotX, 3.8, clampedDelta);

      const breath = 1 + Math.sin(elapsed * 0.95) * 0.015;
      group.scale.setScalar(breath);
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = elapsed * 0.11;
      ringRef.current.rotation.x = Math.PI * 0.37 + Math.sin(elapsed * 0.35) * 0.07;
      ringRef.current.rotation.y = Math.cos(elapsed * 0.28) * 0.12 + pointer.x * 0.18;
    }

    if (coreLightRef.current) {
      coreLightRef.current.intensity = 2.4 + Math.sin(elapsed * 1.3) * 0.35;
      coreLightRef.current.position.x = pointer.x * 0.45;
      coreLightRef.current.position.y = pointer.y * 0.45;
    }
  });

  return (
    <group ref={rootGroupRef} position={[0, 0, 0]}>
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
