/**
 * Gray-Scott reaction-diffusion solver.
 *
 * Pure mathematical solver (no p5, DOM, colors, or geometry). Uses double
 * buffering (A/B and nextA/nextB) with periodic ("wrap") boundary conditions
 * and a 3x3 Karl Sims Laplacian stencil.
 *
 * Public contract (docs/INTERFACES.md, section 2):
 *   new ReactionDiffusion(width, height, initialParams)
 *   rd.step(iterations = 1)
 *   rd.setParameters({ DA, DB, feed, kill, dt })
 *   rd.reset({ seedMode: 'default' })
 *   rd.randomize(seed)             // seed optional, reproducible
 *   rd.getB()                      // Float32Array of length width*height (read-only)
 */

import { B_DISPLAY_MAX, SIMULATION_METRICS } from '../config.js';

const DEFAULT_PARAMS = {
  DA: 1.0,
  DB: 0.5,
  feed: 0.055,
  kill: 0.062,
  dt: 1.0,
};

/**
 * Valid parameter bounds. feed/kill match src/config.js (PARAM_RANGES);
 * DA, DB, and dt bounds preserve numerical stability for explicit Euler.
 */
const PARAM_BOUNDS = {
  DA: { min: 0.0, max: 2.0 },
  DB: { min: 0.0, max: 2.0 },
  feed: { min: 0.01, max: 0.1 },
  kill: { min: 0.045, max: 0.07 },
  dt: { min: 0.01, max: 1.2 },
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function clampUnit(value) {
  return value >= 0 ? (value <= 1 ? value : 1) : 0;
}

/** Normalizes an optional numeric or string seed into a 32-bit unsigned int. */
function normalizeSeed(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    return seed >>> 0;
  }
  if (typeof seed === 'string' && seed.length > 0) {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }
  return Math.floor(Math.random() * 0xffffffff) >>> 0;
}

/** Deterministic Mulberry32 PRNG returning values in [0, 1). */
function createRng(seed) {
  let state = normalizeSeed(seed);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class ReactionDiffusion {
  /**
   * @param {number} width Grid width in cells.
   * @param {number} height Grid height in cells.
   * @param {object} [initialParams] Optional overrides for { DA, DB, feed, kill, dt }.
   */
  constructor(width, height, initialParams = {}) {
    if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
      throw new RangeError(`Grid dimensions must be positive integers, got ${width}x${height}`);
    }

    this.width = width;
    this.height = height;
    this.size = width * height;
    this.boundary = 'wrap'; // Periodic wrap boundary agreed by the team.

    this.params = { ...DEFAULT_PARAMS };
    this.setParameters(initialParams);

    // Double buffers (row-major order: index = y * width + x).
    this.A = new Float32Array(this.size);
    this.B = new Float32Array(this.size);
    this.nextA = new Float32Array(this.size);
    this.nextB = new Float32Array(this.size);

    // Preallocated 8-bit quantized snapshot for visual-change checkpoints.
    this._visualSnapshot = new Uint8Array(this.size);
    this._stepsSinceCheckpoint = 0;
    this._checkpointCount = 0;

    this.stepCount = 0;
    this.metrics = {
      stepCount: 0,
      minB: 0,
      maxB: 1,
      meanB: 0,
      contrast: 1,
      activeFraction: 0,
      stepMeanDelta: 0,
      stepMaxDelta: 0,
      visualActivity: 1,
      checkpointCount: 0,
      hasStepped: false,
    };

    this.reset({ seedMode: 'default' });
  }

  /** Recomputes static B-field statistics and refreshes the visual snapshot without allocating. */
  _refreshStaticMetrics() {
    this.stepCount = 0;
    this._stepsSinceCheckpoint = 0;
    this._checkpointCount = 0;
    const B = this.B;
    const snap = this._visualSnapshot;
    let minB = 1;
    let maxB = 0;
    let sumB = 0;
    let activeCount = 0;

    for (let i = 0; i < B.length; i++) {
      const v = B[i];
      if (v < minB) minB = v;
      if (v > maxB) maxB = v;
      sumB += v;
      if (v > 0.05) activeCount++;
      const scaled = v / B_DISPLAY_MAX;
      const clamped = scaled < 0 ? 0 : scaled > 1 ? 1 : scaled;
      snap[i] = (clamped * 255 + 0.5) | 0;
    }

    this.metrics.stepCount = 0;
    this.metrics.minB = minB;
    this.metrics.maxB = maxB;
    this.metrics.meanB = sumB / B.length;
    this.metrics.contrast = maxB - minB;
    this.metrics.activeFraction = activeCount / B.length;
    this.metrics.stepMeanDelta = 0;
    this.metrics.stepMaxDelta = 0;
    this.metrics.visualActivity = 1;
    this.metrics.checkpointCount = 0;
    this.metrics.hasStepped = false;
  }

  /**
   * Compares the current quantized B field against the last checkpoint snapshot
   * and updates `metrics.visualActivity` (fraction of cells changing by >= tolerance).
   */
  _evaluateVisualCheckpoint() {
    const B = this.B;
    const snap = this._visualSnapshot;
    const tol = SIMULATION_METRICS.visualLevelTolerance;
    let changed = 0;

    for (let i = 0; i < B.length; i++) {
      const scaled = B[i] / B_DISPLAY_MAX;
      const clamped = scaled < 0 ? 0 : scaled > 1 ? 1 : scaled;
      const level = (clamped * 255 + 0.5) | 0;
      const prev = snap[i];
      const diff = level >= prev ? level - prev : prev - level;
      if (diff >= tol) changed++;
      snap[i] = level;
    }

    this._checkpointCount += 1;
    this._stepsSinceCheckpoint = 0;
    this.metrics.visualActivity = changed / this.size;
    this.metrics.checkpointCount = this._checkpointCount;
  }

  /**
   * Seeds a square patch of B = 1 centered at (cx, cy) with half-size `radius`,
   * wrapping cleanly around grid edges.
   */
  _seedPatch(cx, cy, radius) {
    const w = this.width;
    const h = this.height;
    for (let dy = -radius; dy <= radius; dy++) {
      const y = (((cy + dy) % h) + h) % h;
      const rowOffset = y * w;
      for (let dx = -radius; dx <= radius; dx++) {
        const x = (((cx + dx) % w) + w) % w;
        this.B[rowOffset + x] = 1.0;
      }
    }
  }

  /**
   * Validates and clamps chemistry parameters without touching unrelated keys.
   * Non-finite inputs (NaN, Infinity, non-numeric) are safely ignored.
   */
  setParameters(params = {}) {
    if (!params || typeof params !== 'object') return;

    for (const [key, bounds] of Object.entries(PARAM_BOUNDS)) {
      if (!(key in params)) continue;
      const num = typeof params[key] === 'number' ? params[key] : Number(params[key]);
      if (!Number.isFinite(num)) continue;
      this.params[key] = clamp(num, bounds.min, bounds.max);
    }
  }

  /**
   * Restores A = 1, B = 0 and seeds B = 1 in the initial region(s), while
   * preserving current chemistry parameters (DA, DB, feed, kill, dt).
   */
  reset(options = {}) {
    const { seedMode = 'default' } = options || {};
    this.A.fill(1.0);
    this.B.fill(0.0);

    const w = this.width;
    const h = this.height;
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2);
    const minDim = Math.min(w, h);
    const centerRadius = minDim < 8 ? 0 : Math.min(8, Math.floor(minDim * 0.04));

    this._seedPatch(cx, cy, centerRadius);

    // Add deterministic, asymmetric secondary patches on full-size grids so
    // patterns spread quickly and organically without 4-way mirror symmetry.
    if (seedMode === 'default' && minDim >= 64) {
      const secondaryRadius = Math.max(2, Math.floor(centerRadius * 0.5));
      const offsets = [
        [0.21, 0.27, 0],
        [0.74, 0.19, 1],
        [0.29, 0.77, 1],
        [0.81, 0.64, 0],
        [0.58, 0.41, -1],
      ];
      for (const [fx, fy, delta] of offsets) {
        const r = Math.max(1, secondaryRadius + delta);
        this._seedPatch(Math.floor(w * fx), Math.floor(h * fy), r);
      }
    }

    this._refreshStaticMetrics();
  }

  /**
   * Re-initializes A = 1, B = 0 and scatters reproducible B = 1 seed patches.
   * @param {number|string} [seed] Optional seed for deterministic randomization.
   */
  randomize(seed) {
    const rng = createRng(seed);
    this.A.fill(1.0);
    this.B.fill(0.0);

    const w = this.width;
    const h = this.height;
    const minDim = Math.min(w, h);
    const patchCount = Math.max(3, Math.min(16, Math.floor(minDim / 8)));
    const radius = minDim < 12 ? 0 : Math.max(1, Math.min(6, Math.floor(minDim * 0.03)));

    for (let i = 0; i < patchCount; i++) {
      const px = Math.floor(rng() * w);
      const py = Math.floor(rng() * h);
      this._seedPatch(px, py, radius);
    }

    this._refreshStaticMetrics();
  }

  /**
   * Advances the Gray-Scott simulation by `iterations` explicit Euler steps
   * using separate current/next buffers and periodic (wrap) boundaries.
   */
  step(iterations = 1) {
    const count = Number.isFinite(iterations) ? Math.max(0, Math.floor(iterations)) : 0;
    if (count === 0) return;

    const w = this.width;
    const h = this.height;
    const { DA, DB, feed, kill, dt } = this.params;
    const killPlusFeed = kill + feed;

    for (let iter = 0; iter < count; iter++) {
      const A = this.A;
      const B = this.B;
      const nextA = this.nextA;
      const nextB = this.nextB;

      const isLast = iter === count - 1;
      let minB = 1;
      let maxB = 0;
      let sumB = 0;
      let activeCount = 0;
      let maxDelta = 0;
      let sumDelta = 0;

      for (let y = 0; y < h; y++) {
        const ym = (y === 0 ? h - 1 : y - 1) * w;
        const y0 = y * w;
        const yp = (y === h - 1 ? 0 : y + 1) * w;

        for (let x = 0; x < w; x++) {
          const xm = x === 0 ? w - 1 : x - 1;
          const xp = x === w - 1 ? 0 : x + 1;

          const i = y0 + x;
          const a = A[i];
          const b = B[i];

          // 3x3 Karl Sims Laplacian stencil: center -1, cardinals 0.20, diagonals 0.05.
          const lapA =
            -a +
            (A[y0 + xm] + A[y0 + xp] + A[ym + x] + A[yp + x]) * 0.2 +
            (A[ym + xm] + A[ym + xp] + A[yp + xm] + A[yp + xp]) * 0.05;

          const lapB =
            -b +
            (B[y0 + xm] + B[y0 + xp] + B[ym + x] + B[yp + x]) * 0.2 +
            (B[ym + xm] + B[ym + xp] + B[yp + xm] + B[yp + xp]) * 0.05;

          const abb = a * b * b;
          const dA = DA * lapA - abb + feed * (1.0 - a);
          const dB = DB * lapB + abb - killPlusFeed * b;

          const nb = clampUnit(b + dt * dB);
          nextA[i] = clampUnit(a + dt * dA);
          nextB[i] = nb;

          if (isLast) {
            if (nb < minB) minB = nb;
            if (nb > maxB) maxB = nb;
            sumB += nb;
            if (nb > 0.05) activeCount++;
            const delta = nb >= b ? nb - b : b - nb;
            if (delta > maxDelta) maxDelta = delta;
            sumDelta += delta;
          }
        }
      }

      // Swap current <-> next buffers without allocating.
      this.A = nextA;
      this.B = nextB;
      this.nextA = A;
      this.nextB = B;

      this._stepsSinceCheckpoint += 1;
      if (this._stepsSinceCheckpoint >= SIMULATION_METRICS.checkpointInterval) {
        this._evaluateVisualCheckpoint();
      }

      if (isLast) {
        this.stepCount += count;
        this.metrics.stepCount = this.stepCount;
        this.metrics.minB = minB;
        this.metrics.maxB = maxB;
        this.metrics.meanB = sumB / this.size;
        this.metrics.contrast = maxB - minB;
        this.metrics.activeFraction = activeCount / this.size;
        this.metrics.stepMeanDelta = sumDelta / this.size;
        this.metrics.stepMaxDelta = maxDelta;
        this.metrics.hasStepped = true;
      }
    }
  }

  /**
   * Returns the current B concentration field (Float32Array, order y * width + x).
   * Consumers must treat the returned buffer as read-only.
   */
  getB() {
    return this.B;
  }

  /** Returns a shallow snapshot of current solver statistics and last-step deltas. */
  getMetrics() {
    return { ...this.metrics };
  }

  /**
   * Returns true when chemical B has effectively vanished or flattened to a
   * spatially uniform coat (no pattern can nucleate without re-seeding).
   */
  isCollapsed(extinctMaxB = 0.02, flatContrast = 0.015) {
    return (
      this.metrics.maxB < extinctMaxB ||
      (this.metrics.hasStepped && this.metrics.contrast < flatContrast)
    );
  }
}
