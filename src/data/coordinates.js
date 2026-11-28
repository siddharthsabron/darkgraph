export const COLORS = {
  BG: 0x050608,
  ADAM: 0xE5A93C,
  EVA: 0x7CC6FE,
  ORIGIN: 0xF5F7FA,
  LOOPHOLE: 0xD8E8FF,
  EMBER: 0xFFAE34
};

export const ORIGIN_ANCHOR = [0, 0, 0];
export const FRACTURE_POINT = [3.2, 0, 0];
export const LOOPHOLE_POINT = [0, 5.4, 0];
export const ORIGIN_AXIS_RANGE = [-16.5, 16.5];

export const ADAM_ERAS = [1888, 1921, 1953, 1986, 2019, 2052];
export const EVA_ERAS = [1888, 1921, 1953, 1986, 2019, 2052];

export const DEFAULT_CAMERA = {
  position: [0, 4.4, 24.5],
  target: [0, 0.9, 0]
};

/**
 * Sample a point on one of Adam's 6 left-handed helical 33-year cycle rings.
 * All 6 rings converge cleanly near FRACTURE_POINT (1986) and LOOPHOLE_POINT (2020).
 * @param {number} eraIndex 0..5
 * @param {number} t 0..1
 * @returns {[number, number, number]}
 */
export function sampleAdamRing(eraIndex, t) {
  const theta = t * Math.PI * 2;
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const cos2 = Math.cos(2 * theta);

  // Base closed Adam lobe passing through [3.2, 0, 0] at theta=0 and [0, 5.4, 0] at theta=PI/2
  const xBase = -2.4 + 4.8 * c + 0.8 * cos2 + 3.2 * s;
  const yBase = 0.4 + 4.6 * s - 0.4 * cos2;

  // Pinch smoothly toward 0 spread at the 1986 fracture (theta=0) and 2020 loophole (theta=PI/2)
  const pinch = Math.max(
    0.04,
    1.0 - 0.92 * Math.exp(-5.5 * (1.0 - c)) - 0.92 * Math.exp(-5.5 * (1.0 - s))
  );

  const zBase = 3.15 * Math.sin(theta + 0.35) * pinch;

  // Compute tangent in XY for perpendicular helical braid (left-handed: +helixAngle)
  const dx = -4.8 * s - 1.6 * Math.sin(2 * theta) + 3.2 * c;
  const dy = 4.6 * c + 0.8 * Math.sin(2 * theta);
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const phase = (eraIndex / ADAM_ERAS.length) * Math.PI * 2;
  const helixAngle = theta * 2.0 + phase; // Left-handed twist
  const tubeRadius = (0.38 + (eraIndex - 2.5) * 0.09) * pinch;
  const radial = Math.cos(helixAngle) * tubeRadius;
  const zHelix = Math.sin(helixAngle) * tubeRadius * 1.15;

  return [
    xBase + nx * radial,
    yBase + ny * radial,
    zBase + zHelix
  ];
}

/**
 * Sample a point on one of Eva's 6 mirrored right-handed helical 33-year cycle rings.
 * Chirally mirrored opposite Adam's lobe while intersecting at FRACTURE_POINT and LOOPHOLE_POINT.
 * @param {number} eraIndex 0..5
 * @param {number} t 0..1
 * @returns {[number, number, number]}
 */
export function sampleEvaRing(eraIndex, t) {
  const theta = t * Math.PI * 2;
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const cos2 = Math.cos(2 * theta);

  // Mirrored right-side Eva lobe passing through [3.2, 0, 0] at theta=0 and [0, 5.4, 0] at theta=PI/2
  const xBase = 4.4 - 2.2 * c + 1.0 * cos2 - 3.4 * s;
  const yBase = 0.4 + 4.6 * s - 0.4 * cos2;

  const pinch = Math.max(
    0.04,
    1.0 - 0.92 * Math.exp(-5.5 * (1.0 - c)) - 0.92 * Math.exp(-5.5 * (1.0 - s))
  );

  // Chiral Z reflection
  const zBase = -3.15 * Math.sin(theta + 0.35) * pinch;

  const dx = 2.2 * s - 2.0 * Math.sin(2 * theta) - 3.4 * c;
  const dy = 4.6 * c + 0.8 * Math.sin(2 * theta);
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const phase = (eraIndex / EVA_ERAS.length) * Math.PI * 2;
  const helixAngle = -(theta * 2.0 + phase); // Right-handed chiral mirror twist
  const tubeRadius = (0.38 + (eraIndex - 2.5) * 0.09) * pinch;
  const radial = Math.cos(helixAngle) * tubeRadius;
  const zHelix = Math.sin(helixAngle) * tubeRadius * 1.15;

  return [
    xBase + nx * radial,
    yBase + ny * radial,
    zBase + zHelix
  ];
}

/**
 * Sample a point on the Origin World linear axis.
 * Returns both fractured (knot) position and healed unbroken linear position.
 * @param {number} t 0..1
 * @returns {{ knotPos: [number, number, number], healedPos: [number, number, number] }}
 */
export function sampleOriginAxis(t) {
  const [minX, maxX] = ORIGIN_AXIS_RANGE;
  const x = minX + (maxX - minX) * t;
  const healedPos = [x, 0, 0];

  // After the 1986 fracture (x > 3.2), the Origin axis visually splinters/warps slightly in the knot state
  let yFracture = 0;
  let zFracture = 0;
  if (x > 3.2) {
    const frac = Math.min(1, (x - 3.2) / (maxX - 3.2));
    yFracture = Math.sin(frac * Math.PI * 1.4) * 0.65 * frac;
    zFracture = Math.cos(frac * Math.PI * 1.8) * 0.35 * frac;
  }

  return {
    knotPos: [x, yFracture, zFracture],
    healedPos
  };
}

/**
 * Canonical 3D coordinates for all 15 interactive nodes.
 * Shared single source of truth across geometry, raycasting, causal arcs, and camera flights.
 */
export const NODE_COORDS = {
  marek_sonja: {
    knotPos: [0, 0.25, 0],
    healedPos: [0, 0.25, 0],
    cameraOffset: [0, 2.6, 8.8]
  },
  tannhaus: {
    knotPos: [3.2, 0.0, 0.0],
    healedPos: [3.2, 0.0, 0.0],
    cameraOffset: [2.2, 2.2, 8.5]
  },
  jonas: {
    knotPos: [-5.2, 2.6, 2.4],
    healedPos: null,
    cameraOffset: [-2.6, 2.0, 8.6]
  },
  martha: {
    knotPos: [5.2, 2.6, -2.4],
    healedPos: null,
    cameraOffset: [2.8, 2.0, 8.6]
  },
  unknown: {
    knotPos: [0.0, 3.6, 2.2],
    healedPos: null,
    cameraOffset: [0.0, 1.8, 8.5]
  },
  mikkel: {
    knotPos: [-7.4, -0.8, 3.2],
    healedPos: null,
    cameraOffset: [-2.5, 1.8, 8.4]
  },
  ulrich: {
    knotPos: [-8.6, -2.8, -1.6],
    healedPos: null,
    cameraOffset: [-2.8, 1.6, 8.8]
  },
  charlotte_elisabeth: {
    knotPos: [-4.4, -3.9, 2.6],
    healedPos: null,
    cameraOffset: [-1.8, 1.8, 8.5]
  },
  noah_agnes: {
    knotPos: [-6.8, 3.8, -2.8],
    healedPos: null,
    cameraOffset: [-2.4, 2.0, 8.8]
  },
  claudia: {
    knotPos: [0.0, 5.4, 0.0],
    healedPos: null,
    cameraOffset: [0.0, 2.2, 9.2]
  },
  regina: {
    knotPos: [8.2, 0.42, 0.18],
    healedPos: [7.0, 0.0, 0.0],
    cameraOffset: [1.5, 2.1, 8.2]
  },
  hannah: {
    knotPos: [10.8, 0.56, -0.15],
    healedPos: [9.6, 0.0, 0.0],
    cameraOffset: [1.5, 2.1, 8.2]
  },
  katharina: {
    knotPos: [13.0, 0.22, -0.25],
    healedPos: [12.0, 0.0, 0.0],
    cameraOffset: [1.5, 2.1, 8.2]
  },
  peter: {
    knotPos: [-7.5, 0.0, 0.0],
    healedPos: [-6.5, 0.0, 0.0],
    cameraOffset: [-1.2, 2.1, 8.2]
  },
  wollers: {
    knotPos: [-11.5, 0.0, 0.0],
    healedPos: [-10.5, 0.0, 0.0],
    cameraOffset: [-1.2, 2.1, 8.2]
  }
};
