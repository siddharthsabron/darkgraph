import * as THREE from 'three';
import {
  COLORS,
  ADAM_ERAS,
  EVA_ERAS,
  FRACTURE_POINT,
  LOOPHOLE_POINT,
  ORIGIN_ANCHOR,
  sampleAdamRing,
  sampleEvaRing,
  sampleOriginAxis
} from '../data/coordinates.js';
import {
  knotParticleVertexShader,
  knotParticleFragmentShader,
  curveTubeVertexShader,
  curveTubeFragmentShader,
  rainAshVertexShader,
  rainAshFragmentShader
} from './shaders.js';

function createRng(seed = 19711108) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Sample a point on one of the Quantum Loophole filaments bridging
 * the 27.06.2020 Apocalypse intersection [0, 5.4, 0] with the 1986 fracture [3.2, 0, 0]
 * and both twin lobes.
 */
function sampleLoopholeFilament(branchIndex, t) {
  const angle = t * Math.PI * 2;
  const [lx, ly, lz] = LOOPHOLE_POINT;
  const [fx, fy, fz] = FRACTURE_POINT;

  if (branchIndex === 0) {
    // Primary Apocalypse infinity-knot bridge around [0, 5.4, 0]
    const rx = 2.65 * Math.sin(angle);
    const ry = 1.15 * Math.sin(angle * 2.0) * 0.72;
    const rz = 1.85 * Math.cos(angle) * Math.sin(angle);
    return [lx + rx, ly + ry, lz + rz];
  }

  if (branchIndex === 1) {
    // Quantum bifurcation arc descending from Loophole [0, 5.4, 0] -> Fracture [3.2, 0, 0] -> Origin [0, 0, 0]
    const u = t;
    if (u < 0.5) {
      const k = u * 2.0;
      const arc = Math.sin(k * Math.PI);
      return [
        lx + (fx - lx) * k + arc * 1.15,
        ly + (fy - ly) * k + arc * 0.65,
        lz + (fz - lz) * k + Math.sin(k * Math.PI * 2.0) * 1.35
      ];
    }
    const k = (u - 0.5) * 2.0;
    const arc = Math.sin(k * Math.PI);
    return [
      fx + (ORIGIN_ANCHOR[0] - fx) * k,
      fy + (ORIGIN_ANCHOR[1] - fy) * k + arc * 1.45,
      fz + (ORIGIN_ANCHOR[2] - fz) * k - Math.sin(k * Math.PI * 2.0) * 1.15
    ];
  }

  // Secondary vertical quantum standing-wave halo at [0, 5.4, 0]
  const rad = 1.55 + 0.35 * Math.cos(angle * 3.0);
  return [
    lx + Math.cos(angle) * rad * 0.85,
    ly + Math.sin(angle) * 1.45,
    lz + Math.sin(angle * 2.0) * 1.1
  ];
}

/**
 * Build the 160k+ (desktop) / ~56k (touch) GPU Points geometry for the entire knot.
 */
export function buildKnotParticles(isTouch = false) {
  const counts = isTouch
    ? { adam: 23800, eva: 23800, origin: 4900, loophole: 3500 } // 56,000
    : { adam: 68500, eva: 68500, origin: 14000, loophole: 10000 }; // 161,000

  const total = counts.adam + counts.eva + counts.origin + counts.loophole;

  const positions = new Float32Array(total * 3);
  const targetPositions = new Float32Array(total * 3);
  const worldIds = new Float32Array(total);
  const seeds = new Float32Array(total);
  const sizes = new Float32Array(total);
  const colors = new Float32Array(total * 3);
  const motifGroups = new Float32Array(total);

  const rng = createRng(19711108);

  const cAdam = new THREE.Color(COLORS.ADAM);
  const cAdamDeep = new THREE.Color(0xc48224);
  const cEva = new THREE.Color(COLORS.EVA);
  const cEvaDeep = new THREE.Color(0x4b93d6);
  const cOrigin = new THREE.Color(COLORS.ORIGIN);
  const cLoophole = new THREE.Color(COLORS.LOOPHOLE);
  const tmpColor = new THREE.Color();

  let idx = 0;

  const writeParticle = (
    px,
    py,
    pz,
    tx,
    ty,
    tz,
    worldId,
    seed,
    size,
    color,
    motifGroup
  ) => {
    const i3 = idx * 3;
    positions[i3] = px;
    positions[i3 + 1] = py;
    positions[i3 + 2] = pz;

    targetPositions[i3] = tx;
    targetPositions[i3 + 1] = ty;
    targetPositions[i3 + 2] = tz;

    worldIds[idx] = worldId;
    seeds[idx] = seed;
    sizes[idx] = size;

    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;

    motifGroups[idx] = motifGroup;
    idx++;
  };

  // 1. Adam's 6 left-handed helical 33-year rings (worldId = 1.0)
  for (let i = 0; i < counts.adam; i++) {
    const eraIndex = i % ADAM_ERAS.length;
    const t = rng();
    const [bx, by, bz] = sampleAdamRing(eraIndex, t);

    // Gaussian-weighted tight filament core + sparse atmospheric aura
    const r = Math.pow(rng(), 2.2) * (rng() < 0.84 ? 0.24 : 0.72);
    const phi = rng() * Math.PI * 2;
    const cosTheta = rng() * 2 - 1;
    const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));

    const px = bx + r * sinTheta * Math.cos(phi);
    const py = by + r * sinTheta * Math.sin(phi);
    const pz = bz + r * cosTheta;

    const shade = rng();
    tmpColor.copy(cAdamDeep).lerp(cAdam, 0.35 + shade * 0.65);
    const size = 0.68 + Math.pow(rng(), 2.4) * 1.55;
    const motif = rng() < 0.28 ? 1.0 : 0.0;

    writeParticle(px, py, pz, px, py, pz, 1.0, rng(), size, tmpColor, motif);
  }

  // 2. Eva's 6 mirrored right-handed helical 33-year rings (worldId = 2.0)
  for (let i = 0; i < counts.eva; i++) {
    const eraIndex = i % EVA_ERAS.length;
    const t = rng();
    const [bx, by, bz] = sampleEvaRing(eraIndex, t);

    const r = Math.pow(rng(), 2.2) * (rng() < 0.84 ? 0.24 : 0.72);
    const phi = rng() * Math.PI * 2;
    const cosTheta = rng() * 2 - 1;
    const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));

    const px = bx + r * sinTheta * Math.cos(phi);
    const py = by + r * sinTheta * Math.sin(phi);
    const pz = bz + r * cosTheta;

    const shade = rng();
    tmpColor.copy(cEvaDeep).lerp(cEva, 0.35 + shade * 0.65);
    const size = 0.68 + Math.pow(rng(), 2.4) * 1.55;
    const motif = rng() < 0.28 ? 2.0 : 0.0;

    writeParticle(px, py, pz, px, py, pz, 2.0, rng(), size, tmpColor, motif);
  }

  // 3. Origin World linear timeline (worldId = 0.0)
  for (let i = 0; i < counts.origin; i++) {
    // Slightly bias density toward 1971 Origin Anchor (t ~ 0.5) & 1986 Fracture (t ~ 0.597)
    let t = rng();
    if (rng() < 0.22) {
      t = 0.5 + (rng() - 0.5) * 0.24;
    }
    const { knotPos, healedPos } = sampleOriginAxis(t);

    const spreadKnot = Math.pow(rng(), 2.1) * 0.22;
    const spreadHeal = spreadKnot * 0.35;
    const ang = rng() * Math.PI * 2;
    const dy = Math.sin(ang);
    const dz = Math.cos(ang);

    const px = knotPos[0] + (rng() - 0.5) * 0.05;
    const py = knotPos[1] + dy * spreadKnot;
    const pz = knotPos[2] + dz * spreadKnot;

    const tx = healedPos[0];
    const ty = healedPos[1] + dy * spreadHeal;
    const tz = healedPos[2] + dz * spreadHeal;

    tmpColor.copy(cOrigin).multiplyScalar(0.85 + rng() * 0.15);
    const size = 0.75 + Math.pow(rng(), 2.2) * 1.45;
    const nearAnchor = Math.abs(healedPos[0]) < 1.8 ? (rng() < 0.5 ? 1.0 : 2.0) : 0.0;

    writeParticle(px, py, pz, tx, ty, tz, 0.0, rng(), size, tmpColor, nearAnchor);
  }

  // 4. Quantum Loophole filaments (worldId = 3.0)
  for (let i = 0; i < counts.loophole; i++) {
    const branch = i % 3;
    const t = rng();
    const [bx, by, bz] = sampleLoopholeFilament(branch, t);

    const r = Math.pow(rng(), 2.0) * 0.26;
    const phi = rng() * Math.PI * 2;
    const cosTheta = rng() * 2 - 1;
    const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));

    const px = bx + r * sinTheta * Math.cos(phi);
    const py = by + r * sinTheta * Math.sin(phi);
    const pz = bz + r * cosTheta;

    tmpColor.copy(cLoophole).lerp(cOrigin, rng() * 0.3);
    const size = 0.72 + Math.pow(rng(), 2.2) * 1.5;

    writeParticle(px, py, pz, px, py, pz, 3.0, rng(), size, tmpColor, 0.0);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aTargetPos', new THREE.BufferAttribute(targetPositions, 3));
  geometry.setAttribute('aWorldId', new THREE.BufferAttribute(worldIds, 1));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aMotifGroup', new THREE.BufferAttribute(motifGroups, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: knotParticleVertexShader,
    fragmentShader: knotParticleFragmentShader,
    uniforms: {
      uTime: { value: 0.0 },
      uDissolve: { value: 0.0 },
      uFilterWorld: { value: -1.0 },
      uMotifHighlight: { value: 0.0 },
      uPixelRatio: { value: 1.0 }
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return { points, geometry, material, count: total };
}

function createTubeMesh(curve, closed, worldId, colorHex, radius, segments, opacity) {
  const geometry = new THREE.TubeGeometry(curve, segments, radius, 8, closed);
  const material = new THREE.ShaderMaterial({
    vertexShader: curveTubeVertexShader,
    fragmentShader: curveTubeFragmentShader,
    uniforms: {
      uTime: { value: 0.0 },
      uDissolve: { value: 0.0 },
      uWorldId: { value: worldId },
      uColor: { value: new THREE.Color(colorHex) },
      uEmberColor: { value: new THREE.Color(COLORS.EMBER) },
      uFilterWorld: { value: -1.0 },
      uMotifHighlight: { value: 0.0 },
      uOpacity: { value: opacity }
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const mesh = new THREE.Mesh(geometry, material);
  return { mesh, geometry, material };
}

/**
 * Build glowing procedural TubeGeometry curves for all 6 Adam rings,
 * 6 Eva rings, Apocalypse bridge/loophole arcs, and the Origin linear spine.
 */
export function buildKnotTubes() {
  const group = new THREE.Group();
  const items = [];

  const sampleCurvePoints = (sampler, index, count, closed) => {
    const pts = [];
    const denom = closed ? count : count - 1;
    for (let i = 0; i < count; i++) {
      const [x, y, z] = sampler(index, i / denom);
      pts.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', 0.5);
  };

  // 6 Adam 33-year rings
  for (let era = 0; era < ADAM_ERAS.length; era++) {
    const curve = sampleCurvePoints(sampleAdamRing, era, 96, true);
    const item = createTubeMesh(curve, true, 1.0, COLORS.ADAM, 0.026, 144, 0.24);
    group.add(item.mesh);
    items.push(item);
  }

  // 6 Eva 33-year rings
  for (let era = 0; era < EVA_ERAS.length; era++) {
    const curve = sampleCurvePoints(sampleEvaRing, era, 96, true);
    const item = createTubeMesh(curve, true, 2.0, COLORS.EVA, 0.026, 144, 0.24);
    group.add(item.mesh);
    items.push(item);
  }

  // Apocalypse / Quantum Loophole bridge arcs
  for (let branch = 0; branch < 2; branch++) {
    const closed = branch === 0;
    const pts = [];
    const segCount = 84;
    const denom = closed ? segCount : segCount - 1;
    for (let i = 0; i < segCount; i++) {
      const [x, y, z] = sampleLoopholeFilament(branch, i / denom);
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', 0.5);
    const item = createTubeMesh(curve, closed, 3.0, COLORS.LOOPHOLE, 0.024, 128, 0.26);
    group.add(item.mesh);
    items.push(item);
  }

  // Fractured Origin linear spine (fades out during dissolution)
  {
    const pts = [];
    for (let i = 0; i <= 72; i++) {
      const { knotPos } = sampleOriginAxis(i / 72);
      pts.push(new THREE.Vector3(knotPos[0], knotPos[1], knotPos[2]));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false);
    const item = createTubeMesh(curve, false, 0.0, COLORS.ORIGIN, 0.032, 120, 0.34);
    group.add(item.mesh);
    items.push(item);
  }

  // Healed unbroken Origin linear spine (fades in serenely on dissolution)
  {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const { healedPos } = sampleOriginAxis(i / 48);
      pts.push(new THREE.Vector3(healedPos[0], healedPos[1], healedPos[2]));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false);
    const item = createTubeMesh(curve, false, 4.0, COLORS.ORIGIN, 0.045, 96, 0.58);
    group.add(item.mesh);
    items.push(item);
  }

  return { group, items };
}

/**
 * Build ambient diagonal rain streaks and obsidian ash particles in the dark volume.
 */
export function buildRainAshField(isTouch = false) {
  const count = isTouch ? 1100 : 2400;
  const rng = createRng(19860621);

  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const kinds = new Float32Array(count);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    positions[i3] = (rng() - 0.5) * 52.0;
    positions[i3 + 1] = (rng() - 0.5) * 36.0;
    positions[i3 + 2] = (rng() - 0.5) * 34.0;

    seeds[i] = rng();
    const isRain = rng() < 0.62;
    kinds[i] = isRain ? 0.0 : 1.0;
    sizes[i] = isRain ? (1.8 + rng() * 2.2) : (0.9 + rng() * 1.4);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: rainAshVertexShader,
    fragmentShader: rainAshFragmentShader,
    uniforms: {
      uTime: { value: 0.0 },
      uDissolve: { value: 0.0 },
      uPixelRatio: { value: 1.0 }
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return { points, geometry, material };
}
