/**
 * Procedural mathematically-generated asteroid renderer.
 *
 * Combines:
 *  - Seeded PRNG (mulberry32) for unique, reproducible asteroid geometry per load
 *  - Fourier harmonic superposition + seamless periodic 2D fBm contour displacement
 *  - Power-law distributed parabolic impact craters with cosine-tapered ejecta rims
 *  - Multi-octave 2D value-noise fBm rock heightfield & ridge-noise thermal fissures
 *  - Central finite-difference surface normals with Oren-Nayar-inspired diffuse +
 *    Fresnel rim shading and chondrite basalt albedo variation
 */

interface CraterDef {
  x: number;
  y: number;
  radius: number;
  depth: number;
  ejectaHeight: number;
}

interface HarmonicTerm {
  freq: number;
  amp: number;
  phase: number;
}

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function valueNoise2D(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smoothstep(x - ix);
  const fy = smoothstep(y - iy);

  const v00 = hash2D(ix, iy, seed);
  const v10 = hash2D(ix + 1, iy, seed);
  const v01 = hash2D(ix, iy + 1, seed);
  const v11 = hash2D(ix + 1, iy + 1, seed);

  const top = v00 + (v10 - v00) * fx;
  const bottom = v01 + (v11 - v01) * fx;
  return top + (bottom - top) * fy;
}

function fbm2D(
  x: number,
  y: number,
  seed: number,
  octaves = 5,
  lacunarity = 2.05,
  persistence = 0.52
): number {
  let total = 0;
  let amplitude = 1;
  let frequency = 1;
  let norm = 0;

  for (let i = 0; i < octaves; i += 1) {
    total += valueNoise2D(x * frequency, y * frequency, seed + i * 97) * amplitude;
    norm += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }

  return total / norm;
}

function ridgedNoise2D(x: number, y: number, seed: number, octaves = 4): number {
  let total = 0;
  let amplitude = 1;
  let frequency = 1;
  let norm = 0;

  for (let i = 0; i < octaves; i += 1) {
    const n = valueNoise2D(x * frequency, y * frequency, seed + i * 131);
    const ridge = 1 - Math.abs(n * 2 - 1);
    total += ridge * ridge * amplitude;
    norm += amplitude;
    amplitude *= 0.5;
    frequency *= 2.1;
  }

  return total / norm;
}

function generateHarmonics(rng: () => number): HarmonicTerm[] {
  const terms: HarmonicTerm[] = [];
  // Triaxial elongation (k=2) + irregular boulder lobes (k=3..6)
  for (let freq = 2; freq <= 7; freq += 1) {
    const baseAmp =
      freq === 2
        ? 0.08 + rng() * 0.085
        : freq === 3
          ? 0.045 + rng() * 0.055
          : (0.04 + rng() * 0.045) / (freq * 0.62);
    terms.push({
      freq,
      amp: baseAmp,
      phase: rng() * Math.PI * 2,
    });
  }
  return terms;
}

function evalSilhouetteRadius(
  angle: number,
  baseRadius: number,
  harmonics: HarmonicTerm[],
  seed: number
): number {
  let displacement = 0;
  for (const term of harmonics) {
    displacement += term.amp * Math.cos(term.freq * angle + term.phase);
  }

  // Seamless periodic 2D fBm sampled along the unit circle for natural rock chipping
  const cx = Math.cos(angle);
  const cy = Math.sin(angle);
  const chip = (fbm2D(cx * 2.1 + 10, cy * 2.1 + 10, seed + 503, 4) - 0.5) * 0.16;

  return baseRadius * clamp(1 + displacement + chip, 0.62, 1.24);
}

function generateCraters(rng: () => number, count: number): CraterDef[] {
  const craters: CraterDef[] = [];
  // Power-law crater size distribution mirroring real asteroid surfaces
  for (let i = 0; i < count; i += 1) {
    const u = rng();
    const radius = clamp(0.055 + Math.pow(u, 2.1) * 0.21, 0.055, 0.26);
    const angle = rng() * Math.PI * 2;
    const dist = Math.sqrt(rng()) * (0.72 - radius * 0.35);
    craters.push({
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      radius,
      depth: 0.14 + radius * 0.68,
      ejectaHeight: 0.04 + radius * 0.24,
    });
  }
  // Render larger craters first, smaller micro-craters overlay naturally
  craters.sort((a, b) => b.radius - a.radius);
  return craters;
}

function sampleSurfaceHeight(
  nx: number,
  ny: number,
  edgeRatio: number,
  craters: CraterDef[],
  seed: number
): { height: number; craterMask: number; microNoise: number } {
  // Smooth ellipsoidal dome tapered to exact irregular contour boundary
  const dome = Math.sqrt(clamp(1 - edgeRatio * edgeRatio, 0, 1));

  // Multi-scale rocky topography (boulder shelves + fine regolith grain)
  const macro = (fbm2D(nx * 2.8 + 4.2, ny * 2.8 + 7.1, seed + 17, 5) - 0.5) * 0.28;
  const microNoise = fbm2D(nx * 11.5 + 1.9, ny * 11.5 + 3.7, seed + 79, 4) - 0.5;
  const detail = microNoise * 0.075;

  // Angular rock facets from ridged multifractal noise
  const ridgeFacet = (ridgedNoise2D(nx * 3.4 + 2.1, ny * 3.4 + 5.8, seed + 211, 3) - 0.5) * 0.14;

  // Superpose parabolic impact crater bowls and cosine-tapered ejecta rims
  let craterDelta = 0;
  let craterMask = 0;
  for (const c of craters) {
    const dx = nx - c.x;
    const dy = ny - c.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < c.radius) {
      const q = d / c.radius;
      // Flat-bottomed complex bowl blended with parabola
      const bowl = -(1 - q * q) * c.depth;
      craterDelta += bowl;
      craterMask = Math.max(craterMask, 1 - q * 0.85);
    } else if (d < c.radius * 1.42) {
      const t = (d - c.radius) / (c.radius * 0.42);
      const rim = Math.cos(t * Math.PI * 0.5);
      craterDelta += rim * rim * c.ejectaHeight;
    }
  }

  return {
    height: dome * 0.92 + (macro + ridgeFacet + detail) * (0.45 + 0.55 * dome) + craterDelta * dome,
    craterMask: clamp(craterMask, 0, 1),
    microNoise,
  };
}

/**
 * Generates an offscreen `<canvas>` containing a unique, shaded rocky asteroid
 * with glowing subsurface magma cracks along natural mathematical fracture ridges.
 */
export function renderProceduralAsteroidCanvas(size = 240, seed = Date.now()): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return canvas;
  }

  const rng = createSeededRng(seed);
  const harmonics = generateHarmonics(rng);
  const craters = generateCraters(rng, 11 + Math.floor(rng() * 5));

  const center = size / 2;
  const baseRadius = size * 0.36;
  const contourSamples = 256;
  const radiusLUT = new Float32Array(contourSamples);
  for (let i = 0; i < contourSamples; i += 1) {
    const theta = (i / contourSamples) * Math.PI * 2;
    radiusLUT[i] = evalSilhouetteRadius(theta, baseRadius, harmonics, seed);
  }

  const lookupContourRadius = (theta: number): number => {
    const norm = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const fIdx = (norm / (Math.PI * 2)) * contourSamples;
    const i0 = Math.floor(fIdx) % contourSamples;
    const i1 = (i0 + 1) % contourSamples;
    const frac = fIdx - Math.floor(fIdx);
    const r0 = radiusLUT[i0] ?? baseRadius;
    const r1 = radiusLUT[i1] ?? baseRadius;
    return r0 + (r1 - r0) * frac;
  };

  // Precompute heightfield for accurate finite-difference surface normals
  const heights = new Float32Array(size * size);
  const craterMasks = new Float32Array(size * size);
  const micros = new Float32Array(size * size);
  const edgeRatios = new Float32Array(size * size);

  for (let py = 0; py < size; py += 1) {
    const dy = py - center;
    const ny = dy / baseRadius;
    for (let px = 0; px < size; px += 1) {
      const dx = px - center;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const theta = Math.atan2(dy, dx);
      const maxR = lookupContourRadius(theta);
      const ratio = dist / maxR;
      const idx = py * size + px;
      edgeRatios[idx] = ratio;

      if (ratio <= 1.03) {
        const nx = dx / baseRadius;
        const sample = sampleSurfaceHeight(nx, ny, Math.min(ratio, 1), craters, seed);
        heights[idx] = sample.height;
        craterMasks[idx] = sample.craterMask;
        micros[idx] = sample.microNoise;
      }
    }
  }

  const imageData = ctx.createImageData(size, size);
  const data = imageData.data;

  // Primary grazing sunlight (3/4 solar angle) + faint warm atmospheric rim fill
  const lx = -0.58;
  const ly = -0.48;
  const lz = 0.66;
  const rimX = 0.72;
  const rimY = 0.14;
  const rimZ = 0.68;
  const normalScale = 5.4;

  for (let py = 1; py < size - 1; py += 1) {
    const ny = (py - center) / baseRadius;
    for (let px = 1; px < size - 1; px += 1) {
      const idx = py * size + px;
      const ratio = edgeRatios[idx] ?? 2;
      if (ratio > 1.015) {
        continue;
      }

      // Smooth sub-pixel anti-aliased edge alpha
      const alpha = ratio > 0.96 ? clamp((1.015 - ratio) / 0.055, 0, 1) : 1;
      if (alpha <= 0.004) {
        continue;
      }

      // Analytic surface normal via central finite differences (clamped at outer boundary)
      const hCenter = heights[idx] ?? 0;
      const hRight = (edgeRatios[idx + 1] ?? 2) <= 1.03 ? (heights[idx + 1] ?? hCenter) : hCenter;
      const hLeft = (edgeRatios[idx - 1] ?? 2) <= 1.03 ? (heights[idx - 1] ?? hCenter) : hCenter;
      const hDown = (edgeRatios[idx + size] ?? 2) <= 1.03 ? (heights[idx + size] ?? hCenter) : hCenter;
      const hUp = (edgeRatios[idx - size] ?? 2) <= 1.03 ? (heights[idx - size] ?? hCenter) : hCenter;
      const dhdx = (hRight - hLeft) * normalScale;
      const dhdy = (hDown - hUp) * normalScale;
      const invLen = 1 / Math.sqrt(dhdx * dhdx + dhdy * dhdy + 1);
      const normX = -dhdx * invLen;
      const normY = -dhdy * invLen;
      const normZ = invLen;

      // Oren-Nayar-inspired matte rocky diffuse shading (softens terminator on dusty regolith)
      const nDotL = clamp(normX * lx + normY * ly + normZ * lz, 0, 1);
      const dustyDiffuse = Math.pow(nDotL, 0.88) * 0.95;

      // Secondary warm atmospheric bounce light on opposite rim
      const bounceDot = clamp(normX * rimX + normY * rimY + normZ * rimZ, 0, 1);
      const bounceLight = Math.pow(bounceDot, 1.55) * 0.42;

      // Fresnel edge heating glow concentrated along outer chipped silhouette
      const fresnel = Math.pow(clamp(1 - normZ, 0, 1), 2.35) * smoothstep(clamp((ratio - 0.52) / 0.48, 0, 1));

      // Chondrite/basalt stony albedo with crater floor darkening & fine mineral speckle
      const nx = (px - center) / baseRadius;
      const mineral = fbm2D(nx * 5.2 + 8.4, ny * 5.2 + 2.6, seed + 353, 3);
      const cMask = craterMasks[idx] ?? 0;
      const micro = micros[idx] ?? 0;
      const baseAlbedo = (0.34 + mineral * 0.34 + micro * 0.16) * (1 - cMask * 0.32);

      // Authentic warm-grey basaltic asteroid rock RGB
      const ambient = 0.11;
      const lit = ambient + dustyDiffuse * 1.05;
      let r = (128 * baseAlbedo + 26) * lit + bounceLight * 135;
      let g = (116 * baseAlbedo + 22) * lit + bounceLight * 74;
      let b = (108 * baseAlbedo + 20) * lit + bounceLight * 36;

      // Subtle glowing orange-white incandescent ablation rim around outer rock edge
      const rimGlow = fresnel * (0.48 + bounceDot * 0.72);
      r += rimGlow * 255;
      g += rimGlow * 124;
      b += rimGlow * 32;

      // Thin organic molten magma veins carved strictly inside natural ridged fracture valleys
      const fractureField = ridgedNoise2D(nx * 3.1 + 12.7, ny * 3.1 + 4.3, seed + 613, 4);
      const secondaryCrack = ridgedNoise2D(nx * 6.0 + 3.1, ny * 6.0 + 9.4, seed + 911, 3);
      const rawVein = Math.pow(clamp(fractureField * 0.78 + secondaryCrack * 0.22, 0, 1), 12);
      const heatMask = smoothstep(clamp((0.92 - ratio) / 0.55, 0, 1)) * (0.55 + cMask * 0.45);
      const magma = clamp(rawVein * 3.8 * heatMask, 0, 1);

      if (magma > 0.02) {
        const coreWhite = Math.pow(magma, 2.2);
        r += magma * 255 + coreWhite * 140;
        g += magma * 108 + coreWhite * 175;
        b += magma * 18 + coreWhite * 90;
      }

      const pIdx = idx * 4;
      data[pIdx] = clamp(Math.round(r), 0, 255);
      data[pIdx + 1] = clamp(Math.round(g), 0, 255);
      data[pIdx + 2] = clamp(Math.round(b), 0, 255);
      data[pIdx + 3] = clamp(Math.round(alpha * 255), 0, 255);
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}
