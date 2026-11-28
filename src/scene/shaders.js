// Procedural GLSL shaders for DER KNOTEN // 08.11.1971
// Strict GLSL float literals (0.0, 1.0) enforced throughout.

const SIMPLEX_CURL_GLSL = /* glsl */ `
vec3 mod289(vec3 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 mod289(vec4 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x) {
  return mod289(((x * 34.0) + 10.0) * x);
}

vec4 taylorInvSqrt(vec4 r) {
  return 1.79284291400159 - 0.85373472095314 * r;
}

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(
    permute(
      permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
      i.y + vec4(0.0, i1.y, i2.y, 1.0)
    ) +
    i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

vec3 snoiseVec3(vec3 x) {
  float s  = snoise(vec3(x));
  float s1 = snoise(vec3(x.y - 19.1, x.z + 33.4, x.x + 47.2));
  float s2 = snoise(vec3(x.z + 74.2, x.x - 124.5, x.y + 99.4));
  return vec3(s, s1, s2);
}

vec3 curlNoise(vec3 p) {
  const float e = 0.1;
  vec3 dx = vec3(e, 0.0, 0.0);
  vec3 dy = vec3(0.0, e, 0.0);
  vec3 dz = vec3(0.0, 0.0, e);

  vec3 p_x0 = snoiseVec3(p - dx);
  vec3 p_x1 = snoiseVec3(p + dx);
  vec3 p_y0 = snoiseVec3(p - dy);
  vec3 p_y1 = snoiseVec3(p + dy);
  vec3 p_z0 = snoiseVec3(p - dz);
  vec3 p_z1 = snoiseVec3(p + dz);

  float x = p_y1.z - p_y0.z - p_z1.y + p_z0.y;
  float y = p_z1.x - p_z0.x - p_x1.z + p_x0.z;
  float z = p_x1.y - p_x0.y - p_y1.x + p_y0.x;

  const float divisor = 1.0 / (2.0 * e);
  return normalize(vec3(x, y, z) * divisor + vec3(0.0001));
}
`;

export const knotParticleVertexShader = /* glsl */ `
attribute vec3 aTargetPos;
attribute float aWorldId;
attribute float aSeed;
attribute float aSize;
attribute vec3 aColor;
attribute float aMotifGroup;

uniform float uTime;
uniform float uDissolve;
uniform float uFilterWorld;
uniform float uMotifHighlight;
uniform float uPixelRatio;

varying vec3 vColor;
varying float vWorldId;
varying float vSeed;
varying float vBurn;
varying float vFade;
varying float vFilterAlpha;
varying float vOriginHeal;
varying float vMotifBoost;

${SIMPLEX_CURL_GLSL}

void main() {
  vec3 pos = position;
  vWorldId = aWorldId;
  vSeed = aSeed;
  vColor = aColor;
  vBurn = 0.0;
  vFade = 1.0;
  vOriginHeal = 0.0;

  // Gentle breathing along the knot while intact
  float phase = aSeed * 6.2831853 + uTime * 0.75;
  vec3 breath = vec3(
    sin(phase) * 0.025,
    cos(phase * 1.13) * 0.025,
    sin(phase * 0.79 + 1.4) * 0.025
  );

  // World filter matching (-1.0 = ALL, 0.0 = ORIGIN, 1.0 = ADAM, 2.0 = EVA, 3.0 = LOOPHOLE)
  float isAll = step(uFilterWorld, -0.5);
  float isMatch = 1.0 - step(0.25, abs(aWorldId - uFilterWorld));
  float filterVis = max(isAll, isMatch);
  vFilterAlpha = mix(0.085, 1.0, filterVis);

  // Motif highlight (Sonja <-> Jonas = 1.0, Marek <-> Martha = 2.0)
  float isMotif = step(0.5, aMotifGroup);
  vMotifBoost = uMotifHighlight * isMotif;
  float motifDim = mix(1.0, mix(0.45, 1.35, isMotif), uMotifHighlight * 0.65);
  vFilterAlpha *= motifDim;

  float sizeScale = mix(0.72, 1.0, filterVis);
  sizeScale *= mix(1.0, 1.35, vMotifBoost);

  if (aWorldId < 0.5) {
    // ORIGIN WORLD: heals smoothly from fractured knot position to unbroken linear spine
    float healT = smoothstep(0.14, 0.94, uDissolve);
    float easeHeal = healT * healT * (3.0 - 2.0 * healT);
    pos = mix(position, aTargetPos, easeHeal) + breath * (1.0 - easeHeal * 0.65);
    vOriginHeal = easeHeal;
    sizeScale *= mix(1.0, 1.28, easeHeal);
  } else {
    // ADAM (1.0), EVA (2.0), LOOPHOLE (3.0): staggered curl-noise golden ember dissolution
    pos += breath * (1.0 - smoothstep(0.0, 0.35, uDissolve));
    float stagger = aSeed * 0.58;
    float localD = clamp((uDissolve - stagger) / 0.42, 0.0, 1.0);
    float drift = localD * localD * (3.0 - 2.0 * localD);

    if (drift > 0.0001) {
      vec3 curlSample = pos * 0.23 + vec3(0.0, -uTime * 0.14, aSeed * 3.17);
      vec3 swirl = curlNoise(curlSample);
      vec3 radialDir = normalize(vec3(pos.x, pos.y - 1.5, pos.z) + vec3(0.0001));

      pos += swirl * (drift * 4.9 * (0.55 + 0.8 * aSeed));
      pos += radialDir * (drift * 1.45 * aSeed);
      pos.y += pow(drift, 1.15) * (5.2 + 4.4 * aSeed);
    }

    vBurn = smoothstep(0.04, 0.44, localD);
    vFade = 1.0 - smoothstep(0.46, 1.0, localD);
    sizeScale *= mix(1.0, 1.48, vBurn) * mix(1.0, 0.35, smoothstep(0.55, 1.0, localD));
  }

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float depth = max(-mvPosition.z, 1.2);
  float rawSize = aSize * uPixelRatio * (54.0 / depth) * sizeScale;
  gl_PointSize = clamp(rawSize, 1.0, 26.0);
}
`;

export const knotParticleFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uMotifHighlight;

varying vec3 vColor;
varying float vWorldId;
varying float vSeed;
varying float vBurn;
varying float vFade;
varying float vFilterAlpha;
varying float vOriginHeal;
varying float vMotifBoost;

void main() {
  if (vFade <= 0.002 || vFilterAlpha <= 0.002) discard;

  vec2 uv = gl_PointCoord - vec2(0.5, 0.5);
  float dist = length(uv) * 2.0;
  if (dist > 1.0) discard;

  // Velvety radial glow for rich additive stacking without white-out
  float core = exp(-dist * dist * 5.6);
  float halo = pow(max(0.0, 1.0 - dist), 2.5) * 0.38;
  float glow = core + halo;

  vec3 emberBright = vec3(1.0, 0.745, 0.31);   // #FFBE4F
  vec3 emberGold   = vec3(0.898, 0.663, 0.235); // #E5A93C
  vec3 originWhite = vec3(0.961, 0.969, 0.980); // #F5F7FA

  float flicker = 0.86 + 0.18 * sin(uTime * 3.4 + vSeed * 43.0);
  vec3 col = vColor;

  if (vWorldId < 0.5) {
    // Origin axis brightens serenely into pure stark white
    col = mix(col, originWhite, 0.35 + 0.65 * vOriginHeal);
    col *= mix(1.0, 1.35, vOriginHeal);
  } else {
    vec3 emberMix = mix(emberBright, emberGold, vSeed * 0.65);
    col = mix(col, emberMix * (1.1 + 0.25 * flicker), vBurn);
  }

  // Subtle resonance tint for active motif pair
  col = mix(col, col * 1.28 + vec3(0.10, 0.08, 0.03), vMotifBoost * 0.55);

  float baseAlpha = (vWorldId < 0.5) ? mix(0.24, 0.38, vOriginHeal) : 0.20;
  baseAlpha = mix(baseAlpha, 0.34, vBurn * 0.75);
  baseAlpha *= flicker;

  float alpha = glow * baseAlpha * vFade * vFilterAlpha;
  if (alpha <= 0.002) discard;

  gl_FragColor = vec4(col, alpha);
}
`;

export const curveTubeVertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;

  vec4 mvPos = viewMatrix * worldPos;
  vNormal = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPos.xyz);

  gl_Position = projectionMatrix * mvPos;
}
`;

export const curveTubeFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uDissolve;
uniform float uWorldId;
uniform vec3 uColor;
uniform vec3 uEmberColor;
uniform float uFilterWorld;
uniform float uMotifHighlight;
uniform float uOpacity;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;
varying vec3 vWorldPos;

${SIMPLEX_CURL_GLSL}

void main() {
  // Map uWorldId 4.0 (healed Origin spine) to world 0.0 for filter comparison
  float logicalWorld = (uWorldId > 3.5) ? 0.0 : uWorldId;
  float isAll = step(uFilterWorld, -0.5);
  float isMatch = 1.0 - step(0.25, abs(logicalWorld - uFilterWorld));
  float filterAlpha = mix(0.10, 1.0, max(isAll, isMatch));

  // Fresnel rim
  float ndotv = abs(dot(normalize(vNormal), normalize(vViewDir)));
  float fresnel = pow(1.0 - ndotv, 2.0);

  // Flowing energy pulses along uv.x
  float flow1 = 0.5 + 0.5 * sin(vUv.x * 25.13274 - uTime * 1.35);
  float flow2 = 0.5 + 0.5 * sin(vUv.x * 62.83185 + uTime * 2.1);
  float energy = 0.55 + 0.30 * pow(flow1, 2.0) + 0.15 * flow2;

  vec3 col = uColor * (0.78 + 0.55 * fresnel) * energy;
  float alpha = uOpacity * (0.52 + 0.48 * fresnel) * filterAlpha;

  if (uWorldId < 0.5) {
    // Fractured Origin spine fades out as healed spine takes over
    float fracFade = 1.0 - smoothstep(0.18, 0.85, uDissolve);
    alpha *= fracFade;
  } else if (uWorldId > 3.5) {
    // Healed unbroken Origin linear spine fades in serenely
    float healIn = smoothstep(0.16, 0.92, uDissolve);
    col = mix(uColor, vec3(0.961, 0.969, 0.980), 0.7) * (0.85 + 0.55 * fresnel + 0.2 * flow1);
    alpha *= healIn;
  } else {
    // Adam (1.0), Eva (2.0), Loophole (3.0): noise-driven golden burn-front erosion
    if (uDissolve > 0.005) {
      float n = snoise(vWorldPos * 0.44 + vec3(0.0, uTime * 0.06, 0.0)) * 0.5 + 0.5;
      float band = fract(vUv.x * 3.0) * 0.18;
      float burnField = clamp(n * 0.82 + band, 0.0, 1.0);
      float front = uDissolve * 1.18;

      if (burnField < front - 0.14) {
        discard;
      }

      float edgeMask = 1.0 - smoothstep(front - 0.14, front + 0.08, burnField);
      float fadeTail = smoothstep(front - 0.14, front - 0.02, burnField);
      col = mix(col, uEmberColor * 1.75, edgeMask);
      alpha *= fadeTail * (1.0 - smoothstep(0.86, 1.0, uDissolve));
    }
  }

  // Slight motif accent on Adam/Eva/Origin resonance
  if (uMotifHighlight > 0.01 && logicalWorld < 2.5) {
    col *= (1.0 + 0.18 * uMotifHighlight);
  }

  if (alpha <= 0.002) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

export const rainAshVertexShader = /* glsl */ `
attribute float aSeed;
attribute float aKind;
attribute float aSize;

uniform float uTime;
uniform float uDissolve;
uniform float uPixelRatio;

varying float vSeed;
varying float vKind;
varying float vDissolve;

void main() {
  vSeed = aSeed;
  vKind = aKind;
  vDissolve = uDissolve;

  vec3 pos = position;
  float speed = (aKind < 0.5) ? (2.1 + aSeed * 1.6) : (0.35 + aSeed * 0.45);
  float windX = (aKind < 0.5) ? 0.22 : (0.10 * sin(uTime * 0.4 + aSeed * 12.0));

  // Seamless vertical wrap in [-18.0, 18.0] and horizontal wrap in [-26.0, 26.0]
  pos.y = mod(pos.y - uTime * speed + 18.0, 36.0) - 18.0;
  pos.x = mod(pos.x - uTime * speed * windX + 26.0, 52.0) - 26.0;

  if (aKind >= 0.5) {
    pos.z += sin(uTime * 0.35 + aSeed * 19.0) * 0.45;
  }

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float depth = max(-mvPosition.z, 1.5);
  float rawSize = aSize * uPixelRatio * (38.0 / depth);
  gl_PointSize = clamp(rawSize, 1.0, 18.0);
}
`;

export const rainAshFragmentShader = /* glsl */ `
varying float vSeed;
varying float vKind;
varying float vDissolve;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5, 0.5);

  if (vKind < 0.5) {
    // Diagonal subtle rain streak
    float c = 0.976;
    float s = 0.216;
    vec2 ruv = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
    float streakX = exp(-ruv.x * ruv.x * 78.0);
    float streakY = max(0.0, 1.0 - abs(ruv.y) * 2.05);
    float alpha = streakX * streakY * (0.075 + 0.06 * vSeed);
    // Rain eases gently once the knot resolves
    alpha *= (1.0 - 0.55 * smoothstep(0.65, 1.0, vDissolve));
    if (alpha <= 0.002) discard;
    gl_FragColor = vec4(vec3(0.68, 0.78, 0.90), alpha);
  } else {
    // Obsidian ash / warm ember mote
    float dist = length(uv) * 2.0;
    if (dist > 1.0) discard;
    float glow = exp(-dist * dist * 4.8);
    vec3 ashCol = vec3(0.24, 0.26, 0.31);
    vec3 emberCol = vec3(0.95, 0.68, 0.28);
    float emberAmt = smoothstep(0.15, 0.75, vDissolve) * (1.0 - smoothstep(0.85, 1.0, vDissolve)) * step(0.45, vSeed);
    vec3 col = mix(ashCol, emberCol, emberAmt * 0.85);
    float alpha = glow * mix(0.11, 0.22, emberAmt);
    if (alpha <= 0.002) discard;
    gl_FragColor = vec4(col, alpha);
  }
}
`;

export const headlightConeVertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  vUv = uv;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
}
`;

export const headlightConeFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uIntensity;
uniform vec3 uColor;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  // Cone UV: vUv.y = 1.0 near apex (headlight), 0.0 at far base
  float along = smoothstep(0.0, 0.92, vUv.y);
  float apexFade = 1.0 - smoothstep(0.94, 1.0, vUv.y);
  float edgeSoft = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.45);
  float mistFlicker = 0.92 + 0.08 * sin(uTime * 3.1 + vUv.y * 9.0);

  float alpha = along * apexFade * edgeSoft * mistFlicker * uIntensity;
  if (alpha <= 0.002) discard;
  gl_FragColor = vec4(uColor, alpha);
}
`;
